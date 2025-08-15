import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Caminho para o arquivo de configurações
const configFilePath = path.join(process.cwd(), '.env.local');

// Função para ler as configurações do arquivo .env.local
async function readEnvConfig() {
  try {
    const envData = await fs.readFile(configFilePath, 'utf-8');
    const lines = envData.split('\n');
    
    const config = {
      mpPublicKey: '',
      mpAccessToken: '',
      mpWebhookSecret: '',
      hostUrl: ''
    };
    
    // Extrair os valores das variáveis específicas
    for (const line of lines) {
      if (line.startsWith('NEXT_PUBLIC_MP_PUBLIC_KEY=')) {
        config.mpPublicKey = line.split('=')[1]?.trim() || '';
      } else if (line.startsWith('MP_ACCESS_TOKEN=')) {
        config.mpAccessToken = line.split('=')[1]?.trim() || '';
      } else if (line.startsWith('MERCADO_PAGO_WEBHOOK_SECRET=')) {
        config.mpWebhookSecret = line.split('=')[1]?.trim() || '';
      } else if (line.startsWith('NEXT_PUBLIC_HOST_URL=')) {
        config.hostUrl = line.split('=')[1]?.trim() || '';
      }
    }
    
    return config;
  } catch (error) {
    console.error('Erro ao ler o arquivo .env.local:', error);
    return {
      mpPublicKey: '',
      mpAccessToken: '',
      mpWebhookSecret: '',
      hostUrl: ''
    };
  }
}

// Função para escrever as configurações no arquivo .env.local
async function writeEnvConfig(config: { 
  mpPublicKey: string, 
  mpAccessToken: string,
  mpWebhookSecret: string,
  hostUrl: string
}) {
  try {
    let envData = '';
    
    try {
      // Ler o arquivo existente
      envData = await fs.readFile(configFilePath, 'utf-8');
    } catch (err) {
      // Se o arquivo não existir, criar um novo
      envData = '';
    }
    
    const lines = envData.split('\n');
    const newLines = [];
    
    // Flags para verificar se as variáveis já existem
    const exists = {
      mpPublicKey: false,
      mpAccessToken: false,
      mpWebhookSecret: false,
      hostUrl: false
    };
    
    // Atualizar valores existentes
    for (const line of lines) {
      if (line.startsWith('NEXT_PUBLIC_MP_PUBLIC_KEY=')) {
        newLines.push(`NEXT_PUBLIC_MP_PUBLIC_KEY=${config.mpPublicKey}`);
        exists.mpPublicKey = true;
      } else if (line.startsWith('MP_ACCESS_TOKEN=')) {
        newLines.push(`MP_ACCESS_TOKEN=${config.mpAccessToken}`);
        exists.mpAccessToken = true;
      } else if (line.startsWith('MERCADO_PAGO_WEBHOOK_SECRET=')) {
        newLines.push(`MERCADO_PAGO_WEBHOOK_SECRET=${config.mpWebhookSecret}`);
        exists.mpWebhookSecret = true;
      } else if (line.startsWith('NEXT_PUBLIC_HOST_URL=')) {
        newLines.push(`NEXT_PUBLIC_HOST_URL=${config.hostUrl}`);
        exists.hostUrl = true;
      } else {
        newLines.push(line);
      }
    }
    
    // Adicionar variáveis que não existiam
    if (!exists.mpPublicKey) {
      newLines.push(`NEXT_PUBLIC_MP_PUBLIC_KEY=${config.mpPublicKey}`);
    }
    if (!exists.mpAccessToken) {
      newLines.push(`MP_ACCESS_TOKEN=${config.mpAccessToken}`);
    }
    if (!exists.mpWebhookSecret) {
      newLines.push(`MERCADO_PAGO_WEBHOOK_SECRET=${config.mpWebhookSecret}`);
    }
    if (!exists.hostUrl) {
      newLines.push(`NEXT_PUBLIC_HOST_URL=${config.hostUrl}`);
    }
    
    // Escrever de volta no arquivo
    await fs.writeFile(configFilePath, newLines.join('\n'), 'utf-8');
    
    return true;
  } catch (error) {
    console.error('Erro ao escrever no arquivo .env.local:', error);
    return false;
  }
}

// Rota GET para buscar as configurações de pagamento
export async function GET(req: NextRequest) {
  try {
    const config = await readEnvConfig();
    
    return NextResponse.json(config);
  } catch (error) {
    console.error('Erro ao buscar configurações de pagamento:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar configurações de pagamento' },
      { status: 500 }
    );
  }
}

// Rota PUT para atualizar as configurações de pagamento
export async function PUT(req: NextRequest) {
  try {
    const config = await req.json();
    const success = await writeEnvConfig(config);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Erro ao salvar configurações' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Configurações de pagamento atualizadas com sucesso',
    });
  } catch (error) {
    console.error('Erro ao atualizar configurações de pagamento:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar configurações de pagamento' },
      { status: 500 }
    );
  }
}
