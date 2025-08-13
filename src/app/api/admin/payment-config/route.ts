import { NextRequest, NextResponse } from 'next/server';

// Função para validar token do Mercado Pago
async function validateMercadoPagoToken(accessToken: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.mercadopago.com/users/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    return response.status === 200;
  } catch (error) {
    console.error('Erro ao validar token:', error);
    return false;
  }
}

export async function GET(request: NextRequest) {
  // Verificar autenticação (simplificado - implementar autenticação adequada em ambiente de produção)
  // Em um sistema real, usaria um sistema de autenticação como Next-Auth
  
  try {
    const publicKey = process.env.NEXT_PUBLIC_MP_PUBLIC_KEY || '';
    const accessToken = process.env.MP_ACCESS_TOKEN || '';
    
    return NextResponse.json({
      publicKey,
      // Não retorne o accessToken completo, apenas uma indicação de sua presença
      accessTokenConfigured: !!accessToken,
      isTest: accessToken.startsWith('TEST-')
    }, { status: 200 });
  } catch (error) {
    console.error('Erro ao obter configuração de pagamento:', error);
    return NextResponse.json({ error: 'Falha ao recuperar configurações' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // Verificar autenticação (simplificado - implementar autenticação adequada em ambiente de produção)
  
  try {
    const { publicKey, accessToken } = await request.json();
    
    // Validar dados
    if (!publicKey || !accessToken) {
      return NextResponse.json({ error: 'Chaves não podem estar vazias' }, { status: 400 });
    }
    
    // Validar token no Mercado Pago
    const isValid = await validateMercadoPagoToken(accessToken);
    if (!isValid) {
      return NextResponse.json({ 
        error: 'Token inválido ou expirado', 
        details: 'O token fornecido não foi aceito pelo Mercado Pago'
      }, { status: 400 });
    }
    
    // Em um ambiente real, você armazenaria isso em um banco de dados seguro
    // ou usando um serviço de gerenciamento de segredos
    // Aqui estamos apenas retornando sucesso sem realmente salvar em variáveis de ambiente
    // pois isso requereria uma reconstrução da aplicação
    
    return NextResponse.json({ 
      success: true,
      message: 'Configuração de pagamento validada com sucesso',
      isTest: accessToken.startsWith('TEST-')
    }, { status: 200 });
  } catch (error) {
    console.error('Erro ao salvar configuração de pagamento:', error);
    return NextResponse.json({ error: 'Falha ao salvar configurações' }, { status: 500 });
  }
}
