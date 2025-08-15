import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as os from 'os';

const execAsync = promisify(exec);
const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  let backupRecord: any = null;
  
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    console.log(`🚀 Iniciando backup solicitado por: ${session.user.email}`);

    // Buscar configurações do Backblaze
    const backblazeConfig = await prisma.backblazeSettings.findFirst({
      where: { isActive: true },
      orderBy: { lastUpdated: 'desc' }
    });

    if (!backblazeConfig || !backblazeConfig.keyId || !backblazeConfig.applicationKey || !backblazeConfig.bucketName) {
      return NextResponse.json({
        success: false,
        message: 'Configurações do Backblaze B2 não encontradas ou incompletas',
        error: 'Configure primeiro as credenciais do Backblaze B2 na seção de configurações'
      }, { status: 400 });
    }

    // Criar registro no histórico
    const fileName = `backup-${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.sql.gz`;
    backupRecord = await prisma.backupHistory.create({
      data: {
        fileName,
        status: 'in_progress',
        createdBy: session.user.email,
        startedAt: new Date()
      }
    });

    console.log(`📊 Backup registrado no histórico: ${backupRecord.id}`);

    // Detectar sistema operacional
    const platform = os.platform();
    const isWindows = platform === 'win32';

    // Definir script e ambiente
    const scriptName = isWindows ? 'backup-b2.ps1' : 'backup-b2.sh';
    const scriptPath = path.join(process.cwd(), 'scripts', 'backup', scriptName);

    console.log(`📍 Sistema detectado: ${platform}`);
    console.log(`📄 Script: ${scriptPath}`);

    // Definir comando base
    let command: string;
    
    if (isWindows) {
      command = `powershell -ExecutionPolicy Bypass -NoProfile -NonInteractive -File "${scriptPath}"`;
    } else {
      command = `chmod +x "${scriptPath}" && "${scriptPath}"`;
    }

    // Preparar variáveis de ambiente com as configurações do Backblaze
    const env = {
      ...process.env,
      B2_KEY_ID: backblazeConfig.keyId,
      B2_APPLICATION_KEY: backblazeConfig.applicationKey,
      B2_BUCKET: backblazeConfig.bucketName,
      B2_ENDPOINT: backblazeConfig.endpoint || 'https://s3.us-west-002.backblazeb2.com',
      DATABASE_NAME: process.env.DATABASE_NAME || 'ingresse',
      DATABASE_USER: process.env.DATABASE_USER || 'postgres',
      DATABASE_HOST: process.env.DATABASE_HOST || 'localhost',
      DATABASE_PORT: process.env.DATABASE_PORT || '5432',
      BACKUP_ADMIN: session.user.email,
      BACKUP_ID: backupRecord.id,
      NODE_ENV: process.env.NODE_ENV || 'development'
    };

    console.log(`⚙️ Variáveis configuradas: B2_BUCKET=${backblazeConfig.bucketName}`);

    // Verificar se pg_dump está disponível
    try {
      await execAsync('pg_dump --version', { timeout: 5000 });
      console.log('✅ pg_dump encontrado');
    } catch (error) {
      // Atualizar registro como falha
      await prisma.backupHistory.update({
        where: { id: backupRecord.id },
        data: {
          status: 'failed',
          completedAt: new Date(),
          errorMessage: 'pg_dump não encontrado no sistema'
        }
      });

      return NextResponse.json({
        success: false,
        message: 'PostgreSQL client (pg_dump) não encontrado no sistema',
        error: 'Para executar backups, instale o PostgreSQL client: https://www.postgresql.org/download/',
        troubleshooting: {
          windows: 'Baixe o PostgreSQL installer e adicione ao PATH do sistema',
          linux: 'sudo apt-get install postgresql-client-common postgresql-client',
          mac: 'brew install postgresql'
        }
      });
    }

    // Executar script com timeout de 10 minutos
    const startTime = Date.now();
    console.log(`🕒 Iniciando execução em: ${new Date(startTime).toLocaleString()}`);

    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: 600000, // 10 minutos
        env: env,
        cwd: process.cwd(),
        maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      });

      const endTime = Date.now();
      const duration = `${((endTime - startTime) / 1000).toFixed(1)}s`;

      console.log(`✅ Backup concluído em: ${duration}`);
      console.log(`📝 Output: ${stdout.slice(0, 500)}...`);

      // Parsear informações do output para extrair detalhes
      let actualFileName = fileName;
      let fileSize = 'Desconhecido';
      let b2Uploaded = false;
      let b2Url = '';

      // Tentar extrair informações do output
      const fileNameMatch = stdout.match(/Arquivo de backup:\s*(.+\.sql\.gz)/);
      const fileSizeMatch = stdout.match(/Tamanho do arquivo:\s*([^\n\r]+)/);
      const b2UploadMatch = stdout.match(/Upload para B2 bem-sucedido:\s*(.+)/);

      if (fileNameMatch) actualFileName = path.basename(fileNameMatch[1]);
      if (fileSizeMatch) fileSize = fileSizeMatch[1].trim();
      if (b2UploadMatch) {
        b2Uploaded = true;
        b2Url = b2UploadMatch[1].trim();
      }

      // Atualizar registro no histórico como sucesso
      await prisma.backupHistory.update({
        where: { id: backupRecord.id },
        data: {
          status: 'success',
          completedAt: new Date(),
          fileName: actualFileName,
          fileSize,
          duration,
          b2Uploaded,
          b2Url,
          scriptOutput: stdout
        }
      });

      console.log(`📊 Histórico atualizado: sucesso`);

      return NextResponse.json({
        success: true,
        message: 'Backup criado e enviado para o Backblaze B2 com sucesso!',
        details: {
          fileName: actualFileName,
          fileSize,
          duration,
          timestamp: new Date().toLocaleString('pt-BR'),
          admin: session.user.email,
          b2Uploaded,
          backupId: backupRecord.id
        },
        output: stdout
      });

    } catch (execError: any) {
      console.error('❌ Erro na execução do script:', execError);
      
      const duration = `${((Date.now() - startTime) / 1000).toFixed(1)}s`;
      
      // Atualizar registro no histórico como falha
      await prisma.backupHistory.update({
        where: { id: backupRecord.id },
        data: {
          status: 'failed',
          completedAt: new Date(),
          duration,
          errorMessage: execError.message,
          scriptOutput: execError.stdout || '',
        }
      });

      throw execError; // Re-throw para ser capturado pelo catch externo
    }

  } catch (error: any) {
    console.error('❌ Erro no backup:', error);

    // Se houve erro e existe registro, marcar como falhado
    if (backupRecord) {
      try {
        await prisma.backupHistory.update({
          where: { id: backupRecord.id },
          data: {
            status: 'failed',
            completedAt: new Date(),
            errorMessage: error.message
          }
        });
      } catch (updateError) {
        console.error('Erro ao atualizar histórico:', updateError);
      }
    }

    // Verificar se é erro de timeout
    if (error.code === 'ETIMEDOUT') {
      return NextResponse.json({
        success: false,
        message: 'Timeout: Backup demorou mais de 10 minutos para completar',
        error: 'O processo foi interrompido por exceder o tempo limite',
        errorOutput: error.stderr || error.message
      });
    }

    // Outros erros
    return NextResponse.json({
      success: false,
      message: 'Erro durante a execução do backup',
      error: error.message || 'Erro desconhecido',
      errorOutput: error.stderr || ''
    });
  }
}
