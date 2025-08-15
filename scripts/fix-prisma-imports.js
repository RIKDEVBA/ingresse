/**
 * Script para corrigir as importações do Prisma em todos os arquivos da API
 * 
 * Este script atualiza todas as rotas da API que estão criando novas instâncias
 * do PrismaClient para usar a instância centralizada em src/lib/prisma.ts
 */

const fs = require('fs');
const path = require('path');

// Função para calcular o caminho relativo para o arquivo prisma.ts
function getRelativePath(filePath) {
  // Converte o caminho do arquivo para caminho relativo à raiz src/
  const srcPath = path.join(__dirname, '..', 'src');
  const relativePath = path.relative(path.dirname(filePath), srcPath);
  
  // Cria o caminho para lib/prisma
  return path.join(relativePath, 'lib', 'prisma').replace(/\\/g, '/');
}

// Função para atualizar um arquivo
function updateFile(filePath) {
  try {
    // Lê o conteúdo do arquivo
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Verifica se o arquivo contém uma instância do PrismaClient
    if (!content.includes('new PrismaClient')) {
      console.log(`Arquivo ${filePath} não contém instância do PrismaClient, pulando...`);
      return false;
    }
    
    // Calcula o caminho relativo para o arquivo prisma.ts
    const relativePath = getRelativePath(filePath);
    
    // Substitui as importações e a instanciação do PrismaClient
    let newContent = content;
    
    // Padrão 1: importação simples + instanciação
    newContent = newContent.replace(
      /import\s*{\s*PrismaClient\s*}\s*from\s*['"]@prisma\/client['"];\s*\n\s*const\s+prisma\s*=\s*new\s+PrismaClient\(\s*\);/g,
      `import { prisma } from '${relativePath}';`
    );
    
    // Padrão 2: importação simples + instanciação com opções
    newContent = newContent.replace(
      /import\s*{\s*PrismaClient\s*}\s*from\s*['"]@prisma\/client['"];\s*\n\s*const\s+prisma\s*=\s*new\s+PrismaClient\(\s*{[^}]*}\s*\);/g,
      `import { prisma } from '${relativePath}';`
    );
    
    // Padrão 3: importação com outros imports + instanciação
    newContent = newContent.replace(
      /import\s*{\s*PrismaClient\s*}\s*from\s*['"]@prisma\/client['"];\s*\n/g,
      ``
    );
    
    newContent = newContent.replace(
      /const\s+prisma\s*=\s*new\s+PrismaClient\(\s*\);\s*\n/g,
      ``
    );
    
    newContent = newContent.replace(
      /const\s+prisma\s*=\s*new\s+PrismaClient\(\s*{[^}]*}\s*\);\s*\n/g,
      ``
    );
    
    // Adiciona a importação se não existir
    if (!newContent.includes(`import { prisma } from`)) {
      // Encontra a última linha de importação
      const importLines = newContent.match(/import [^;]*;/g) || [];
      if (importLines.length > 0) {
        const lastImport = importLines[importLines.length - 1];
        const lastImportIndex = newContent.indexOf(lastImport) + lastImport.length;
        
        // Insere a importação do prisma após a última importação
        newContent = 
          newContent.substring(0, lastImportIndex) + 
          `\nimport { prisma } from '${relativePath}';` + 
          newContent.substring(lastImportIndex);
      } else {
        // Se não houver importações, adiciona no início do arquivo
        newContent = `import { prisma } from '${relativePath}';\n` + newContent;
      }
    }
    
    // Salva o arquivo atualizado se houve mudanças
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ Arquivo ${filePath} atualizado com sucesso!`);
      return true;
    } else {
      console.log(`⚠️ Não foi possível atualizar ${filePath} automaticamente.`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Erro ao processar o arquivo ${filePath}:`, error);
    return false;
  }
}

// Função para percorrer diretórios recursivamente
function processDirectory(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  let updatedFiles = 0;
  
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    
    if (entry.isDirectory()) {
      // Ignora node_modules, .next e .git
      if (!['node_modules', '.next', '.git'].includes(entry.name)) {
        updatedFiles += processDirectory(fullPath);
      }
    } else if (entry.isFile() && fullPath.endsWith('.ts') && 
              fullPath.includes('/api/') && !fullPath.includes('lib/prisma.ts')) {
      // Atualiza apenas arquivos TS da API
      if (updateFile(fullPath)) {
        updatedFiles++;
      }
    }
  }
  
  return updatedFiles;
}

// Diretório da API
const apiDirectory = path.join(__dirname, '..', 'src', 'app', 'api');

console.log(`🔍 Procurando arquivos que precisam ser atualizados...`);
const updatedFiles = processDirectory(apiDirectory);
console.log(`\n🎉 Processo concluído! ${updatedFiles} arquivos foram atualizados.`);
