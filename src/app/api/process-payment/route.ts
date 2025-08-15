import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { MercadoPagoConfig, Payment } from 'mercadopago';

// Inicializa o MercadoPago com o token de acesso usando a nova sintaxe v2
const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN as string
});
const paymentClient = new Payment(client);

export async function POST(request: NextRequest) {
  try {
    const { cart, customer, paymentType } = await request.json();

    if (!cart || !customer) {
      return NextResponse.json(
        { message: 'Dados do pedido incompletos' }, 
        { status: 400 }
      );
    }

    // Cria o pedido no banco de dados
    const order = await prisma.order.create({
      data: {
        customerName: customer.name,
        customerEmail: customer.email,
        customerDocument: customer.documentId,
        customerPhone: customer.phone,
        totalAmount: cart.totalAmount,
        paymentStatus: 'pending',
        voucherStatus: 'pending',
        items: {
          create: cart.tickets.map((ticket: any) => ({
            ticketTypeId: ticket.id,
            quantity: ticket.quantity,
            pricePerUnit: ticket.basePrice + ticket.convenienceFee + ticket.processingFee
          }))
        }
      },
      include: {
        items: true
      }
    });

    // Nota: Agora a redução do estoque é gerenciada pelo sistema de reservas
    // Os ingressos já foram reservados quando o usuário chegou à página de checkout
    // A reserva será confirmada ou liberada dependendo do resultado do pagamento

    // Prepara os dados para o Mercado Pago
    const items = cart.tickets.map((ticket: any) => ({
      id: ticket.id,
      title: ticket.name,
      quantity: ticket.quantity,
      unit_price: ticket.basePrice + ticket.convenienceFee + ticket.processingFee,
      currency_id: 'BRL',
    }));

    const payer = {
      email: customer.email,
      identification: {
        type: 'CPF',
        number: customer.documentId.replace(/[^\d]/g, '')
      },
      name: customer.name,
      phone: {
        area_code: customer.phone.substring(0, 2),
        number: customer.phone.substring(2).replace(/[^\d]/g, '')
      }
    };

    // Configura o pagamento baseado no tipo (PIX ou cartão de crédito)
    let paymentData: any = {
      transaction_amount: cart.totalAmount,
      description: 'Ingressos Pirata Festival',
      payment_method_id: paymentType === 'pix' ? 'pix' : 'credit_card',
      payer,
      items,
      external_reference: order.id,
      notification_url: `${process.env.NEXTAUTH_URL}/api/webhooks/mercadopago`,
    };

    if (paymentType === 'credit') {
      // Adiciona campos específicos para cartão de crédito
      // Na prática, aqui seriam usados os tokens do cartão gerados pelo frontend
      paymentData = {
        ...paymentData,
        token: 'DUMMY_TOKEN', // Na implementação real, este token viria do frontend
        installments: 1, // Na implementação real, isso também viria do frontend
        payment_method_id: 'visa', // Na implementação real, isso seria dinâmico
      };
    }

    // Cria o pagamento no Mercado Pago usando a API v2
    const payment = await paymentClient.create({
      body: paymentData
    });

    // Atualiza o pedido com o ID do pagamento no Mercado Pago
    await prisma.order.update({
      where: { id: order.id },
      data: {
        mercadoPagoPaymentId: payment.id.toString()
      }
    });

    // Retorna os dados de acordo com o tipo de pagamento
    if (paymentType === 'pix') {
      return NextResponse.json({
        success: true,
        orderId: order.id,
        paymentId: payment.id,
        pixQrCode: payment.point_of_interaction?.transaction_data?.qr_code,
        pixQrCodeBase64: payment.point_of_interaction?.transaction_data?.qr_code_base64,
      });
    } else {
      return NextResponse.json({
        success: true,
        orderId: order.id,
        paymentId: payment.id,
        status: payment.status,
      });
    }
  } catch (error) {
    console.error('Erro ao processar o pagamento:', error);
    return NextResponse.json(
      { message: 'Erro ao processar o pagamento' }, 
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
