// src/app/api/checkout/create-preference/route.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// Importação e verificação do token feita diretamente na função POST
// para garantir que seja executada a cada requisição

export async function POST(request: NextRequest) {
  try {
    // Obter dados da solicitação
    const { items, payerData } = await request.json();

    // Validar dados
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'A lista de itens é inválida ou está vazia.' }, { status: 400 });
    }
    
    if (!payerData || !payerData.email || !payerData.cpf || !payerData.nomeCompleto) {
      return NextResponse.json({ error: 'Dados do comprador são obrigatórios.' }, { status: 400 });
    }

    // Configurar URLs de retorno
    const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
    const [firstName, ...lastNameParts] = payerData.nomeCompleto.trim().split(' ');
    const lastName = lastNameParts.length > 0 ? lastNameParts.join(' ') : firstName;

    // URLs de retorno para o Mercado Pago
    const successUrl = `${hostUrl}/checkout/success`;
    const failureUrl = `${hostUrl}/checkout/failure`;
    const pendingUrl = `${hostUrl}/checkout/pending`;
    
    // Verificar token de acesso
    const accessToken = process.env.MP_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: 'Token de acesso ao Mercado Pago não configurado.' }, { status: 500 });
    }
    
    // Importar e configurar Mercado Pago
    const mercadopago = require('mercadopago');
    const client = new mercadopago.MercadoPagoConfig({ accessToken });
    const preference = new mercadopago.Preference(client);

    // Preparar itens para o Mercado Pago
    const mpItems = items.map(item => ({
      id: String(item.id),
      title: String(item.title),
      description: String(item.description || item.title),
      quantity: Number(item.quantity),
      unit_price: Number(parseFloat(item.unit_price)),
      currency_id: "BRL"
    }));

    // Criar objeto de preferência conforme a documentação do Mercado Pago
    const preferenceData = {
      items: mpItems,
      payer: {
        name: firstName,
        surname: lastName || " ",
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
      notification_url: `${hostUrl}/api/webhooks/mercadopago`,
      statement_descriptor: "Ingresse Festival",
      external_reference: `order-${Date.now()}`
    };

    // Enviar solicitação para o Mercado Pago
    const result = await preference.create({ body: preferenceData });

    // Obter URL de redirecionamento
    let redirectUrl = result.init_point || result.sandbox_init_point;
    
    if (!redirectUrl) {
      return NextResponse.json({ 
        error: 'URL de redirecionamento não encontrada na resposta do Mercado Pago.'
      }, { status: 500 });
    }

    return NextResponse.json({ redirectUrl }, { status: 201 });
    
  } catch (error: any) {
    console.error('Erro na integração com o Mercado Pago:', error);
    
    return NextResponse.json({ 
      error: 'Falha na comunicação com o Mercado Pago.',
      details: error.message
    }, { status: 500 });
  }
}
