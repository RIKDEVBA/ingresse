import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Listar todas as submissões de um formulário
export async function GET(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    // Verificar autenticação do admin
    const adminUser = await verifyAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Aguardar context.params antes de usar suas propriedades
    const { id: formId } = await context.params;
    
    // Parâmetros de busca e paginação
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Buscar o formulário com seus campos
    const form = await prisma.dynamicForm.findUnique({
      where: { id: formId },
      include: {
        fields: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // Buscar submissões do formulário
    const submissions = await prisma.formSubmission.findMany({
      where: { formId },
      orderBy: { submittedAt: 'desc' },
      skip,
      take: limit,
    });

    // Contar total de submissões para paginação
    const total = await prisma.formSubmission.count({
      where: { formId },
    });

    // Preparar as submissões com os dados formatados
    const formattedSubmissions = submissions.map(submission => ({
      ...submission,
      data: typeof submission.data === 'string' ? JSON.parse(submission.data) : submission.data
    }));

    return NextResponse.json({
      formTitle: form.title,
      formFields: form.fields,
      submissions: formattedSubmissions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching form submissions:', error);
    return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 });
  }
}

// Exportar submissões como CSV (opcional, pode ser implementado posteriormente)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar autenticação do admin
    const adminUser = await verifyAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formId = params.id;
    const { action } = await request.json();
    
    // Verificar se a ação é exportar para CSV
    if (action !== 'export_csv') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Buscar o formulário com seus campos
    const form = await prisma.dynamicForm.findUnique({
      where: { id: formId },
      include: {
        fields: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // Buscar todas as submissões do formulário
    const submissions = await prisma.formSubmission.findMany({
      where: { formId },
      orderBy: { createdAt: 'desc' },
    });

    // Preparar dados para exportação CSV
    // Formato: ID, Data de Submissão, Campo1, Campo2, Campo3, ...
    
    // Cabeçalhos
    const headers = ['ID', 'Data de Submissão', ...form.fields.map(field => field.label)];
    
    // Linhas de dados
    const rows = submissions.map(sub => {
      const data = JSON.parse(sub.data as string);
      
      // Valores para cada campo na ordem correta
      const fieldValues = form.fields.map(field => {
        const value = data[field.id] || '';
        // Remover vírgulas e quebras de linha para não quebrar o CSV
        return typeof value === 'string' 
          ? `"${value.replace(/"/g, '""')}"`
          : value;
      });
      
      // Formatar data
      const date = new Date(sub.createdAt).toLocaleString('pt-BR');
      
      // Linha completa
      return [sub.id, date, ...fieldValues].join(',');
    });
    
    // Montar CSV
    const csv = [headers.join(','), ...rows].join('\n');
    
    // Retornar dados CSV
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="submissoes_${form.slug}_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });

  } catch (error) {
    console.error('Error exporting form submissions:', error);
    return NextResponse.json({ error: 'Failed to export submissions' }, { status: 500 });
  }
}
