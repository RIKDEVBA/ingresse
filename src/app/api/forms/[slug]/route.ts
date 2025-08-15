import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface FormField {
  id: string;
  label: string;
  fieldType: string;
  placeholder?: string | null;
  helpText?: string | null;
  isRequired: boolean;
  options?: string | null;
  order: number;
}

// Obter os detalhes e campos de um formulário público
export async function GET(
  request: NextRequest,
  context: { params: { slug: string } }
) {
  try {
    // Aguardar context.params antes de usar suas propriedades
    const { slug } = await context.params;
    
    if (!slug) {
      return NextResponse.json({ error: 'Slug parameter is required' }, { status: 400 });
    }
    
    // Buscar formulário ativo com seus campos
    const form = await prisma.dynamicForm.findFirst({
      where: { 
        slug,
        isActive: true
      },
      include: {
        fields: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found or inactive' }, { status: 404 });
    }

    // Remover campos sensíveis ou desnecessários para uso público
    const publicForm = {
      id: form.id,
      title: form.title,
      description: form.description,
      fields: form.fields.map((field: FormField) => ({
        id: field.id,
        label: field.label,
        fieldType: field.fieldType,
        placeholder: field.placeholder,
        helpText: field.helpText,
        isRequired: field.isRequired,
        options: field.options ? field.options.split(',').map((opt: string) => opt.trim()) : [],
        order: field.order
      }))
    };

    return NextResponse.json({ form: publicForm });

  } catch (error) {
    console.error('Error fetching form:', error);
    return NextResponse.json({ error: 'Failed to fetch form' }, { status: 500 });
  }
}

// Enviar uma resposta para um formulário
export async function POST(
  request: NextRequest,
  context: { params: { slug: string } }
) {
  try {
    // Aguardar context.params antes de usar suas propriedades
    const { slug } = await context.params;
    
    if (!slug) {
      return NextResponse.json({ error: 'Slug parameter is required' }, { status: 400 });
    }
    
    // Buscar formulário para validação
    const form = await prisma.dynamicForm.findFirst({
      where: { 
        slug,
        isActive: true
      },
      include: {
        fields: {
          orderBy: { order: 'asc' },
          where: { isRequired: true }
        }
      }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found or inactive' }, { status: 404 });
    }

    // Obter dados da submissão
    const submissionData = await request.json();
    
    // Validar campos obrigatórios
    const missingFields = form.fields.filter((field: FormField) => 
      !submissionData[field.id] || 
      (typeof submissionData[field.id] === 'string' && submissionData[field.id].trim() === '')
    );

    if (missingFields.length > 0) {
      return NextResponse.json({ 
        error: 'Missing required fields',
        fields: missingFields.map((f: FormField) => f.label)
      }, { status: 400 });
    }

    // Salvar submissão
    const submission = await prisma.formSubmission.create({
      data: {
        formId: form.id,
        data: submissionData,
        ipAddress: request.headers.get('x-forwarded-for') || '',
        userAgent: request.headers.get('user-agent') || ''
      }
    });

    return NextResponse.json({ 
      message: 'Form submitted successfully',
      submissionId: submission.id
    }, { status: 201 });

  } catch (error) {
    console.error('Error submitting form:', error);
    return NextResponse.json({ error: 'Failed to submit form' }, { status: 500 });
  }
}
