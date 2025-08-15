import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const status = searchParams.get('status');

    // Construir condições de filtro
    const where: any = {};

    // Filtro por status
    if (status && status !== 'all') {
      switch (status) {
        case 'pending':
          where.purchaseStatus = 'PENDING';
          break;
        case 'purchased':
          where.purchaseStatus = 'COMPLETED';
          break;
      }
    }

    // Filtro por busca
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { documentId: { contains: search.replace(/\D/g, '') } },
        { phone: { contains: search.replace(/\D/g, '') } }
      ];
    }

    const signups = await prisma.preSaleSignup.findMany({
      where,
      include: {
        lot: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(signups);
  } catch (error) {
    console.error('Erro ao buscar inscrições de pré-venda:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { fullName, email, documentId, phone, lotId } = await request.json();

    // Validações
    if (!fullName || !email || !documentId || !lotId) {
      return NextResponse.json(
        { error: 'Nome, e-mail, documento e lote são obrigatórios' },
        { status: 400 }
      );
    }

    // Verificar se o documento já existe
    const existingSignup = await prisma.preSaleSignup.findUnique({
      where: { documentId: documentId.replace(/\D/g, '') }
    });

    if (existingSignup) {
      return NextResponse.json(
        { error: 'Este documento já está cadastrado na pré-venda' },
        { status: 400 }
      );
    }

    // Verificar se o lote existe e requer verificação
    const lot = await prisma.ticketLot.findUnique({
      where: { id: lotId }
    });

    if (!lot) {
      return NextResponse.json(
        { error: 'Lote não encontrado' },
        { status: 404 }
      );
    }

    if (!lot.requiresVerification) {
      return NextResponse.json(
        { error: 'Este lote não requer verificação de pré-venda' },
        { status: 400 }
      );
    }

    // Criar a inscrição
    const signup = await prisma.preSaleSignup.create({
      data: {
        fullName,
        email,
        documentId: documentId.replace(/\D/g, ''),
        phone: phone ? phone.replace(/\D/g, '') : null,
        lotId,
        purchaseStatus: 'PENDING'
      },
      include: {
        lot: {
          select: {
            name: true
          }
        }
      }
    });

    return NextResponse.json(signup, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar inscrição de pré-venda:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
