import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Listar todos os formulários
export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação do admin
    const adminUser = await verifyAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parâmetros de busca e paginação
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Consultar formulários com contagem de respostas
    const forms = await prisma.dynamicForm.findMany({
      where: {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
        ],
      },
      include: {
        _count: {
          select: { submissions: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    // Contar total de formulários para paginação
    const total = await prisma.dynamicForm.count({
      where: {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
        ],
      },
    });

    return NextResponse.json({
      forms,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching forms:', error);
    return NextResponse.json({ error: 'Failed to fetch forms' }, { status: 500 });
  }
}

// Criar novo formulário
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação do admin
    const adminUser = await verifyAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Obter dados do formulário
    const formData = await request.json();
    
    // Validações básicas
    if (!formData.title || !formData.slug) {
      return NextResponse.json({ error: 'Title and slug are required' }, { status: 400 });
    }

    // Verificar se já existe formulário com mesmo slug
    const existingForm = await prisma.dynamicForm.findFirst({
      where: { slug: formData.slug }
    });

    if (existingForm) {
      return NextResponse.json({ error: 'A form with this slug already exists' }, { status: 400 });
    }

    // Extrair campos e remover IDs temporários
    const fields = formData.fields.map((field: any, index: number) => ({
      label: field.label,
      fieldType: field.fieldType,
      placeholder: field.placeholder || '',
      helpText: field.helpText || '',
      isRequired: field.isRequired || false,
      options: field.options || '',
      order: index
    }));

    // Criar formulário com campos
    const newForm = await prisma.dynamicForm.create({
      data: {
        title: formData.title,
        description: formData.description || '',
        slug: formData.slug,
        isActive: formData.isActive !== undefined ? formData.isActive : true,
        createdBy: adminUser.id,
        fields: {
          create: fields
        }
      },
      include: {
        fields: true
      }
    });

    return NextResponse.json({ 
      message: 'Form created successfully',
      form: newForm
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating form:', error);
    return NextResponse.json({ error: 'Failed to create form' }, { status: 500 });
  }
}
