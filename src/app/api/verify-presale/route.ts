import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { sign } from 'jsonwebtoken';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { document_id } = await request.json();

    if (!document_id) {
      return NextResponse.json(
        { message: 'CPF ou RG é obrigatório' }, 
        { status: 400 }
      );
    }

    // Limpa o documento (remove caracteres não numéricos)
    const cleanDocumentId = document_id.replace(/[^\d]/g, '');

    // Busca na tabela PreSaleSignup
    const preSaleSignup = await prisma.preSaleSignup.findFirst({
      where: {
        documentId: cleanDocumentId,
        purchaseStatus: 'PENDING', // Só permite acesso se ainda não comprou (status atualizado)
      },
      include: {
        lot: true, // Inclui informações do lote para verificar status
      },
    });

    if (!preSaleSignup) {
      return NextResponse.json(
        { message: 'Seu CPF/RG não foi encontrado na lista de pré-venda ou já realizou uma compra' }, 
        { status: 403 }
      );
    }

    if (preSaleSignup.lot.status !== 'active') {
      return NextResponse.json(
        { message: 'O lote exclusivo ainda não está disponível' }, 
        { status: 403 }
      );
    }

    // Cria token JWT para autorizar acesso à página de venda exclusiva
    const token = sign(
      { 
        document_id: cleanDocumentId, 
        pre_sale_id: preSaleSignup.id,
        lot_id: preSaleSignup.lotId,
        name: preSaleSignup.fullName,
        email: preSaleSignup.email
      }, 
      process.env.NEXTAUTH_SECRET || 'fallback_secret_key',
      { expiresIn: '2h' } // Token expira em 2 horas para dar tempo suficiente
    );

    return NextResponse.json({ 
      success: true, 
      token,
      name: preSaleSignup.fullName,
    });
  } catch (error) {
    console.error('Erro na verificação da pré-venda:', error);
    return NextResponse.json(
      { message: 'Erro ao processar a solicitação' }, 
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
