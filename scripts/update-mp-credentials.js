/**
 * Script para atualizar as credenciais do Mercado Pago no arquivo .env.local
 * 
 * Uso: node update-mp-credentials.js PUBLIC_KEY ACCESS_TOKEN
 * 
 * Exemplo: node update-mp-credentials.js "TEST-12345678-1234-1234-1234-123456789012" "TEST-1234567890123456789012345678901234-123456-123456"
 */

const fs = require('fs');
const path = require('path');

// Obtém os argumentos da linha de comando
const args = process.argv.slice(2);

if (args.length !== 2) {
  console.error("\x1b[31m%s\x1b[0m", "❌ Erro: Número incorreto de argumentos");
  console.log("Uso: node update-mp-credentials.js PUBLIC_KEY ACCESS_TOKEN");
  console.log('Exemplo: node update-mp-credentials.js "TEST-12345678-1234-1234-1234-123456789012" "TEST-1234567890123456789012345678901234-123456-123456"');
  process.exit(1);
}

const [publicKey, accessToken] = args;

// Valida os argumentos
if (!publicKey.match(/^(TEST-)?[a-zA-Z0-9-]+$/)) {
  console.error("\x1b[31m%s\x1b[0m", "❌ Erro: Formato inválido da Public Key");
  process.exit(1);
}

if (!accessToken.match(/^(TEST-)?[a-zA-Z0-9-]+$/)) {
  console.error("\x1b[31m%s\x1b[0m", "❌ Erro: Formato inválido do Access Token");
  process.exit(1);
}

// Gera o conteúdo do arquivo .env.local
const envContent = `# .env.local - Atualizado em ${new Date().toLocaleString()}

# Chave pública usada no frontend
NEXT_PUBLIC_MP_PUBLIC_KEY="${publicKey}"

# Chave secreta usada SOMENTE no backend. Nunca exponha publicamente.
MP_ACCESS_TOKEN="${accessToken}"

# URL base do seu site para construir os links de retorno
NEXT_PUBLIC_HOST_URL="http://localhost:3000"
`;

// Caminho para o arquivo .env.local
const envPath = path.join(__dirname, '..', '.env.local');

try {
  // Escreve o arquivo .env.local
  fs.writeFileSync(envPath, envContent, 'utf8');
  console.log("\x1b[32m%s\x1b[0m", "✅ Arquivo .env.local atualizado com sucesso!");
  
  console.log("\nConfigurações salvas:");
  console.log(`Public Key: ${publicKey.substring(0, 10)}...${publicKey.substring(publicKey.length - 4)}`);
  console.log(`Access Token: ${accessToken.substring(0, 10)}...${accessToken.substring(accessToken.length - 4)}`);
  
  console.log("\n\x1b[33m%s\x1b[0m", "⚠️ Importante: Reinicie seu servidor Next.js para aplicar as alterações!");
  console.log("Para validar as credenciais, execute: node scripts/test-mercadopago-token.js");
} catch (error) {
  console.error("\x1b[31m%s\x1b[0m", "❌ Erro ao atualizar o arquivo .env.local:");
  console.error(error);
  process.exit(1);
}
