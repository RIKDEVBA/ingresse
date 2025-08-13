/**
 * Script para verificar e instalar o SDK do Mercado Pago
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function checkMercadoPagoSDK() {
  console.log("Verificando instalação do SDK do Mercado Pago...");
  
  // Verificar se o pacote está no package.json
  const packageJsonPath = path.join(__dirname, '..', 'package.json');
  let packageJson;
  
  try {
    packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  } catch (error) {
    console.error("Erro ao ler package.json:", error);
    return false;
  }
  
  const dependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  };
  
  const hasMercadoPago = dependencies.mercadopago !== undefined;
  console.log(`SDK do Mercado Pago ${hasMercadoPago ? 'encontrado' : 'não encontrado'} no package.json`);
  
  // Verificar se o módulo está instalado
  let isInstalled = false;
  try {
    require.resolve('mercadopago');
    isInstalled = true;
    console.log("✅ SDK do Mercado Pago está corretamente instalado e pode ser importado");
  } catch (error) {
    console.log("❌ SDK do Mercado Pago não pode ser importado");
    isInstalled = false;
  }
  
  return { inPackageJson: hasMercadoPago, isInstalled };
}

function installMercadoPagoSDK() {
  console.log("\n🔄 Instalando SDK do Mercado Pago...");
  
  try {
    execSync('npm install mercadopago@1.5.16', { stdio: 'inherit' });
    console.log("✅ SDK do Mercado Pago instalado com sucesso!");
    return true;
  } catch (error) {
    console.error("❌ Erro ao instalar SDK do Mercado Pago:", error.message);
    return false;
  }
}

function testMercadoPagoImport() {
  console.log("\n🔄 Testando importação do SDK do Mercado Pago...");
  
  try {
    const mp = require('mercadopago');
    console.log("✅ SDK do Mercado Pago importado com sucesso!");
    
    // Verificar se as classes principais estão disponíveis
    if (mp.MercadoPagoConfig && mp.Preference) {
      console.log("✅ Classes necessárias do SDK estão disponíveis");
    } else {
      console.log("⚠️ Classes do SDK estão em um formato diferente do esperado");
      console.log("Disponível:", Object.keys(mp));
    }
    
    return true;
  } catch (error) {
    console.error("❌ Erro ao importar SDK do Mercado Pago:", error);
    return false;
  }
}

// Executar verificações
const { inPackageJson, isInstalled } = checkMercadoPagoSDK();

if (!inPackageJson || !isInstalled) {
  console.log("\n⚠️ SDK do Mercado Pago não está corretamente instalado. Tentando instalar...");
  
  if (installMercadoPagoSDK()) {
    testMercadoPagoImport();
  }
} else {
  testMercadoPagoImport();
}

// Fornecer instruções adicionais
console.log("\n📋 Instruções para uso do SDK do Mercado Pago:");
console.log("1. Certifique-se que suas credenciais estejam configuradas no .env.local");
console.log("2. Reinicie o servidor Next.js para aplicar as alterações: npm run dev");
console.log("3. Para testar a integração, acesse a página /checkout e tente realizar uma compra");
