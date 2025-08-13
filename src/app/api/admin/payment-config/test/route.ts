import { NextRequest, NextResponse } from 'next/server';

// Função para validar token do Mercado Pago e retornar informações do usuário
async function validateAndGetUserInfo(accessToken: string): Promise<{valid: boolean, userData?: any, error?: string}> {
  try {
    // Verifica se o token está vazio
    if (!accessToken) {
      return { valid: false, error: 'Token não configurado' };
    }
    
    // Faz uma chamada para a API do Mercado Pago para validar o token
    const response = await fetch('https://api.mercadopago.com/users/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    // Se a resposta for bem-sucedida (200 OK), o token é válido
    if (response.status === 200) {
      const userData = await response.json();
      return { valid: true, userData };
    } 
    
    // Se a resposta for 401 Unauthorized, o token é inválido
    if (response.status === 401) {
      return { valid: false, error: 'Token inválido ou expirado' };
    }
    
    // Outros códigos de erro
    try {
      const errorData = await response.json();
      return { 
        valid: false, 
        error: `Erro na API (${response.status}): ${errorData.message || JSON.stringify(errorData)}`
      };
    } catch (e) {
      return { valid: false, error: `Erro na API (${response.status})` };
    }
    
  } catch (error) {
    console.error('Erro ao validar token:', error);
    return { valid: false, error: error instanceof Error ? error.message : 'Erro desconhecido' };
  }
}

export async function GET(request: NextRequest) {
  // Obtem o token do ambiente
  const accessToken = process.env.MP_ACCESS_TOKEN;
  
  // Valida o token e obtém informações do usuário
  const result = await validateAndGetUserInfo(accessToken || '');
  
  if (result.valid) {
    return NextResponse.json({
      valid: true,
      userData: result.userData,
      message: 'Token válido'
    }, { status: 200 });
  } else {
    return NextResponse.json({
      valid: false,
      message: result.error || 'Token inválido'
    }, { status: 200 }); // Retornamos 200 mesmo para tokens inválidos para mostrar ao cliente a mensagem
  }
}
