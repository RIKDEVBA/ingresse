# Ferramentas de Diagnóstico e Solução de Problemas

Este documento descreve as ferramentas de diagnóstico e solução de problemas disponíveis neste projeto.

## Páginas de Diagnóstico do Carrinho

### 1. /diagnostico-carrinho
Uma ferramenta de diagnóstico completo do carrinho que:
- Verifica o estado do localStorage
- Analisa os dados do carrinho
- Verifica os dados do cliente
- Apresenta um resumo do diagnóstico
- Oferece opções para reparar o carrinho ou limpar os dados

### 2. /corrigir-carrinho
Uma página simples para corrigir problemas comuns:
- Verifica o estado do localStorage e cookies
- Oferece botões para reparar o carrinho
- Limpa todos os dados armazenados se necessário
- Fornece links para outras ferramentas de diagnóstico

### 3. /debug-carrinho
Ferramentas avançadas de debug para desenvolvedores:
- Mostra o estado atual do contexto do carrinho
- Exibe o conteúdo do localStorage
- Permite editar diretamente o JSON do localStorage
- Oferece ferramentas para adicionar itens de teste ou limpar o carrinho

### 4. /test-carrinho
Página para testar as funcionalidades do carrinho:
- Executa testes automatizados para verificar o funcionamento
- Testa a leitura e escrita no localStorage
- Verifica a adição de itens ao carrinho
- Mostra resultados detalhados dos testes

### 5. /debug-middleware
Ferramenta para diagnosticar problemas com o middleware:
- Mostra o código atual do middleware
- Permite testar URLs para ver como seriam tratadas pelo middleware
- Simula a adição de rotas protegidas ou excluídas
- Fornece informações detalhadas sobre o funcionamento do middleware

## Páginas HTML Estáticas

### 1. /limpar-cache-avancado.html
Página HTML estática para limpar o cache do navegador:
- Funciona mesmo quando há problemas com o framework Next.js
- Verifica o estado do localStorage e cookies
- Oferece opções para reparar o carrinho ou limpar todos os dados
- Não depende de nenhum componente React ou framework

### 2. /solucao-login-admin.html
Página HTML estática para resolver problemas de login do administrador:
- Verifica credenciais de administrador
- Gera hash de senha para criar novo administrador
- Fornece instruções para resolver problemas comuns de login
- Não depende de nenhum componente React ou framework

## Scripts Utilitários

### 1. scripts/test-db-connection.js
Script para testar a conexão com o banco de dados:
- Verifica se o banco de dados está acessível
- Testa uma consulta simples para verificar se o banco está respondendo
- Verifica as tabelas existentes e conta registros
- Fornece informações detalhadas em caso de erro

### 2. scripts/create-admin-fixed.js
Script para criar um novo usuário administrador:
- Cria um usuário administrador com credenciais padrão
- Útil quando há problemas de acesso ao painel administrativo

## Como Utilizar

### Para Usuários Finais

1. **Problemas com o carrinho:**
   - Acesse `/corrigir-carrinho` para soluções rápidas
   - Use `/diagnostico-carrinho` para uma análise mais detalhada
   - Em último caso, acesse `/limpar-cache-avancado.html` para limpar todo o cache

2. **Problemas de login do administrador:**
   - Acesse `/solucao-login-admin.html` para verificar credenciais ou gerar nova senha

### Para Desenvolvedores

1. **Depuração do carrinho:**
   - Use `/debug-carrinho` para visualizar e editar o estado do carrinho
   - Execute testes em `/test-carrinho` para verificar o funcionamento
   - Verifique o middleware em `/debug-middleware` para problemas de redirecionamento

2. **Problemas de banco de dados:**
   - Execute `npx tsx scripts/test-db-connection.js` para verificar a conexão
   - Use `node scripts/create-admin-fixed.js` para criar um novo administrador

### Para Problemas Específicos

#### 1. Página de verificação de carrinho fica carregando indefinidamente
Soluções possíveis:
- Acesse `/corrigir-carrinho` e clique em "Reparar Carrinho de Compras"
- Use `/limpar-cache-avancado.html` para limpar todo o cache
- Verifique o middleware em `/debug-middleware` para problemas de redirecionamento

#### 2. Problemas de login do administrador
Soluções possíveis:
- Acesse `/solucao-login-admin.html` para verificar credenciais
- Execute `node scripts/create-admin-fixed.js` para criar um novo administrador

#### 3. Problemas de conexão com o banco de dados
Soluções possíveis:
- Execute `npx tsx scripts/test-db-connection.js` para verificar a conexão
- Verifique se o arquivo .env está configurado corretamente
- Certifique-se que o banco de dados está em execução
