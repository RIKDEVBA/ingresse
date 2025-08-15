import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Buscar configurações do Backblaze B2
export async function GET() {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Buscar configurações
    const config = await prisma.backblazeSettings.findFirst({
      orderBy: { lastUpdated: 'desc' }
    });

    // Se não existir, criar um registro padrão
    if (!config) {
      const newConfig = await prisma.backblazeSettings.create({
        data: {
          endpoint: 'https://s3.us-west-002.backblazeb2.com',
          updatedBy: session.user.email
        }
      });

      return NextResponse.json({
        success: true,
        config: {
          id: newConfig.id,
          keyId: '',
          keyName: '',
          applicationKey: '',
          bucketName: '',
          endpoint: newConfig.endpoint,
          isActive: newConfig.isActive,
          lastUpdated: newConfig.lastUpdated
        }
      });
    }

    // Retornar configurações (sem revelar a applicationKey completa)
    return NextResponse.json({
      success: true,
      config: {
        id: config.id,
        keyId: config.keyId || '',
        keyName: config.keyName || '',
        applicationKey: config.applicationKey ? '••••••••••••' + config.applicationKey.slice(-4) : '',
        bucketName: config.bucketName || '',
        endpoint: config.endpoint || 'https://s3.us-west-002.backblazeb2.com',
        isActive: config.isActive,
        lastUpdated: config.lastUpdated
      }
    });

  } catch (error) {
    console.error('Erro ao buscar configurações B2:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' }, 
      { status: 500 }
    );
  }
}

// POST - Salvar configurações do Backblaze B2
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { keyId, keyName, applicationKey, bucketName, endpoint, isActive } = body;

    // Validações básicas
    if (!keyId || !keyName || !applicationKey || !bucketName) {
      return NextResponse.json(
        { error: 'Todos os campos obrigatórios devem ser preenchidos' },
        { status: 400 }
      );
    }

    // Buscar configuração existente
    const existingConfig = await prisma.backblazeSettings.findFirst();

    let config;
    if (existingConfig) {
      // Atualizar configuração existente
      config = await prisma.backblazeSettings.update({
        where: { id: existingConfig.id },
        data: {
          keyId: keyId.trim(),
          keyName: keyName.trim(),
          applicationKey: applicationKey.trim(),
          bucketName: bucketName.trim(),
          endpoint: endpoint?.trim() || 'https://s3.us-west-002.backblazeb2.com',
          isActive: Boolean(isActive),
          lastUpdated: new Date(),
          updatedBy: session.user.email
        }
      });
    } else {
      // Criar nova configuração
      config = await prisma.backblazeSettings.create({
        data: {
          keyId: keyId.trim(),
          keyName: keyName.trim(),
          applicationKey: applicationKey.trim(),
          bucketName: bucketName.trim(),
          endpoint: endpoint?.trim() || 'https://s3.us-west-002.backblazeb2.com',
          isActive: Boolean(isActive),
          updatedBy: session.user.email
        }
      });
    }

    console.log(`✅ Configurações B2 ${existingConfig ? 'atualizadas' : 'criadas'} por:`, session.user.email);

    return NextResponse.json({
      success: true,
      message: 'Configurações salvas com sucesso',
      config: {
        id: config.id,
        keyId: config.keyId,
        keyName: config.keyName,
        applicationKey: '••••••••••••' + config.applicationKey!.slice(-4),
        bucketName: config.bucketName,
        endpoint: config.endpoint,
        isActive: config.isActive,
        lastUpdated: config.lastUpdated
      }
    });

  } catch (error) {
    console.error('Erro ao salvar configurações B2:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' }, 
      { status: 500 }
    );
  }
}

// PUT - Testar conexão com B2
export async function PUT(request: NextRequest) {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { keyId, applicationKey, bucketName } = body;

    if (!keyId || !applicationKey || !bucketName) {
      return NextResponse.json(
        { error: 'Credenciais obrigatórias para teste' },
        { status: 400 }
      );
    }

    console.log(`🧪 Testando conexão B2 para bucket: ${bucketName}`);

    // Testar conexão real com B2 usando a API
    try {
      // Primeiro, vamos fazer a autorização
      const authResponse = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
        method: 'GET',
        headers: {
          'Authorization': 'Basic ' + Buffer.from(keyId + ':' + applicationKey).toString('base64')
        }
      });

      if (!authResponse.ok) {
        const errorText = await authResponse.text();
        console.error('❌ Erro na autorização B2:', errorText);
        
        return NextResponse.json({
          success: false,
          message: 'Falha na autorização com Backblaze B2',
          error: `Código ${authResponse.status}: Verifique suas credenciais`
        });
      }

      const authData = await authResponse.json();
      console.log('✅ Autorização B2 bem-sucedida');

      // Agora vamos listar buckets para verificar se o bucket existe
      const bucketsResponse = await fetch(`${authData.apiUrl}/b2api/v2/b2_list_buckets`, {
        method: 'POST',
        headers: {
          'Authorization': authData.authorizationToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountId: authData.accountId
        })
      });

      if (!bucketsResponse.ok) {
        const errorText = await bucketsResponse.text();
        console.error('❌ Erro ao listar buckets:', errorText);
        
        return NextResponse.json({
          success: false,
          message: 'Falha ao acessar buckets no Backblaze B2',
          error: `Código ${bucketsResponse.status}: Problema ao listar buckets`
        });
      }

      const bucketsData = await bucketsResponse.json();
      const bucket = bucketsData.buckets.find((b: any) => b.bucketName === bucketName);

      if (!bucket) {
        console.log(`❌ Bucket '${bucketName}' não encontrado`);
        
        return NextResponse.json({
          success: false,
          message: 'Bucket não encontrado no Backblaze B2',
          error: `O bucket '${bucketName}' não existe ou você não tem acesso a ele`
        });
      }

      console.log(`✅ Bucket '${bucketName}' encontrado e acessível`);

      return NextResponse.json({
        success: true,
        message: 'Conexão com Backblaze B2 testada com sucesso',
        details: {
          keyId: keyId.slice(0, 8) + '...',
          bucketName,
          bucketType: bucket.bucketType,
          accountId: authData.accountId,
          status: 'connected',
          apiUrl: authData.apiUrl
        }
      });

    } catch (networkError: any) {
      console.error('❌ Erro de rede ao testar B2:', networkError);
      
      return NextResponse.json({
        success: false,
        message: 'Erro de conexão com Backblaze B2',
        error: `Falha de rede: ${networkError.message}. Verifique sua conexão com a internet.`
      });
    }

  } catch (error) {
    console.error('❌ Erro interno ao testar conexão B2:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' }, 
      { status: 500 }
    );
  }
}
