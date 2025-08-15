import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { document, lotId } = await request.json();

    if (!document || !lotId) {
      return NextResponse.json(
        { error: 'Documento e ID do lote são obrigatórios' },
        { status: 400 }
      );
    }

    console.log(`🔍 Verificando compras de pré-venda para documento: ${document}, lote: ${lotId}`);

    // Buscar pedidos aprovados para este documento que contenham itens do lote específico
    const orders = await prisma.order.findMany({
      where: {
        customerDocument: document,
        paymentStatus: 'approved', // Apenas pagamentos aprovados
        items: {
          some: {
            ticketType: {
              lot: {
                id: lotId,
                requiresVerification: true // Apenas lotes de pré-venda
              }
            }
          }
        }
      },
      include: {
        items: {
          include: {
            ticketType: {
              include: {
                lot: true
              }
            }
          }
        }
      }
    });

    const hasApprovedPurchase = orders.length > 0;

    console.log(`✅ Resultado da verificação: ${hasApprovedPurchase ? 'Tem compra aprovada' : 'Não tem compra aprovada'}`);
    
    if (hasApprovedPurchase) {
      console.log(`📋 Detalhes: ${orders.length} pedido(s) encontrado(s)`);
      orders.forEach((order, index) => {
        console.log(`  Pedido ${index + 1}: ${order.id}, Status: ${order.paymentStatus}, Total: R$ ${order.totalAmount}`);
      });
    }

    return NextResponse.json({
      hasApprovedPurchase,
      ordersCount: orders.length,
      totalSpent: orders.reduce((sum, order) => sum + order.totalAmount, 0)
    });

  } catch (error: any) {
    console.error('❌ Erro ao verificar compras de pré-venda:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
