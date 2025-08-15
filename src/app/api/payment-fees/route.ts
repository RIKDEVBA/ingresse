import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Buscar configurações de taxas centralizadas
    const paymentFeeConfig = await prisma.paymentFee.findFirst();

    if (!paymentFeeConfig) {
      // Valores padrão se não houver configuração
      return NextResponse.json({
        success: true,
        fees: {
          creditCard: {
            type: 'FIXED',
            value: 4.00,
            displayText: '+R$ 4,00'
          },
          pix: {
            type: 'FIXED', 
            value: 1.00,
            displayText: '+R$ 1,00 taxa fixa'
          }
        },
        feeApplication: 'PER_TICKET' // Padrão
      });
    }

    // Montar a taxa de cartão de crédito
    const creditCardPercentage = Number(paymentFeeConfig.creditCardPercentage);
    const creditCardFixed = Number(paymentFeeConfig.creditCardFixed);
    
    let creditCardDisplayText = '';
    let creditCardValue = creditCardFixed; // Valor base para uso no frontend
    
    if (creditCardPercentage > 0 && creditCardFixed > 0) {
      creditCardDisplayText = `+${creditCardPercentage}% + R$ ${creditCardFixed.toFixed(2)}`;
      creditCardValue = creditCardFixed; // Frontend calculará percentual separadamente
    } else if (creditCardPercentage > 0) {
      creditCardDisplayText = `+${creditCardPercentage}%`;
      creditCardValue = creditCardPercentage / 100; // Converter para decimal para o frontend
    } else if (creditCardFixed > 0) {
      creditCardDisplayText = `+R$ ${creditCardFixed.toFixed(2)}`;
      creditCardValue = creditCardFixed;
    } else {
      creditCardDisplayText = 'Sem taxa';
      creditCardValue = 0;
    }

    // Taxa PIX sempre fixa
    const pixFixed = Number(paymentFeeConfig.pixFixed);
    const pixDisplayText = pixFixed > 0 ? `+R$ ${pixFixed.toFixed(2)} taxa fixa` : 'Sem taxa';

    return NextResponse.json({
      success: true,
      fees: {
        creditCard: {
          type: 'MIXED', // Pode ter percentual + fixo
          value: creditCardValue,
          percentage: creditCardPercentage,
          fixed: creditCardFixed,
          displayText: creditCardDisplayText
        },
        pix: {
          type: 'FIXED',
          value: pixFixed,
          displayText: pixDisplayText
        }
      },
      feeApplication: paymentFeeConfig.feeApplication
    });

  } catch (error) {
    console.error('Erro ao buscar taxas de pagamento:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Erro interno do servidor',
        fees: {
          creditCard: {
            type: 'FIXED',
            value: 4.00,
            displayText: '+R$ 4,00'
          },
          pix: {
            type: 'FIXED', 
            value: 1.00,
            displayText: '+R$ 1,00 taxa fixa'
          }
        }
      },
      { status: 500 }
    );
  }
}
