// src/app/api/checkout/create-preference-simple/route.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // 1. Obter dados da solicitação
    const { items, payerData } = await request.json();

    // 2. Validações básicas
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Itens inválidos ou vazios' }, { status: 400 });
    }

    // 3. Verificar token do Mercado Pago
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: 'Token do Mercado Pago não configurado' }, { status: 500 });
    }

    // 4. Importar SDK (garantindo que seja carregado em runtime)
    const mercadopago = require('mercadopago');
    
    // 5. Configurar cliente do Mercado Pago de forma direta
    const client = new mercadopago.MercadoPagoConfig({ accessToken });
    const preference = new mercadopago.Preference(client);

    // 6. Preparar URLs
    const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
    console.log('Usando URL base:', hostUrl);
    
    const successUrl = `${hostUrl}/checkout/success`;
    const failureUrl = `${hostUrl}/checkout/failure`;
    const pendingUrl = `${hostUrl}/checkout/pending`;
    
    console.log('URLs de retorno:', {
      success: successUrl,
      failure: failureUrl,
      pending: pendingUrl
    });

    // 7. Preparar objeto de preferência
    const preferenceData = {
      items: items.map((item: any) => ({
        id: String(item.id),
        title: String(item.title),
        description: String(item.description || item.title),
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        currency_id: "BRL"
      })),
      payer: {
        name: payerData.nomeCompleto.split(' ')[0],
        surname: payerData.nomeCompleto.split(' ').slice(1).join(' ') || ' ',
        email: payerData.email,
        identification: {
          type: 'CPF',
          number: payerData.cpf.replace(/\D/g, '')
        }
      },
      back_urls: {
        success: successUrl,
        failure: failureUrl,
        pending: pendingUrl
      },
      auto_return: 'approved',
      notification_url: `${hostUrl}/api/webhooks/mercadopago`,
      statement_descriptor: "Ingresse Festival",
      external_reference: `order-${Date.now()}`
    };

    // 8. Criar preferência
    const result = await preference.create({ body: preferenceData });
    
    // 9. Verificar resposta e enviar apenas a URL de produção
    const redirectUrl = result.init_point;
    
    if (!redirectUrl) {
      throw new Error('URL de redirecionamento não encontrada na resposta');
    }

    // 10. Retornar URL de redirecionamento
    return NextResponse.json({
      success: true,
      redirectUrl,
      preferenceId: result.id,
      // Incluir mais detalhes para debug
      debug: {
        environment: process.env.NODE_ENV,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error: any) {
    console.error('Erro ao criar preferência:', error);
    
    // Retornar erro detalhado para debug
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}
