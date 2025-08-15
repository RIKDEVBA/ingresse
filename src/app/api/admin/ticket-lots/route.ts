import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Listar todos os lotes
export async function GET() {
  try {
    const lots = await prisma.ticketLot.findMany({
      include: {
        ticketTypes: {
          orderBy: {
            createdAt: 'asc'
          }
        },
        _count: {
          select: {
            ticketTypes: true,
            preSaleSignups: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(lots);
  } catch (error) {
    console.error('Erro ao buscar lotes:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// POST - Criar novo lote
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const { 
      name, 
      status, 
      requiresVerification
    } = data;

    // Validações
    if (!name) {
      return NextResponse.json(
        { error: 'Nome é obrigatório' },
        { status: 400 }
      );
    }

    const newLot = await prisma.ticketLot.create({
      data: {
        name,
        status: status || 'draft',
        requiresVerification: requiresVerification || false
      },
      include: {
        ticketTypes: true,
        _count: {
          select: {
            ticketTypes: true,
            preSaleSignups: true
          }
        }
      }
    });

    return NextResponse.json(newLot, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar lote:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar lote
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    
    const { 
      id,
      name, 
      status, 
      requiresVerification
    } = data;

    if (!id) {
      return NextResponse.json(
        { error: 'ID do lote é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o lote existe
    const existingLot = await prisma.ticketLot.findUnique({
      where: { id }
    });

    if (!existingLot) {
      return NextResponse.json(
        { error: 'Lote não encontrado' },
        { status: 404 }
      );
    }

    const updatedLot = await prisma.ticketLot.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(status && { status }),
        ...(requiresVerification !== undefined && { requiresVerification }),
        updatedAt: new Date()
      },
      include: {
        ticketTypes: true,
        _count: {
          select: {
            ticketTypes: true,
            preSaleSignups: true
          }
        }
      }
    });

    return NextResponse.json(updatedLot);
  } catch (error) {
    console.error('Erro ao atualizar lote:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Excluir lote
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID do lote é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o lote existe
    const existingLot = await prisma.ticketLot.findUnique({
      where: { id },
      include: {
        ticketTypes: true,
        preSaleSignups: true
      }
    });

    if (!existingLot) {
      return NextResponse.json(
        { error: 'Lote não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se há ingressos ou pré-vendas vinculados
    if (existingLot.ticketTypes.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível excluir um lote que possui tipos de ingresso vinculados' },
        { status: 409 }
      );
    }

    if (existingLot.preSaleSignups.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível excluir um lote que possui inscrições de pré-venda' },
        { status: 409 }
      );
    }

    await prisma.ticketLot.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Lote excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir lote:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
