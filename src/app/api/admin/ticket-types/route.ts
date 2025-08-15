import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST - Criar novo tipo de ingresso
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const { 
      name, 
      basePrice, 
      quantityAvailable, 
      maxInstallments,
      lotId 
    } = data;

    // Validações
    if (!name || !basePrice || !quantityAvailable || !lotId) {
      return NextResponse.json(
        { error: 'Nome, preço base, quantidade e lote são obrigatórios' },
        { status: 400 }
      );
    }

    if (basePrice <= 0) {
      return NextResponse.json(
        { error: 'Preço base deve ser maior que zero' },
        { status: 400 }
      );
    }

    if (quantityAvailable <= 0) {
      return NextResponse.json(
        { error: 'Quantidade deve ser maior que zero' },
        { status: 400 }
      );
    }

    // Verificar se o lote existe
    const lotExists = await prisma.ticketLot.findUnique({
      where: { id: lotId }
    });

    if (!lotExists) {
      return NextResponse.json(
        { error: 'Lote não encontrado' },
        { status: 404 }
      );
    }

    const newTicketType = await prisma.ticketType.create({
      data: {
        name,
        basePrice,
        quantityAvailable,
        maxInstallments: maxInstallments || 1,
        lotId
      },
      include: {
        lot: true
      }
    });

    return NextResponse.json(newTicketType, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar tipo de ingresso:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar tipo de ingresso
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    
    const { 
      id,
      name, 
      basePrice, 
      quantityAvailable, 
      maxInstallments 
    } = data;

    if (!id) {
      return NextResponse.json(
        { error: 'ID do tipo de ingresso é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o tipo de ingresso existe
    const existingTicketType = await prisma.ticketType.findUnique({
      where: { id }
    });

    if (!existingTicketType) {
      return NextResponse.json(
        { error: 'Tipo de ingresso não encontrado' },
        { status: 404 }
      );
    }

    // Validações
    if (basePrice !== undefined && basePrice <= 0) {
      return NextResponse.json(
        { error: 'Preço base deve ser maior que zero' },
        { status: 400 }
      );
    }

    if (quantityAvailable !== undefined && quantityAvailable <= 0) {
      return NextResponse.json(
        { error: 'Quantidade deve ser maior que zero' },
        { status: 400 }
      );
    }

    const updatedTicketType = await prisma.ticketType.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(basePrice !== undefined && { basePrice }),
        ...(quantityAvailable !== undefined && { quantityAvailable }),
        ...(maxInstallments !== undefined && { maxInstallments }),
        updatedAt: new Date()
      },
      include: {
        lot: true
      }
    });

    return NextResponse.json(updatedTicketType);
  } catch (error) {
    console.error('Erro ao atualizar tipo de ingresso:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Excluir tipo de ingresso
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID do tipo de ingresso é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o tipo de ingresso existe
    const existingTicketType = await prisma.ticketType.findUnique({
      where: { id },
      include: {
        orderItems: true
      }
    });

    if (!existingTicketType) {
      return NextResponse.json(
        { error: 'Tipo de ingresso não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se há pedidos vinculados
    if (existingTicketType.orderItems.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível excluir um tipo de ingresso que possui pedidos vinculados' },
        { status: 409 }
      );
    }

    await prisma.ticketType.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Tipo de ingresso excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir tipo de ingresso:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
