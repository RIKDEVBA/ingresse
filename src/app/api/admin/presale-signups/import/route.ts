import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'Nenhum arquivo enviado' },
        { status: 400 }
      );
    }

    // Verificar se é um arquivo CSV
    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Apenas arquivos CSV são aceitos' },
        { status: 400 }
      );
    }

    // Ler o conteúdo do arquivo
    const text = await file.text();
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);

    if (lines.length === 0) {
      return NextResponse.json(
        { error: 'Arquivo CSV está vazio' },
        { status: 400 }
      );
    }

    // Verificar se tem cabeçalho (assumir que primeira linha é cabeçalho se contém vírgulas)
    const headerLine = lines[0];
    const hasHeader = headerLine.toLowerCase().includes('nome') || headerLine.toLowerCase().includes('email');
    
    const dataLines = hasHeader ? lines.slice(1) : lines;

    let imported = 0;
    let duplicates = 0;
    let errors = 0;
    const errorDetails: string[] = [];

    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const columns = line.split(',').map(col => col.trim().replace(/"/g, ''));

      try {
        // Formato esperado: Nome Completo, E-mail, Documento, Telefone, Lote ID
        const [fullName, email, documentId, phone, lotId] = columns;

        // Validações básicas
        if (!fullName || !email || !documentId || !lotId) {
          errors++;
          errorDetails.push(`Linha ${i + (hasHeader ? 2 : 1)}: Dados obrigatórios em falta`);
          continue;
        }

        const cleanDocumentId = documentId.replace(/\D/g, '');
        
        if (cleanDocumentId.length < 8) {
          errors++;
          errorDetails.push(`Linha ${i + (hasHeader ? 2 : 1)}: Documento inválido`);
          continue;
        }

        // Verificar se o documento já existe
        const existingSignup = await prisma.preSaleSignup.findUnique({
          where: { documentId: cleanDocumentId }
        });

        if (existingSignup) {
          duplicates++;
          continue;
        }

        // Verificar se o lote existe
        const lot = await prisma.ticketLot.findUnique({
          where: { id: lotId }
        });

        if (!lot) {
          errors++;
          errorDetails.push(`Linha ${i + (hasHeader ? 2 : 1)}: Lote não encontrado`);
          continue;
        }

        if (!lot.requiresVerification) {
          errors++;
          errorDetails.push(`Linha ${i + (hasHeader ? 2 : 1)}: Lote não requer verificação`);
          continue;
        }

        // Criar a inscrição
        await prisma.preSaleSignup.create({
          data: {
            fullName,
            email,
            documentId: cleanDocumentId,
            phone: phone ? phone.replace(/\D/g, '') : null,
            lotId,
            purchaseStatus: 'PENDING'
          }
        });

        imported++;
      } catch (error) {
        errors++;
        errorDetails.push(`Linha ${i + (hasHeader ? 2 : 1)}: Erro interno`);
      }
    }

    return NextResponse.json({
      imported,
      duplicates,
      errors,
      total: dataLines.length,
      errorDetails: errorDetails.slice(0, 10) // Limitar a 10 erros para não sobrecarregar
    });
  } catch (error) {
    console.error('Erro ao importar CSV:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
