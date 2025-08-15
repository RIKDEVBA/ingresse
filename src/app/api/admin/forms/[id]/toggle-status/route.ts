import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Alternar o status do formulário (ativo/inativo)
export async function PATCH(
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
    const { isActive } = await request.json();
    
    // Verificar se o formulário existe
    const form = await prisma.dynamicForm.findUnique({
      where: { id: formId }
    });

    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // Atualizar o status do formulário
    const updatedForm = await prisma.dynamicForm.update({
      where: { id: formId },
      data: {
        isActive,
        updatedAt: new Date()
      }
    });

    return NextResponse.json({ 
      message: `Form ${isActive ? 'activated' : 'deactivated'} successfully`,
      form: updatedForm
    });

  } catch (error) {
    console.error('Error toggling form status:', error);
    return NextResponse.json({ error: 'Failed to update form status' }, { status: 500 });
  }
}
