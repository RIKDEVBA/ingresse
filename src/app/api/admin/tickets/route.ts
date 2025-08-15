import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// Função auxiliar para verificar se o usuário é admin
async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === 'admin';
}

// Rota GET para listar todos os tipos de ingressos
export async function GET() {
  try {
    // Verificar autenticação e autorização
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const ticketTypes = await prisma.ticketType.findMany({
      include: {
        lot: {
          select: {
            name: true,
            status: true,
            event: {
              select: {
                name: true
              }
            }
          }
        }
      },
      orderBy: [
        {
          lot: {
            event: {
              date: 'desc'
            }
          }
        },
        {
          basePrice: 'asc'
        }
      ]
    });

    return NextResponse.json(ticketTypes);
  } catch (error) {
    console.error('Erro ao buscar ingressos:', error);
    return NextResponse.json(
      { error: 'Erro ao processar a requisição' },
      { status: 500 }
    );
  }
}

// Rota POST para criar um novo tipo de ingresso
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação e autorização
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const data = await request.json();
    const { name, basePrice, convenienceFee, processingFee, quantityAvailable, maxInstallments, lotId } = data;

    // Validações básicas
    if (!name || !basePrice || !lotId) {
      return NextResponse.json(
        { error: 'Nome, preço base e lote são obrigatórios' },
        { status: 400 }
      );
    }

    // Criar o tipo de ingresso
    const newTicketType = await prisma.ticketType.create({
      data: {
        name,
        basePrice: parseFloat(basePrice),
        convenienceFee: parseFloat(convenienceFee || '0'),
        processingFee: parseFloat(processingFee || '0'),
        quantityAvailable: parseInt(quantityAvailable || '0', 10),
        maxInstallments: parseInt(maxInstallments || '1', 10),
        lotId
      }
    });

    return NextResponse.json(newTicketType, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar ingresso:', error);
    return NextResponse.json(
      { error: 'Erro ao processar a requisição' },
      { status: 500 }
    );
  }
}

// Rota PUT para atualizar um tipo de ingresso
export async function PUT(request: NextRequest) {
  try {
    // Verificar autenticação e autorização
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json(
        { error: 'ID é obrigatório' },
        { status: 400 }
      );
    }

    // Preparar dados para atualização
    const processedData = {
      ...updateData,
      basePrice: updateData.basePrice ? parseFloat(updateData.basePrice) : undefined,
      convenienceFee: updateData.convenienceFee ? parseFloat(updateData.convenienceFee) : undefined,
      processingFee: updateData.processingFee ? parseFloat(updateData.processingFee) : undefined,
      quantityAvailable: updateData.quantityAvailable ? parseInt(updateData.quantityAvailable) : undefined,
      maxInstallments: updateData.maxInstallments ? parseInt(updateData.maxInstallments) : undefined
    };

    // Atualizar o tipo de ingresso
    const updatedTicketType = await prisma.ticketType.update({
      where: { id },
      data: processedData
    });

    return NextResponse.json(updatedTicketType);
  } catch (error) {
    console.error('Erro ao atualizar ingresso:', error);
    return NextResponse.json(
      { error: 'Erro ao processar a requisição' },
      { status: 500 }
    );
  }
}

// Rota DELETE para excluir um tipo de ingresso
export async function DELETE(request: NextRequest) {
  try {
    // Verificar autenticação e autorização
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se há pedidos relacionados
    const hasOrders = await prisma.orderItem.findFirst({
      where: { ticketTypeId: id }
    });

    if (hasOrders) {
      return NextResponse.json(
        { error: 'Não é possível excluir um ingresso que já possui pedidos' },
        { status: 400 }
      );
    }

    // Excluir o tipo de ingresso
    await prisma.ticketType.delete({
      where: { id }
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Erro ao excluir ingresso:', error);
    return NextResponse.json(
      { error: 'Erro ao processar a requisição' },
      { status: 500 }
    );
  }
}
