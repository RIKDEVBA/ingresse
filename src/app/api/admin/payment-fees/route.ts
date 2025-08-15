// src/app/api/admin/payment-fees/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Buscar configurações atuais de taxas
export async function GET(request: NextRequest) {
  try {
    console.log('📋 Buscando configurações de taxas de pagamento...');

    // Buscar a configuração atual (deve ter apenas um registro)
    const paymentFeeConfig = await prisma.paymentFee.findFirst();
    
    if (!paymentFeeConfig) {
      console.log('⚠️ Configuração de taxas não encontrada, retornando valores padrão');
      // Retornar valores padrão se não encontrar configuração
      return NextResponse.json({
        success: true,
        data: {
          creditCardPercentage: 0,
          creditCardFixed: 4.00,
          pixFixed: 1.00,
          feeApplication: 'PER_TICKET'
        },
        message: 'Usando valores padrão - configuração não encontrada no banco'
      });
    }

    console.log('✅ Configuração encontrada:', {
      id: paymentFeeConfig.id,
      creditCardPercentage: paymentFeeConfig.creditCardPercentage,
      creditCardFixed: paymentFeeConfig.creditCardFixed,
      pixFixed: paymentFeeConfig.pixFixed,
      feeApplication: paymentFeeConfig.feeApplication
    });

    return NextResponse.json({
      success: true,
      data: {
        id: paymentFeeConfig.id,
        creditCardPercentage: Number(paymentFeeConfig.creditCardPercentage),
        creditCardFixed: Number(paymentFeeConfig.creditCardFixed),
        pixFixed: Number(paymentFeeConfig.pixFixed),
        feeApplication: paymentFeeConfig.feeApplication,
        updatedAt: paymentFeeConfig.updatedAt
      }
    });

  } catch (error: any) {
    console.error('❌ Erro ao buscar configurações de taxas:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro ao buscar configurações de taxas',
      details: error.message
    }, { status: 500 });
  } finally {
    // Não precisa desconectar ao usar prisma do lib/prisma.ts
  }
}

// PUT - Atualizar configurações de taxas
export async function PUT(request: NextRequest) {
  try {
    console.log('📝 Atualizando configurações de taxas de pagamento...');

    const requestData = await request.json();
    const {
      creditCardPercentage,
      creditCardFixed,
      pixFixed,
      feeApplication
    } = requestData;

    console.log('📋 Dados recebidos:', {
      creditCardPercentage,
      creditCardFixed,
      pixFixed,
      feeApplication
    });

    // Validações básicas
    if (creditCardPercentage < 0 || creditCardPercentage > 100) {
      return NextResponse.json({
        success: false,
        error: 'Taxa percentual do cartão deve estar entre 0% e 100%'
      }, { status: 400 });
    }

    if (creditCardFixed < 0 || pixFixed < 0) {
      return NextResponse.json({
        success: false,
        error: 'Taxas fixas não podem ser negativas'
      }, { status: 400 });
    }

    if (!['PER_TICKET', 'PER_ORDER'].includes(feeApplication)) {
      return NextResponse.json({
        success: false,
        error: 'Aplicação da taxa deve ser PER_TICKET ou PER_ORDER'
      }, { status: 400 });
    }

    // Buscar configuração existente
    let paymentFeeConfig = await prisma.paymentFee.findFirst();
    
    if (paymentFeeConfig) {
      // Atualizar registro existente
      paymentFeeConfig = await prisma.paymentFee.update({
        where: { id: paymentFeeConfig.id },
        data: {
          creditCardPercentage: Number(creditCardPercentage),
          creditCardFixed: Number(creditCardFixed),
          pixFixed: Number(pixFixed),
          feeApplication: feeApplication
        }
      });
      console.log('✅ Configuração atualizada');
    } else {
      // Criar novo registro se não existir
      paymentFeeConfig = await prisma.paymentFee.create({
        data: {
          creditCardPercentage: Number(creditCardPercentage),
          creditCardFixed: Number(creditCardFixed),
          pixFixed: Number(pixFixed),
          feeApplication: feeApplication
        }
      });
      console.log('✅ Nova configuração criada');
    }

    console.log('🎉 Configuração salva:', {
      id: paymentFeeConfig.id,
      creditCardPercentage: `${paymentFeeConfig.creditCardPercentage}%`,
      creditCardFixed: `R$ ${paymentFeeConfig.creditCardFixed}`,
      pixFixed: `R$ ${paymentFeeConfig.pixFixed}`,
      feeApplication: paymentFeeConfig.feeApplication
    });

    return NextResponse.json({
      success: true,
      data: {
        id: paymentFeeConfig.id,
        creditCardPercentage: Number(paymentFeeConfig.creditCardPercentage),
        creditCardFixed: Number(paymentFeeConfig.creditCardFixed),
        pixFixed: Number(paymentFeeConfig.pixFixed),
        feeApplication: paymentFeeConfig.feeApplication,
        updatedAt: paymentFeeConfig.updatedAt
      },
      message: 'Configurações de taxas atualizadas com sucesso'
    });

  } catch (error: any) {
    console.error('❌ Erro ao atualizar configurações de taxas:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro ao atualizar configurações de taxas',
      details: error.message
    }, { status: 500 });
  } finally {
    // Não precisa desconectar ao usar prisma do lib/prisma.ts
  }
}
