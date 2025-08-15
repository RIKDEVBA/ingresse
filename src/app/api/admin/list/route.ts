import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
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
    
    // Em uma implementação real, você validaria o token aqui
    
    // Buscar lista de administradores
    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        usuario: true,
        isActive: true,
        role: true,
        lastLogin: true
      },
      where: {
        isActive: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json({
      admins
    });
  } catch (error: any) {
    console.error('Erro ao buscar administradores:', error);
    
    return NextResponse.json(
      { message: `Erro ao buscar administradores: ${error.message}` }, 
      { status: 500 }
    );
  }
}
