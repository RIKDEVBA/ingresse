import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Buscar histórico de backups
export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    // Buscar histórico de backups
    const [backups, total] = await Promise.all([
      prisma.backupHistory.findMany({
        orderBy: { startedAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.backupHistory.count()
    ]);

    // Estatísticas
    const [successCount, failedCount, lastSuccess] = await Promise.all([
      prisma.backupHistory.count({
        where: { status: 'success' }
      }),
      prisma.backupHistory.count({
        where: { status: 'failed' }
      }),
      prisma.backupHistory.findFirst({
        where: { status: 'success' },
        orderBy: { completedAt: 'desc' }
      })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        backups,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        },
        stats: {
          total,
          success: successCount,
          failed: failedCount,
          lastSuccess: lastSuccess?.completedAt || null
        }
      }
    });

  } catch (error) {
    console.error('Erro ao buscar histórico de backups:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
