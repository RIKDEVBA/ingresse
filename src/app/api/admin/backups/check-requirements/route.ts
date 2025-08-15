import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const requirements = {
      pgdump: false,
      b2cli: false,
      python: false,
      powershell: false
    };

    // Verificar pg_dump
    try {
      await execAsync('pg_dump --version', { timeout: 5000 });
      requirements.pgdump = true;
    } catch (error) {
      // pg_dump não encontrado
    }

    // Verificar b2 CLI
    try {
      await execAsync('b2 version', { timeout: 5000 });
      requirements.b2cli = true;
    } catch (error) {
      // b2 não encontrado
    }

    // Verificar Python
    try {
      await execAsync('python --version', { timeout: 5000 });
      requirements.python = true;
    } catch (error) {
      try {
        await execAsync('python3 --version', { timeout: 5000 });
        requirements.python = true;
      } catch (error2) {
        // Python não encontrado
      }
    }

    // Verificar PowerShell (Windows)
    if (process.platform === 'win32') {
      try {
        await execAsync('powershell -Command "Get-Host"', { timeout: 5000 });
        requirements.powershell = true;
      } catch (error) {
        // PowerShell não encontrado
      }
    } else {
      requirements.powershell = true; // Não necessário em Linux/Mac
    }

    const allRequirementsMet = requirements.pgdump && requirements.python && requirements.powershell;
    const canInstallB2 = requirements.python && !requirements.b2cli;

    return NextResponse.json({
      success: true,
      requirements,
      status: {
        ready: allRequirementsMet && requirements.b2cli,
        canInstallB2,
        needsSetup: !allRequirementsMet
      },
      recommendations: {
        pgdump: !requirements.pgdump ? 'Instale PostgreSQL client: https://www.postgresql.org/download/' : null,
        python: !requirements.python ? 'Instale Python: https://www.python.org/downloads/' : null,
        b2cli: !requirements.b2cli && requirements.python ? 'Execute: pip install b2' : null
      }
    });

  } catch (error) {
    console.error('Erro ao verificar requisitos:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
