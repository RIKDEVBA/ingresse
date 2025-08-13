/**
 * Script para testar o webhook do Mercado Pago
 * 
 * Este script envia uma requisição simulada para o endpoint de webhook do Mercado Pago
 * Isso ajuda a verificar se o webhook está configurado corretamente
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Carregar as variáveis de ambiente
function loadEnv() {
  try {
    const envPath = path.join(__dirname, '..', '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const envLines = envContent.trim().split('\n');
    
    envLines.forEach(line => {
      if (!line.startsWith('#') && line.includes('=')) {
        const [key, value] = line.split('=');
        process.env[key.trim()] = value.trim().replace(/^"(.*)"$/, '$1');
      }
    });
    
    return true;
  } catch (error) {
    console.error('Erro ao carregar variáveis de ambiente:', error);
    return false;
  }
}

// Gerar uma assinatura para o payload
function generateSignature(payload, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
}

// Enviar a requisição para o webhook
async function testWebhook() {
  // Carregar as variáveis de ambiente
  loadEnv();
  
  // Verificar se a chave de webhook está configurada
  const webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('❌ MERCADO_PAGO_WEBHOOK_SECRET não está configurada no .env.local');
    process.exit(1);
  }
  
  // Obter a URL base do ambiente
  const baseUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
  const webhookUrl = `${baseUrl}/api/webhooks/mercadopago`;
  
  // Criar um payload de teste simulando uma notificação de pagamento
  const testPayload = {
    action: 'payment.updated',
    api_version: 'v1',
    data: {
      id: '12345678901'
    },
    date_created: new Date().toISOString(),
    id: 12345678901,
    live_mode: false,
    type: 'payment',
    user_id: '123456789'
  };
  
  // Gerar assinatura
  const signature = generateSignature(testPayload, webhookSecret);
  
  // Configurar a requisição
  const isHttps = baseUrl.startsWith('https');
  const client = isHttps ? https : http;
  
  // Converter payload para string
  const payloadString = JSON.stringify(testPayload);
  
  // Configurações da requisição
  const options = {
    hostname: new URL(webhookUrl).hostname,
    port: new URL(webhookUrl).port || (isHttps ? 443 : 80),
    path: new URL(webhookUrl).pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payloadString),
      'x-signature': signature
    }
  };
  
  console.log(`🔔 Enviando requisição para ${webhookUrl}`);
  console.log(`🔑 Assinatura: ${signature}`);
  
  // Enviar a requisição
  return new Promise((resolve, reject) => {
    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log(`✅ Resposta recebida: ${res.statusCode}`);
        
        try {
          const responseData = data ? JSON.parse(data) : {};
          console.log('📋 Resposta:', responseData);
          resolve({
            statusCode: res.statusCode,
            data: responseData
          });
        } catch (error) {
          console.log('📋 Resposta (texto):', data);
          resolve({
            statusCode: res.statusCode,
            data: data
          });
        }
      });
    });
    
    req.on('error', (error) => {
      console.error('❌ Erro ao enviar requisição:', error);
      reject(error);
    });
    
    // Enviar o payload
    req.write(payloadString);
    req.end();
  });
}

// Executar o teste
console.log('🧪 Testando webhook do Mercado Pago...');
testWebhook()
  .then(() => {
    console.log('🎉 Teste concluído!');
  })
  .catch((error) => {
    console.error('❌ Erro no teste:', error);
    process.exit(1);
  });
