// src/app/api/checkout/create-preference-simple/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { MercadoPagoConfig, Preference } from 'mercadopago';

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MP_ACCESS_TOKEN! 
});

// Funções de cálculo (mantidas para clareza)
const calculateCreditCardFee = (baseTotal: number, quantity: number, feeConfig: any): number => {
    const { feeApplication, creditCardPercentage, creditCardFixed } = feeConfig;
    const fixedPart = (feeApplication === 'PER_TICKET') ? Number(creditCardFixed) * quantity : Number(creditCardFixed);
    const percentagePart = baseTotal * (Number(creditCardPercentage) / 100);
    return percentagePart + fixedPart;
};

const calculatePixFee = (quantity: number, feeConfig: any): number => {
    const { feeApplication, pixFixed } = feeConfig;
    return (feeApplication === 'PER_TICKET') ? Number(pixFixed) * quantity : Number(pixFixed);
};

export async function POST(request: NextRequest) {
  try {
    const { items: cartItems, payerData, promoterCode, reservationId } = await request.json();

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ success: false, error: 'Carrinho vazio.' }, { status: 400 });
    }

    console.log('🛒 Iniciando criação de preferência com itens:', cartItems);
    console.log('👤 Dados do pagador recebidos:', payerData);
    console.log('🎫 Dados adicionais:', {
      promoterCode,
      reservationId,
      isVendaExclusiva: request.url.includes('venda-exclusiva')
    });

    // --- CORREÇÃO PRINCIPAL INICIA AQUI ---

    // 1. BUSCAR AS REGRAS DE TAXA DO BANCO DE DADOS (A FONTE DA VERDADE)
    const feeSettings = await prisma.paymentFee.findFirst();
    if (!feeSettings) {
      throw new Error("Configurações de taxa não encontradas no banco de dados.");
    }
    console.log('✅ Configurações de taxa carregadas do banco:', {
      creditCardPercentage: feeSettings.creditCardPercentage,
      creditCardFixed: feeSettings.creditCardFixed,
      pixFixed: feeSettings.pixFixed,
      feeApplication: feeSettings.feeApplication
    });

    let baseTotal = 0;
    let totalQuantity = 0;
    const ticketDetails = [];

    // 2. RECALCULAR O VALOR BASE TOTAL DE FORMA SEGURA NO BACKEND
    // Ignoramos qualquer preço vindo do frontend e usamos o do banco.
    for (const item of cartItems) {
      // Parse do ID do item que vem no formato "ticket-lotId-ticketTypeId"
      const idParts = item.id.split('-');
      const ticketTypeId = idParts[idParts.length - 1]; // Pega a última parte do ID
      
      console.log(`🔍 ID original: ${item.id}`);
      console.log(`🎯 TicketType ID extraído: ${ticketTypeId}`);
      
      const ticketInDb = await prisma.ticketType.findUnique({ 
        where: { id: ticketTypeId },
        include: {
          lot: true
        }
      });
      
      if (!ticketInDb) {
        throw new Error(`Ingresso com ID ${ticketTypeId} não foi encontrado.`);
      }
      
      // A fonte da verdade para o preço é o banco de dados.
      const itemBaseTotal = Number(ticketInDb.basePrice) * item.quantity;
      baseTotal += itemBaseTotal;
      totalQuantity += item.quantity;
      
      ticketDetails.push({
        id: ticketTypeId,
        name: ticketInDb.name,
        basePrice: Number(ticketInDb.basePrice),
        quantity: item.quantity,
        subtotal: itemBaseTotal
      });
    }
    
    console.log(`🔒 Valor Base Total recalculado com segurança: R$ ${baseTotal.toFixed(2)}`);
    console.log('📊 Detalhes dos ingressos:', ticketDetails);

    // 3. CALCULAR TAXAS E TOTAIS USANDO DADOS DO BANCO
    const creditCardFee = calculateCreditCardFee(baseTotal, totalQuantity, feeSettings);
    const pixFee = calculatePixFee(totalQuantity, feeSettings);
    
    const totalWithCardFee = baseTotal + creditCardFee;
    const totalWithPixFee = baseTotal + pixFee;
    const pixDiscountAmount = totalWithCardFee - totalWithPixFee;

    console.log('💰 Cálculos de pagamento corrigidos:', {
      baseTotal: `R$ ${baseTotal.toFixed(2)}`,
      totalQuantity,
      creditCardFee: `R$ ${creditCardFee.toFixed(2)}`,
      pixFee: `R$ ${pixFee.toFixed(2)}`,
      totalWithCardFee: `R$ ${totalWithCardFee.toFixed(2)}`,
      totalWithPixFee: `R$ ${totalWithPixFee.toFixed(2)}`,
      pixDiscountAmount: `R$ ${pixDiscountAmount.toFixed(2)}`
    });

    // --- FIM DA CORREÇÃO PRINCIPAL ---

    // Criar o pedido no banco de dados
    const order = await prisma.order.create({
      data: {
        customerName: payerData.name || payerData.nomeCompleto || 'Nome não informado',
        customerEmail: payerData.email,
        customerPhone: payerData.phone || payerData.celular || '',
        customerDocument: payerData.document || payerData.cpf || '',
        totalAmount: totalWithCardFee, // Salva o valor com taxa de cartão
        paymentStatus: 'pending',
        reservationId: reservationId || null,
        promoterId: promoterCode || null,
        items: {
          create: ticketDetails.map(ticket => ({
            ticketTypeId: ticket.id,
            quantity: ticket.quantity,
            price: ticket.basePrice
          }))
        }
      },
      include: {
        items: true
      }
    });

    console.log('📝 Pedido criado no banco:', order.id);

    // Preparar itens detalhados para o MercadoPago
    const preferenceItems = ticketDetails.map((ticket) => {
      // Calcular taxa de cartão para este item específico
      const itemBaseTotal = ticket.basePrice * ticket.quantity;
      const itemCardFee = calculateCreditCardFee(itemBaseTotal, ticket.quantity, feeSettings);
      
      // Preço unitário com taxa de cartão incluída
      const unitPriceWithFee = ticket.basePrice + (itemCardFee / ticket.quantity);

      return {
        id: ticket.id,
        title: `${ticket.name}`, // Nome real do ingresso
        description: `Ingresso para o Pirata Festival - ${ticket.name}`,
        quantity: ticket.quantity,
        currency_id: 'BRL',
        unit_price: Math.round(unitPriceWithFee * 100) / 100, // Arredondar para 2 casas decimais
      };
    });

    console.log('🎫 Itens detalhados para MercadoPago:', preferenceItems);

    // Preparar dados do pagador para o MercadoPago
    const preference = new Preference(client);

    const preferenceBody: any = {
      items: preferenceItems, // Agora enviamos itens detalhados
      payer: {
        name: payerData.name || payerData.nomeCompleto || 'Nome não informado',
        email: payerData.email,
        phone: {
          area_code: (payerData.phone || payerData.celular || '11999999999').substring(0, 2),
          number: (payerData.phone || payerData.celular || '11999999999').substring(2)
        },
        identification: {
          type: 'CPF',
          number: (payerData.document || payerData.cpf || '00000000000').replace(/\D/g, '')
        }
      },
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_HOST_URL}/checkout/success`,
        failure: `${process.env.NEXT_PUBLIC_HOST_URL}/checkout`,
        pending: `${process.env.NEXT_PUBLIC_HOST_URL}/checkout`
      },
      notification_url: `${process.env.NEXT_PUBLIC_HOST_URL}/api/webhooks/mercadopago`,
      external_reference: order.id,
      auto_return: 'approved'
    };

    // Aplicar desconto PIX se houver diferença
    if (pixDiscountAmount > 0) {
      preferenceBody.discounts = [{
        type: 'payment_method',
        value: pixDiscountAmount,
        payment_methods: { ids: ['pix'] }
      }];
      console.log(`💳 Desconto PIX configurado corretamente: R$ ${pixDiscountAmount.toFixed(2)}`);
    }
    
    const result = await preference.create({ body: preferenceBody });
    
    // Atualizar o pedido com informações do MercadoPago se houver campos disponíveis
    // (mercadoPagoPaymentId será preenchido no webhook)
    console.log('🎉 Preferência criada com sucesso:', result.id);
    
    return NextResponse.json({ 
      success: true, 
      redirectUrl: result.init_point,
      orderId: order.id,
      totalAmount: totalWithCardFee,
      pixDiscountAmount: pixDiscountAmount
    });

  } catch (error: any) {
    console.error('❌ Erro final na criação da preferência:', error);
    console.error('📋 Detalhes do erro:', {
      message: error.message,
      code: error.code,
      meta: error.meta
    });
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}
