import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Busca detalhes completos de um divulgador específico
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'ID do divulgador é obrigatório' }, { status: 400 });
    }

    // Buscar o divulgador
    const promoter = await prisma.promoter.findUnique({
      where: { id },
    });

    if (!promoter) {
      return NextResponse.json({ error: 'Divulgador não encontrado' }, { status: 404 });
    }

    // Buscar todos os pedidos deste divulgador com informações detalhadas
    const orders = await prisma.order.findMany({
      where: {
        promoterId: id,
      },
      include: {
        items: {
          include: {
            ticketType: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calcular métricas
    const totalOrders = orders.length;
    const grossRevenue = orders.reduce((total, order) => total + order.totalAmount, 0);
    const ticketsSold = orders.reduce((total, order) => 
      total + order.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0), 0
    );
    const commissionPayable = grossRevenue * (Number(promoter.commissionRate) / 100);

    // Preparar dados das vendas para a tabela
    const sales = orders.map((order) => {
      // Criar resumo dos itens
      const itemsSummary = order.items
        .map((item) => `${item.quantity}x ${item.ticketType.name}`)
        .join(', ');

      return {
        orderId: order.id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        purchaseDate: order.createdAt.toISOString(),
        itemsSummary,
        orderValue: order.totalAmount,
        paymentStatus: order.paymentStatus,
        paymentMethodId: (order as any).paymentMethodId,
        paymentTypeId: (order as any).paymentTypeId,
        installments: (order as any).installments,
      };
    });

    // Preparar resposta
    const response = {
      success: true,
      data: {
        promoterName: promoter.fullName,
        promoterEmail: promoter.email,
        commissionRate: Number(promoter.commissionRate),
        referralCode: promoter.referralCode,
        status: promoter.status,
        metrics: {
          totalOrders,
          grossRevenue,
          ticketsSold,
          commissionPayable: Math.round(commissionPayable * 100) / 100, // Arredondar para 2 casas decimais
        },
        sales,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Erro ao buscar detalhes do divulgador:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
