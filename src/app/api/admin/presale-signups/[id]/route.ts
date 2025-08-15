import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { fullName, email, documentId, phone, lotId } = await request.json();

    // Validações
    if (!fullName || !email || !documentId || !lotId) {
      return NextResponse.json(
        { error: 'Nome, e-mail, documento e lote são obrigatórios' },
        { status: 400 }
      );
    }

    // Verificar se a inscrição existe
    const existingSignup = await prisma.preSaleSignup.findUnique({
      where: { id }
    });

    if (!existingSignup) {
      return NextResponse.json(
        { error: 'Inscrição não encontrada' },
        { status: 404 }
      );
    }

    const cleanDocumentId = documentId.replace(/\D/g, '');

    // Verificar se o novo documento já existe (exceto para a própria inscrição)
    if (cleanDocumentId !== existingSignup.documentId) {
      const duplicateSignup = await prisma.preSaleSignup.findUnique({
        where: { documentId: cleanDocumentId }
      });

      if (duplicateSignup) {
        return NextResponse.json(
          { error: 'Este documento já está cadastrado na pré-venda' },
          { status: 400 }
        );
      }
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

    // Atualizar a inscrição
    const updatedSignup = await prisma.preSaleSignup.update({
      where: { id },
      data: {
        fullName,
        email,
        documentId: cleanDocumentId,
        phone: phone ? phone.replace(/\D/g, '') : null,
        lotId,
        updatedAt: new Date()
      },
      include: {
        lot: {
          select: {
            name: true
          }
        }
      }
    });

    return NextResponse.json(updatedSignup);
  } catch (error) {
    console.error('Erro ao atualizar inscrição de pré-venda:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Verificar se a inscrição existe
    const existingSignup = await prisma.preSaleSignup.findUnique({
      where: { id }
    });

    if (!existingSignup) {
      return NextResponse.json(
        { error: 'Inscrição não encontrada' },
        { status: 404 }
      );
    }

    // Verificar se a pessoa já comprou
    if (existingSignup.purchaseStatus === 'COMPLETED') {
      return NextResponse.json(
        { error: 'Não é possível remover um inscrito que já realizou a compra' },
        { status: 400 }
      );
    }

    // Excluir a inscrição
    await prisma.preSaleSignup.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Inscrição removida com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir inscrição de pré-venda:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
