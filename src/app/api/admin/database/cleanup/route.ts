import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { checkAuth } from '@/lib/auth'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    // Verificar autenticação
    const authCheck = await checkAuth()
    if (!authCheck.success) {
      return NextResponse.json({ 
        success: false, 
        message: 'Não autorizado',
      }, { status: 401 })
    }

    // Iniciar transação para garantir que tudo seja excluído ou nada
    const result = await prisma.$transaction(async (tx) => {
      // Limpar todos os registros
      await tx.userPresale.deleteMany({
        where: {} // Remove todos os registros
      })
      
      await tx.backup.deleteMany({
        where: {} // Remove todos os registros
      })

      await tx.payment.deleteMany({
        where: {} // Remove todos os registros
      })

      // Retornar estatísticas da limpeza
      const stats = {
        presalesDeleted: await tx.userPresale.count({
          where: {} // Conta todos os registros
        }),
        backupsDeleted: await tx.backup.count({
          where: {} // Conta todos os registros
        }),
        paymentsDeleted: await tx.payment.count({
          where: {} // Conta todos os registros
        })
      }

      return stats
    })

    return NextResponse.json({
      success: true,
      message: 'Limpeza concluída com sucesso',
      details: result
    })

  } catch (error) {
    console.error('Erro na limpeza:', error)
    return NextResponse.json({
      success: false,
      message: 'Erro ao executar limpeza',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}
