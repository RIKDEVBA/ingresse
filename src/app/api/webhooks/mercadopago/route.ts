import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

// Inicializa o cliente Prisma com opções adicionais para log
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// Função para validar a assinatura do webhook do Mercado Pago
function validateWebhookSignature(payload: any, signature: string | null) {
  if (!signature || !process.env.MERCADO_PAGO_WEBHOOK_SECRET) {
    return false;
  }

  const hmac = crypto
    .createHmac('sha256', process.env.MERCADO_PAGO_WEBHOOK_SECRET)
    .update(JSON.stringify(payload))
    .digest('hex');

  return hmac === signature;
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔔 Webhook do Mercado Pago recebido');
    
    // Pega a assinatura do cabeçalho
    const signature = request.headers.get('x-signature');
    console.log(`🔐 Assinatura recebida: ${signature ? 'Sim' : 'Não'}`);
    
    // Verifica se a chave de webhook está configurada
    if (!process.env.MERCADO_PAGO_WEBHOOK_SECRET) {
      console.error('❌ MERCADO_PAGO_WEBHOOK_SECRET não está configurada no ambiente');
    } else {
      console.log('✅ MERCADO_PAGO_WEBHOOK_SECRET configurada');
    }
    
    // Log dos headers para diagnóstico
    const headers = Object.fromEntries(request.headers);
    console.log('📋 Headers do webhook:', JSON.stringify(headers, null, 2));
    
    // Obtem o payload
    const payload = await request.json();
    console.log('📦 Payload do webhook:', JSON.stringify(payload, null, 2));

    // Valida a assinatura (segurança)
    if (!validateWebhookSignature(payload, signature)) {
      console.error('❌ Webhook: assinatura inválida');
      return NextResponse.json({ message: 'Assinatura inválida' }, { status: 401 });
    }
    
    console.log('✅ Assinatura do webhook validada com sucesso');

    // Verifica se é uma notificação de pagamento
    if (payload.action !== 'payment.created' && payload.action !== 'payment.updated') {
      return NextResponse.json({ message: 'OK' }, { status: 200 });
    }

    // Busca os detalhes do pedido baseado no external_reference
    const paymentId = payload.data.id;
    const order = await prisma.order.findFirst({
      where: {
        mercadoPagoPaymentId: paymentId.toString()
      },
      include: {
        items: {
          include: {
            ticketType: true
          }
        }
      }
    });

    if (!order) {
      console.error(`Webhook: pedido não encontrado para o pagamento ${paymentId}`);
      return NextResponse.json({ message: 'Pedido não encontrado' }, { status: 404 });
    }

    // Busca informações detalhadas do pagamento na API do MercadoPago
    let paymentDetails = null;
    try {
      const mpAccessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
      if (mpAccessToken) {
        const paymentResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
          headers: {
            'Authorization': `Bearer ${mpAccessToken}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (paymentResponse.ok) {
          paymentDetails = await paymentResponse.json();
          console.log('📊 Detalhes do pagamento obtidos:', JSON.stringify({
            payment_method_id: paymentDetails.payment_method_id,
            payment_type_id: paymentDetails.payment_type_id,
            issuer_id: paymentDetails.payment_method?.issuer_id,
            installments: paymentDetails.installments
          }, null, 2));
        } else {
          console.warn(`⚠️ Não foi possível obter detalhes do pagamento ${paymentId}: ${paymentResponse.status}`);
        }
      }
    } catch (error) {
      console.error('Erro ao buscar detalhes do pagamento:', error);
    }

    // Mapeia o status do pagamento do Mercado Pago para o nosso sistema
    let orderStatus;
    switch (payload.data.status) {
      case 'approved':
        orderStatus = 'approved';
        break;
      case 'rejected':
      case 'cancelled':
        orderStatus = 'rejected';
        break;
      case 'refunded':
        orderStatus = 'refunded';
        break;
      default:
        orderStatus = 'pending';
    }

    // Atualiza o status do pedido
    const updateData: any = {
      paymentStatus: orderStatus,
      reservationStatus: orderStatus === 'approved' ? 'confirmed' : 
                        (orderStatus === 'rejected' || orderStatus === 'refunded') ? 'released' : 'pending'
    };

    // Adiciona informações do meio de pagamento se disponíveis
    if (paymentDetails) {
      updateData.paymentMethodId = paymentDetails.payment_method_id;
      updateData.paymentTypeId = paymentDetails.payment_type_id;
      updateData.issuerId = paymentDetails.payment_method?.issuer_id?.toString();
      updateData.installments = paymentDetails.installments;
      
      console.log('💾 Salvando informações do meio de pagamento:', updateData);
    }

    await prisma.order.update({
      where: {
        id: order.id
      },
      data: updateData
    });

    // Se o pagamento foi aprovado, atualiza o estoque de ingressos
    if (orderStatus === 'approved') {
      // As reservas já foram contabilizadas no estoque, então apenas
      // precisamos confirmar a venda removendo as reservas sem devolver
      // as quantidades ao estoque
      
      // Verificar se há uma reserva associada a este pedido
      const reservationId = payload.external_reference;
      if (reservationId) {
        try {
          // Remover as reservas sem incrementar as quantidades
          const reservations = await prisma.ticketReservation.findMany({
            where: { reservationId }
          });
          
          if (reservations.length > 0) {
            console.log(`Confirmando reserva ${reservationId} para o pedido ${order.id}`);
            
            await prisma.$transaction(async (tx) => {
              for (const reservation of reservations) {
                // Apenas excluir a reserva, sem devolver ao estoque
                await tx.ticketReservation.delete({
                  where: { id: reservation.id }
                });
              }
            });
          }
        } catch (error) {
          console.error(`Erro ao confirmar reserva para o pedido ${order.id}:`, error);
        }
      }

      // Se for uma compra de pré-venda, atualiza o status do cadastro
      if (order.customerDocument) {
        const updatedSignups = await prisma.preSaleSignup.updateMany({
          where: {
            documentId: order.customerDocument.replace(/\D/g, ''),
            purchaseStatus: 'PENDING'
          },
          data: {
            purchaseStatus: 'COMPLETED',
            updatedAt: new Date()
          }
        });

        if (updatedSignups.count > 0) {
          console.log(`✅ Status de pré-venda atualizado para o documento ${order.customerDocument}`);
        }
      }

      // Em um cenário real, aqui seria enviado o e-mail com o ingresso
      console.log(`Enviando e-mail com voucher para ${order.customerEmail}`);
    }
    // Se o pagamento estiver pendente, estender o prazo da reserva
    else if (orderStatus === 'pending') {
      // Para pagamentos pendentes (como boleto ou PIX aguardando), estendemos o prazo da reserva
      const reservationId = payload.external_reference;
      if (reservationId) {
        try {
          const reservations = await prisma.ticketReservation.findMany({
            where: { reservationId }
          });
          
          if (reservations.length > 0) {
            console.log(`Estendendo reserva ${reservationId} para o pedido ${order.id} pendente`);
            
            // Calcular uma nova data de expiração (24 horas a partir de agora)
            const newExpiryDate = new Date();
            newExpiryDate.setHours(newExpiryDate.getHours() + 24);
            
            await prisma.$transaction(async (tx) => {
              for (const reservation of reservations) {
                // Atualizar a data de expiração da reserva
                await tx.ticketReservation.update({
                  where: { id: reservation.id },
                  data: { expiresAt: newExpiryDate }
                });
              }
            });
            
            console.log(`Reserva ${reservationId} estendida até ${newExpiryDate.toISOString()}`);
          } else {
            console.log(`Nenhuma reserva encontrada para o pedido pendente ${order.id}`);
          }
        } catch (error) {
          console.error(`Erro ao estender reserva para o pedido pendente ${order.id}:`, error);
        }
      }
    }
    // Se o pagamento foi rejeitado ou cancelado, liberar a reserva
    else if (orderStatus === 'rejected' || orderStatus === 'refunded') {
      const reservationId = payload.external_reference;
      if (reservationId) {
        try {
          const reservations = await prisma.ticketReservation.findMany({
            where: { reservationId }
          });
          
          if (reservations.length > 0) {
            console.log(`Liberando reserva ${reservationId} para o pedido ${order.id} rejeitado/reembolsado`);
            
            await prisma.$transaction(async (tx) => {
              for (const reservation of reservations) {
                // Devolver a quantidade ao estoque
                await tx.ticketType.update({
                  where: { id: reservation.ticketTypeId },
                  data: {
                    quantityAvailable: {
                      increment: reservation.quantity
                    }
                  }
                });
                
                // Remover a reserva
                await tx.ticketReservation.delete({
                  where: { id: reservation.id }
                });
              }
            });
            
            console.log(`Reserva ${reservationId} liberada e estoque restaurado`);
          }
        } catch (error) {
          console.error(`Erro ao liberar reserva para o pedido ${order.id}:`, error);
        }
      }
    }

    return NextResponse.json({ message: 'OK' }, { status: 200 });
  } catch (error) {
    console.error('Erro ao processar o webhook:', error);
    return NextResponse.json({ message: 'Erro interno' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
