import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// Função auxiliar para verificar se o usuário é admin
async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === 'admin';
}

// Função para validar um CPF/documento
function isValidDocument(document: string): boolean {
  // Remove todos os caracteres não numéricos
  const cleanDocument = document.replace(/\D/g, '');
  
  // Verifica se tem 11 (CPF) ou 9 (RG aproximadamente) dígitos
  return cleanDocument.length === 11 || (cleanDocument.length >= 5 && cleanDocument.length <= 14);
}

// Rota POST para adicionar leads em massa
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação e autorização
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Obter dados da requisição
    const { documents, lotId } = await request.json();

    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      return NextResponse.json(
        { error: 'Lista de documentos é obrigatória e não pode estar vazia' },
        { status: 400 }
      );
    }

    if (!lotId) {
      return NextResponse.json(
        { error: 'ID do lote é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o lote existe
    const lotExists = await prisma.ticketLot.findUnique({
      where: { id: lotId },
    });

    if (!lotExists) {
      return NextResponse.json(
        { error: 'Lote não encontrado' },
        { status: 404 }
      );
    }

    // Processar a lista de documentos
    const validDocuments = documents
      .map((doc: string) => doc.trim())
      .filter((doc: string) => doc && isValidDocument(doc))
      .map((doc: string) => doc.replace(/\D/g, ''));

    // Remover duplicatas
    const uniqueDocuments = [...new Set(validDocuments)];

    // Verificar documentos já existentes
    const existingDocuments = await prisma.preSaleSignup.findMany({
      where: {
        documentId: {
          in: uniqueDocuments
        }
      },
      select: { documentId: true }
    });

    const existingDocumentIds = existingDocuments.map(d => d.documentId);
    const newDocuments = uniqueDocuments.filter(doc => !existingDocumentIds.includes(doc));

    // Criar registros para os novos documentos
    if (newDocuments.length > 0) {
      await prisma.preSaleSignup.createMany({
        data: newDocuments.map(docId => ({
          documentId: docId,
          fullName: 'A Confirmar', // Valor padrão, será atualizado quando o usuário se registrar
          email: 'a_confirmar@example.com',
          phone: 'A Confirmar',
          lotId: lotId,
        })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json({
      success: true,
      message: `${newDocuments.length} documento(s) adicionado(s) com sucesso.`,
      total: uniqueDocuments.length,
      added: newDocuments.length,
      duplicates: uniqueDocuments.length - newDocuments.length,
      skipped: documents.length - uniqueDocuments.length,
    });

  } catch (error) {
    console.error('Erro ao processar leads:', error);
    return NextResponse.json(
      { error: 'Erro ao processar a requisição' },
      { status: 500 }
    );
  }
}

// Rota GET para listar todos os leads
export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação e autorização
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const url = new URL(request.url);
    const lotId = url.searchParams.get('lotId');
    const status = url.searchParams.get('status');
    
    // Construir o filtro para a consulta
    const filter: any = {};
    
    if (lotId) {
      filter.lotId = lotId;
    }
    
    if (status) {
      filter.purchaseStatus = status;
    }

    // Buscar os leads
    const leads = await prisma.preSaleSignup.findMany({
      where: filter,
      include: {
        lot: {
          select: {
            name: true,
            event: {
              select: {
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(leads);

  } catch (error) {
    console.error('Erro ao buscar leads:', error);
    return NextResponse.json(
      { error: 'Erro ao processar a requisição' },
      { status: 500 }
    );
  }
}
