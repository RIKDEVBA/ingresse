import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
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

    // Buscar todos os lotes ativos com seus tipos de ingresso, exceto pré-venda
    const activeLots = await prisma.ticketLot.findMany({
      where: {
        status: 'active',
        requiresVerification: false // Só lotes públicos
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
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Transformar os dados para o formato esperado pelo frontend
    const tickets = [];
    
    for (const lot of activeLots) {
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
    }

    return NextResponse.json(tickets);
  } catch (error) {
    console.error('Erro ao buscar ingressos:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
