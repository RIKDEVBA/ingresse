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
    await prisma.order.update({
      where: {
        id: order.id
      },
      data: {
        paymentStatus: orderStatus
      }
    });

    // Se o pagamento foi aprovado, atualiza o estoque de ingressos
    if (orderStatus === 'approved') {
      // Para cada item do pedido, decrementa a quantidade disponível
      for (const item of order.items) {
        await prisma.ticketType.update({
          where: {
            id: item.ticketTypeId
          },
          data: {
            quantityAvailable: {
              decrement: item.quantity
            }
          }
        });
      }

      // Se for uma compra de pré-venda, atualiza o status do cadastro
      if (order.customerDocument) {
        await prisma.preSaleSignup.updateMany({
          where: {
            documentId: order.customerDocument,
            purchaseStatus: 'pending'
          },
          data: {
            purchaseStatus: 'purchased'
          }
        });
      }

      // Em um cenário real, aqui seria enviado o e-mail com o ingresso
      console.log(`Enviando e-mail com voucher para ${order.customerEmail}`);
    }

    return NextResponse.json({ message: 'OK' }, { status: 200 });
  } catch (error) {
    console.error('Erro ao processar o webhook:', error);
    return NextResponse.json({ message: 'Erro interno' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
