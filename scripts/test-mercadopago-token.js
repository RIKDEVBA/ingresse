/**
 * Ferramenta para testar a configuração do Mercado Pago
 * 
 * Este script valida se o token do Mercado Pago está configurado corretamente
 * e testa se ele é válido fazendo uma chamada para a API do Mercado Pago.
 */

const fs = require('fs');
const path = require('path');

// Carregar as variáveis de ambiente do arquivo .env.local
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  
  try {
    if (fs.existsSync(envPath)) {
      console.log('Carregando variáveis de ambiente de:', envPath);
      
      const envContent = fs.readFileSync(envPath, 'utf8');
      const envVars = envContent.split('\n');
      
      envVars.forEach(line => {
        // Ignorar linhas de comentário e vazias
        if (line.trim() && !line.startsWith('#')) {
          const match = line.match(/^\s*([\w.-]+)\s*=\s*"?([^"]*)"?\s*$/);
          if (match) {
            const key = match[1];
            const value = match[2];
            process.env[key] = value;
            console.log(`Carregado: ${key}=${value.substring(0, 4)}...${value.substring(value.length - 4)}`);
          }
        }
      });
      
      return true;
    } else {
      console.error('Arquivo .env.local não encontrado em:', envPath);
      return false;
    }
  } catch (error) {
    console.error('Erro ao carregar variáveis de ambiente:', error);
    return false;
  }
}

// Carregar variáveis de ambiente antes de continuar
loadEnv();

async function validateMercadoPagoToken() {
  // Verificar se o token está configurado
  const accessToken = process.env.MP_ACCESS_TOKEN;
  
  if (!accessToken) {
    console.error("\x1b[31m%s\x1b[0m", "❌ ERRO: MP_ACCESS_TOKEN não está configurado no arquivo .env.local");
    console.log("\x1b[33m%s\x1b[0m", "Você precisa criar um arquivo .env.local na raiz do projeto com o seguinte conteúdo:");
    console.log(`
NEXT_PUBLIC_HOST_URL=http://localhost:3000
NEXT_PUBLIC_MP_PUBLIC_KEY="SUA_CHAVE_PÚBLICA"
MP_ACCESS_TOKEN="SEU_ACCESS_TOKEN"
`);
    console.log("\x1b[33m%s\x1b[0m", "Você pode obter essas chaves em https://www.mercadopago.com.br/developers/panel/app");
    return;
  }
  
  console.log("\x1b[36m%s\x1b[0m", "🔍 Validando token do Mercado Pago...");
  console.log(`Token configurado: ${accessToken.substring(0, 10)}...${accessToken.substring(accessToken.length - 4)}`);
  console.log(`Tipo: ${accessToken.startsWith('TEST-') ? 'Teste' : 'Produção'}`);
  
  try {
    // Fazer uma chamada para a API do Mercado Pago para validar o token
    const https = require('https');
    
    // Criando uma promessa para envolver a chamada HTTP
    const result = await new Promise((resolve, reject) => {
      const options = {
        hostname: 'api.mercadopago.com',
        port: 443,
        path: '/users/me',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      };
      
      const req = https.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            data: res.statusCode === 200 ? JSON.parse(data) : data
          });
        });
      });
      
      req.on('error', (error) => {
        reject(error);
      });
      
      req.end();
    });
    
    // @ts-ignore
    if (result.statusCode === 200) {
      console.log("\x1b[32m%s\x1b[0m", "✅ Token válido! A conexão com o Mercado Pago foi estabelecida com sucesso.");
      // @ts-ignore
      console.log(`ID do usuário: ${result.data.id}`);
      // @ts-ignore
      console.log(`Nome: ${result.data.first_name} ${result.data.last_name}`);
      // @ts-ignore
      console.log(`Email: ${result.data.email}`);
      
      return true;
    } else {
      console.error("\x1b[31m%s\x1b[0m", "❌ Token inválido ou expirado!");
      // @ts-ignore
      console.error(`Código de status: ${result.statusCode}`);
      // @ts-ignore
      console.error(`Resposta: ${typeof result.data === 'string' ? result.data : JSON.stringify(result.data)}`);
      
      console.log("\x1b[33m%s\x1b[0m", "\nPossíveis soluções:");
      console.log("1. Verifique se o token foi copiado corretamente e não contém espaços extras");
      console.log("2. Gere um novo token no painel do Mercado Pago");
      console.log("3. Se estiver usando um token de teste, verifique se ele ainda é válido");
      
      return false;
    }
  } catch (error) {
    console.error("\x1b[31m%s\x1b[0m", "❌ Erro ao validar token:");
    console.error(error);
    return false;
  }
}

// Executar a validação
validateMercadoPagoToken().then(isValid => {
  if (!isValid) {
    process.exit(1);
  }
});
