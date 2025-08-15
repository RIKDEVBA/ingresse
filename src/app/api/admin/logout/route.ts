import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação do administrador
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Não autorizado' }, 
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    
    // Obter o ID do administrador da requisição
    const { adminId } = await request.json();

    if (!adminId) {
      return NextResponse.json(
        { message: 'ID do administrador é obrigatório' }, 
        { status: 400 }
      );
    }

    // Obter informações do request
    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    // Registrar atividade de logout
    await prisma.adminActivity.create({
      data: {
        adminId,
        action: 'LOGOUT',
        details: 'Logout realizado com sucesso',
        ipAddress,
        userAgent
      }
    });

    return NextResponse.json({
      message: 'Logout registrado com sucesso'
    });
  } catch (error: any) {
    console.error('Erro ao registrar logout:', error);
    
    return NextResponse.json(
      { message: `Erro ao registrar logout: ${error.message}` }, 
      { status: 500 }
    );
  }
}
