import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const paymentStatus = searchParams.get('paymentStatus');
    const voucherStatus = searchParams.get('voucherStatus');
    const search = searchParams.get('search');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const skip = (page - 1) * limit;

    // Construir filtros
    const where: any = {};
    
    if (paymentStatus && paymentStatus !== 'all') {
      where.paymentStatus = paymentStatus;
    }
    
    if (voucherStatus && voucherStatus !== 'all') {
      where.voucherStatus = voucherStatus;
    }
    
    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerEmail: { contains: search, mode: 'insensitive' } },
        { customerDocument: { contains: search } },
        { id: { contains: search } }
      ];
    }

    // Filtro por data
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        // Adicionar 23:59:59 para incluir todo o dia
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        where.createdAt.lte = endDateTime;
      }
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              ticketType: {
                include: {
                  lot: true
                }
              }
            }
          },
          promoter: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.order.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar status do voucher
export async function PUT(request: NextRequest) {
  try {
    const { orderId, action } = await request.json();

    if (!orderId || !action) {
      return NextResponse.json(
        { error: 'ID do pedido e ação são obrigatórios' },
        { status: 400 }
      );
    }

    // Verificar se o pedido existe
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    let updateData: any = {};

    switch (action) {
      case 'mark_voucher_sent':
        updateData.voucherStatus = 'sent';
        updateData.voucherSentAt = new Date();
        updateData.voucherSentBy = 'admin'; // Em uma implementação completa, aqui viria o ID do admin logado
        break;
      case 'mark_voucher_pending':
        updateData.voucherStatus = 'pending';
        updateData.voucherSentAt = null;
        updateData.voucherSentBy = null;
        break;
      default:
        return NextResponse.json(
          { error: 'Ação inválida' },
          { status: 400 }
        );
    }

    // Atualizar o pedido
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        ...updateData,
        updatedAt: new Date()
      },
      include: {
        items: {
          include: {
            ticketType: true
          }
        },
        promoter: true
      }
    });

    return NextResponse.json({
      success: true,
      order: updatedOrder,
      message: 'Status do voucher atualizado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao atualizar pedido:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}