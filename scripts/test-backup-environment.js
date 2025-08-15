#!/usr/bin/env node

// Script de teste para verificar o ambiente de backup
console.log('🧪 Testando ambiente de backup...\n');

// Verificar Node.js
console.log('✅ Node.js:', process.version);

// Verificar variáveis de ambiente essenciais
const requiredEnvs = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL'
];

const missingEnvs = requiredEnvs.filter(env => !process.env[env]);
if (missingEnvs.length > 0) {
  console.log('❌ Variáveis de ambiente faltando:', missingEnvs.join(', '));
} else {
  console.log('✅ Variáveis de ambiente obrigatórias encontradas');
}

// Verificar se PostgreSQL está acessível
const { execSync } = require('child_process');

try {
  const pgVersion = execSync('pg_dump --version', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  console.log('✅ PostgreSQL client:', pgVersion.trim());
} catch (error) {
  console.log('❌ pg_dump não encontrado. Instale o PostgreSQL client.');
}

// Verificar Python/pip para b2 CLI
try {
  const pythonVersion = execSync('python --version', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  console.log('✅ Python:', pythonVersion.trim());
} catch (error) {
  try {
    const python3Version = execSync('python3 --version', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    console.log('✅ Python3:', python3Version.trim());
  } catch (error2) {
    console.log('⚠️  Python não encontrado (necessário para instalar b2 CLI)');
  }
}

// Verificar se b2 CLI está instalado
try {
  const b2Version = execSync('b2 version', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  console.log('✅ Backblaze B2 CLI:', b2Version.trim());
} catch (error) {
  console.log('⚠️  b2 CLI não encontrado. Instale com: pip install b2');
}

// Verificar PowerShell (Windows)
if (process.platform === 'win32') {
  try {
    const psVersion = execSync('powershell -Command "$PSVersionTable.PSVersion.ToString()"', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    console.log('✅ PowerShell:', psVersion.trim());
  } catch (error) {
    console.log('❌ PowerShell não encontrado');
  }
}

// Verificar se os scripts de backup existem
const fs = require('fs');
const path = require('path');

const scriptsDir = path.join(__dirname, '..', 'scripts', 'backup');
const bashScript = path.join(scriptsDir, 'backup-b2.sh');
const psScript = path.join(scriptsDir, 'backup-b2.ps1');

if (fs.existsSync(bashScript)) {
  console.log('✅ Script Bash encontrado:', bashScript);
} else {
  console.log('❌ Script Bash não encontrado:', bashScript);
}

if (fs.existsSync(psScript)) {
  console.log('✅ Script PowerShell encontrado:', psScript);
} else {
  console.log('❌ Script PowerShell não encontrado:', psScript);
}

console.log('\n🏁 Teste concluído');
