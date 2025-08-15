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
    
    // Obter dados da requisição
    const { adminId, action, details } = await request.json();

    if (!adminId || !action) {
      return NextResponse.json(
        { message: 'adminId e action são obrigatórios' }, 
        { status: 400 }
      );
    }

    // Obter informações do request
    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    // Registrar atividade
    const activity = await prisma.adminActivity.create({
      data: {
        adminId,
        action,
        details,
        ipAddress: ipAddress.toString(),
        userAgent
      }
    });

    return NextResponse.json({
      message: 'Atividade registrada com sucesso',
      activity
    }, { status: 201 });
  } catch (error: any) {
    console.error('Erro ao registrar atividade:', error);
    
    return NextResponse.json(
      { message: `Erro ao registrar atividade: ${error.message}` }, 
      { status: 500 }
    );
  }
}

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
    
    // Obter parâmetros da URL
    const { searchParams } = new URL(request.url);
    const adminId = searchParams.get('adminId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const action = searchParams.get('action');
    
    // Calcular o offset para paginação
    const skip = (page - 1) * limit;
    
    // Construir filtro
    let where: any = {};
    
    if (adminId) {
      where.adminId = adminId;
    }
    
    if (action) {
      where.action = action;
    }
    
    // Buscar atividades com paginação
    const activities = await prisma.adminActivity.findMany({
      where,
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true,
            usuario: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    });
    
    // Contar total de registros para paginação
    const total = await prisma.adminActivity.count({ where });
    
    return NextResponse.json({
      activities,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error('Erro ao buscar atividades:', error);
    
    return NextResponse.json(
      { message: `Erro ao buscar atividades: ${error.message}` }, 
      { status: 500 }
    );
  }
}
