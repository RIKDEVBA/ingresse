// scripts/test-mercadopago-integration.js
require('dotenv').config({ path: '.env.local' });

async function testMercadoPagoIntegration() {
  console.log('=== Teste de Integração com Mercado Pago ===\n');
  
  // Verificar token de acesso
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    console.error('❌ MP_ACCESS_TOKEN não encontrado no arquivo .env.local');
    process.exit(1);
  }
  
  const tokenPreview = accessToken.substring(0, 4) + '...' + accessToken.substring(accessToken.length - 4);
  console.log(`🔑 Usando token: ${tokenPreview}\n`);
  
  try {
    console.log('Importando SDK do Mercado Pago...');
    const mercadopago = require('mercadopago');
    
    // Configurar cliente
    console.log('Configurando cliente do Mercado Pago...');
    const client = new mercadopago.MercadoPagoConfig({ accessToken });
    
    // Criar objeto de preferência
    console.log('Criando objeto de preferência...');
    const preference = new mercadopago.Preference(client);
    
    // Criar uma preferência de teste simples
    console.log('Criando preferência de teste...');
    
    const preferenceData = {
      items: [
        {
          id: 'test-item',
          title: 'Produto de Teste',
          quantity: 1,
          unit_price: 10,
          currency_id: 'BRL'
        }
      ],
      payer: {
        name: 'Teste',
        surname: 'Integração',
        email: 'test@example.com'
      },
      back_urls: {
        success: 'http://localhost:3000/success',
        failure: 'http://localhost:3000/failure'
      },
      external_reference: `test-${Date.now()}`
    };
    
    console.log('\nEnviando solicitação ao Mercado Pago...');
    
    try {
      const result = await preference.create({ body: preferenceData });
      
      console.log('\n✅ Preferência criada com sucesso!');
      console.log(`\nID da preferência: ${result.id}`);
      
      if (result.init_point) {
        console.log(`\nURL de checkout (produção): ${result.init_point}`);
      }
      
      if (result.sandbox_init_point) {
        console.log(`\nURL de checkout (sandbox): ${result.sandbox_init_point}`);
      }
      
      console.log('\n✅ TESTE CONCLUÍDO COM SUCESSO');
      console.log('\nA integração básica com o Mercado Pago está funcionando corretamente.');
      console.log('Para um teste completo, tente realizar uma compra no seu site.');
      
    } catch (apiError) {
      console.error('\n❌ Erro ao criar preferência no Mercado Pago:');
      
      if (apiError.status) {
        console.error(`Status: ${apiError.status}`);
      }
      
      console.error('Detalhes do erro:');
      console.error(apiError);
      
      if (apiError.message && apiError.message.includes('Invalid access_token')) {
        console.log('\n⚠️ O erro sugere que o access_token é inválido. Verifique suas credenciais no Mercado Pago.');
      }
      
      if (apiError.message && apiError.message.includes('not authorized')) {
        console.log('\n⚠️ Você não tem autorização para usar essa credencial. Verifique se está usando o token correto para o ambiente (teste ou produção).');
      }
    }
  } catch (error) {
    console.error('\n❌ Erro ao configurar o SDK do Mercado Pago:');
    console.error(error);
  }
}

// Executar o teste
testMercadoPagoIntegration().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
