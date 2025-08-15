import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Lista todos os divulgadores
export async function GET() {
  try {
    const promoters = await prisma.promoter.findMany({
      include: {
        _count: {
          select: {
            orders: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    return NextResponse.json(promoters);
  } catch (error) {
    console.error('Erro ao buscar divulgadores:', error);
    return NextResponse.json({ error: 'Erro ao buscar divulgadores' }, { status: 500 });
  }
}

// POST: Cria um novo divulgador
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, phone, documentId, commissionRate } = body;

    // Validações básicas
    if (!fullName || !email || !documentId) {
      return NextResponse.json(
        { error: 'Nome completo, email e documento são obrigatórios' }, 
        { status: 400 }
      );
    }

    // Lógica simples para gerar um código único
    const firstName = fullName.split(' ')[0].toUpperCase();
    const randomNumber = Math.floor(10 + Math.random() * 90);
    let referralCode = `${firstName}${randomNumber}`;

    // Garantir que o código é único
    let existingPromoter = await prisma.promoter.findUnique({
      where: { referralCode }
    });

    // Se já existe, gera um novo número
    while (existingPromoter) {
      const newRandomNumber = Math.floor(10 + Math.random() * 90);
      referralCode = `${firstName}${newRandomNumber}`;
      existingPromoter = await prisma.promoter.findUnique({
        where: { referralCode }
      });
    }

    const newPromoter = await prisma.promoter.create({
      data: {
        fullName,
        email,
        phone,
        documentId,
        commissionRate: parseFloat(commissionRate || '5.0'),
        referralCode,
      },
    });

    return NextResponse.json(newPromoter, { status: 201 });
  } catch (error: any) {
    console.error("Erro ao criar divulgador:", error);
    
    // Tratar erros de violação de unique constraint
    if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'campo';
      return NextResponse.json(
        { error: `Já existe um divulgador com este ${field === 'email' ? 'email' : 'documento'}` }, 
        { status: 400 }
      );
    }
    
    return NextResponse.json({ error: "Não foi possível criar o divulgador." }, { status: 500 });
  }
}

// PUT: Atualiza um divulgador
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, fullName, email, phone, documentId, commissionRate, status } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 });
    }

    const updatedPromoter = await prisma.promoter.update({
      where: { id },
      data: {
        fullName,
        email,
        phone,
        documentId,
        commissionRate: parseFloat(commissionRate),
        status,
      },
    });

    return NextResponse.json(updatedPromoter);
  } catch (error: any) {
    console.error("Erro ao atualizar divulgador:", error);
    
    if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'campo';
      return NextResponse.json(
        { error: `Já existe um divulgador com este ${field === 'email' ? 'email' : 'documento'}` }, 
        { status: 400 }
      );
    }
    
    return NextResponse.json({ error: "Não foi possível atualizar o divulgador." }, { status: 500 });
  }
}

// DELETE: Remove um divulgador (marca como inativo)
export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 });
    }

    // Em vez de deletar, marca como inativo para manter histórico
    const updatedPromoter = await prisma.promoter.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });

    return NextResponse.json({ message: 'Divulgador desativado com sucesso' });
  } catch (error) {
    console.error("Erro ao desativar divulgador:", error);
    return NextResponse.json({ error: "Não foi possível desativar o divulgador." }, { status: 500 });
  }
}
