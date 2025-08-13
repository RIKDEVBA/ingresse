import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  // Verificar se a chave de webhook está configurada
  const webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  
  if (!webhookSecret) {
    return NextResponse.json({
      status: 'error',
      message: 'MERCADO_PAGO_WEBHOOK_SECRET não está configurada no ambiente'
    }, { status: 500 });
  }
  
  // Dados de teste
  const testData = {
    event: 'test',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    webhookSecret: webhookSecret ? 'Configurado (primeiros 4 caracteres: ' + webhookSecret.substring(0, 4) + '...)' : 'Não configurado'
  };
  
  // Criar uma assinatura de teste
  const signature = crypto
    .createHmac('sha256', webhookSecret)
    .update(JSON.stringify(testData))
    .digest('hex');
  
  return NextResponse.json({
    status: 'success',
    message: 'Configuração do webhook parece estar correta',
    signature: signature,
    test: testData
  }, { status: 200 });
}

// Endpoint para testar manualmente o webhook
export async function POST(request: NextRequest) {
  try {
    // Verificar se a chave de webhook está configurada
    const webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      return NextResponse.json({
        status: 'error',
        message: 'MERCADO_PAGO_WEBHOOK_SECRET não está configurada no ambiente'
      }, { status: 500 });
    }
    
    // Obter o payload
    const payload = await request.json();
    
    // Obter a assinatura do cabeçalho
    const signature = request.headers.get('x-signature');
    
    // Verificar se a assinatura foi fornecida
    if (!signature) {
      return NextResponse.json({
        status: 'error',
        message: 'Cabeçalho x-signature não fornecido'
      }, { status: 400 });
    }
    
    // Calcular a assinatura esperada
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    // Verificar se a assinatura é válida
    const isValid = expectedSignature === signature;
    
    return NextResponse.json({
      status: isValid ? 'success' : 'error',
      message: isValid ? 'Assinatura válida' : 'Assinatura inválida',
      received: {
        payload: payload,
        signature: signature
      },
      expected: {
        signature: expectedSignature
      },
      isValid: isValid
    }, { status: isValid ? 200 : 401 });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      message: 'Erro ao processar requisição',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
