import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lotId = searchParams.get('lotId');

    if (!lotId) {
      return NextResponse.json(
        { error: 'ID do lote é obrigatório' },
        { status: 400 }
      );
    }

    // Buscar configuração de taxas de pagamento
    const paymentFeeConfig = await prisma.paymentFee.findFirst();
    
    // Se não existir configuração, criar uma padrão
    let paymentFees = paymentFeeConfig;
    if (!paymentFees) {
      paymentFees = await prisma.paymentFee.create({
        data: {
          creditCardPercentage: 5.0,
          creditCardFixed: 1.0,
          pixFixed: 0.0,
          feeApplication: 'FIXED'
        }
      });
    }

    // Buscar o lote específico e verificar se requer verificação
    const lot = await prisma.ticketLot.findUnique({
      where: {
        id: lotId,
        status: 'active',
        requiresVerification: true
      },
      include: {
        ticketTypes: {
          where: {
            quantityAvailable: {
              gt: 0
            }
          },
          orderBy: {
            basePrice: 'asc'
          }
        }
      }
    });

    if (!lot) {
      return NextResponse.json(
        { error: 'Lote de pré-venda não encontrado ou não disponível' },
        { status: 404 }
      );
    }

    // Transformar os dados para o formato esperado pelo frontend
    const tickets = [];
    
    for (const ticketType of lot.ticketTypes) {
      // Calcular taxas usando configuração centralizada (assumindo cartão de crédito como padrão)
      let feeAmount = 0;
      
      // Taxa percentual do cartão
      if (Number(paymentFees.creditCardPercentage) > 0) {
        feeAmount += Number(ticketType.basePrice) * (Number(paymentFees.creditCardPercentage) / 100);
      }
      
      // Taxa fixa do cartão
      if (Number(paymentFees.creditCardFixed) > 0) {
        if (paymentFees.feeApplication === 'PER_TICKET') {
          feeAmount += Number(paymentFees.creditCardFixed); // Taxa por ingresso
        } else {
          feeAmount += Number(paymentFees.creditCardFixed); // Taxa única por compra
        }
      }
      
      const finalPrice = Number(ticketType.basePrice) + feeAmount;
      
      tickets.push({
        id: `${lot.id}-${ticketType.id}`, // ID único combinado
        lotId: lot.id,
        ticketTypeId: ticketType.id,
        title: `${ticketType.name} (${lot.name})`,
        basePrice: Number(ticketType.basePrice),
        feeAmount: feeAmount,
        finalPrice: finalPrice,
        unit_price: finalPrice, // Para compatibilidade com código existente
        quantityAvailable: ticketType.quantityAvailable,
        maxInstallments: ticketType.maxInstallments,
        lotName: lot.name,
        ticketTypeName: ticketType.name,
        requiresVerification: lot.requiresVerification
      });
    }

    return NextResponse.json(tickets);
  } catch (error) {
    console.error('Erro ao buscar ingressos de pré-venda:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
