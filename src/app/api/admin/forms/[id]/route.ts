import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Obter um formulário específico por ID
export async function GET(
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
    
    // Buscar formulário com seus campos
    const form = await prisma.dynamicForm.findUnique({
      where: { id: formId },
      include: {
        fields: {
          orderBy: { order: 'asc' }
        },
        _count: {
          select: { submissions: true }
        }
      }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    return NextResponse.json({ form });

  } catch (error) {
    console.error('Error fetching form:', error);
    return NextResponse.json({ error: 'Failed to fetch form' }, { status: 500 });
  }
}

// Atualizar um formulário existente
export async function PUT(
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
    const formData = await request.json();
    
    // Validações básicas
    if (!formData.title || !formData.slug) {
      return NextResponse.json({ error: 'Title and slug are required' }, { status: 400 });
    }

    // Verificar se o formulário existe
    const existingForm = await prisma.dynamicForm.findUnique({
      where: { id: formId },
      include: { fields: true }
    });

    if (!existingForm) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // Verificar se já existe outro formulário com o mesmo slug
    const slugExists = await prisma.dynamicForm.findFirst({
      where: { 
        slug: formData.slug,
        id: { not: formId }
      }
    });

    if (slugExists) {
      return NextResponse.json({ error: 'A form with this slug already exists' }, { status: 400 });
    }

    // Atualizar dados básicos do formulário
    const updatedForm = await prisma.dynamicForm.update({
      where: { id: formId },
      data: {
        title: formData.title,
        description: formData.description || '',
        slug: formData.slug,
        isActive: formData.isActive !== undefined ? formData.isActive : true,
        updatedAt: new Date()
      }
    });

    // Remover campos existentes e adicionar os novos
    await prisma.formField.deleteMany({
      where: { formId }
    });

    // Adicionar campos atualizados
    const fields = formData.fields.map((field: any, index: number) => ({
      label: field.label,
      fieldType: field.fieldType,
      placeholder: field.placeholder || '',
      helpText: field.helpText || '',
      isRequired: field.isRequired || false,
      options: field.options || '',
      order: index,
      formId
    }));

    await prisma.formField.createMany({
      data: fields
    });

    // Buscar formulário atualizado com campos
    const refreshedForm = await prisma.dynamicForm.findUnique({
      where: { id: formId },
      include: {
        fields: {
          orderBy: { order: 'asc' }
        }
      }
    });

    return NextResponse.json({ 
      message: 'Form updated successfully',
      form: refreshedForm
    });

  } catch (error) {
    console.error('Error updating form:', error);
    return NextResponse.json({ error: 'Failed to update form' }, { status: 500 });
  }
}

// Excluir um formulário
export async function DELETE(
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
    
    // Verificar se o formulário existe
    const form = await prisma.dynamicForm.findUnique({
      where: { id: formId },
      include: { 
        _count: {
          select: { submissions: true }
        }
      }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // Não permitir exclusão se houver respostas
    if (form._count.submissions > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete form with submissions. Deactivate it instead.' 
      }, { status: 400 });
    }

    // Excluir campos do formulário
    await prisma.formField.deleteMany({
      where: { formId }
    });

    // Excluir o formulário
    await prisma.dynamicForm.delete({
      where: { id: formId }
    });

    return NextResponse.json({ 
      message: 'Form deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting form:', error);
    return NextResponse.json({ error: 'Failed to delete form' }, { status: 500 });
  }
}
