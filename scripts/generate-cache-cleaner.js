#!/usr/bin/env node

/**
 * Script para limpar armazenamento (localStorage) no navegador
 * 
 * Este script gera um arquivo HTML que, quando aberto no navegador,
 * limpa o localStorage e redefine o estado do carrinho.
 */

const fs = require('fs');
const path = require('path');

// Conteúdo do arquivo HTML
const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Limpeza de Cache - Pirata Festival</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #121212;
            color: #e0e0e0;
            margin: 0;
            padding: 20px;
            line-height: 1.6;
        }
        .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #1e1e1e;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            border: 1px solid #333;
        }
        h1 {
            color: #f0b232;
            text-align: center;
            margin-bottom: 30px;
        }
        .status {
            margin: 20px 0;
            padding: 15px;
            border-radius: 5px;
            text-align: center;
            font-weight: bold;
        }
        .success {
            background-color: rgba(76, 175, 80, 0.2);
            border: 1px solid #4caf50;
            color: #4caf50;
        }
        .error {
            background-color: rgba(244, 67, 54, 0.2);
            border: 1px solid #f44336;
            color: #f44336;
        }
        .button {
            display: block;
            width: 100%;
            padding: 12px;
            background-color: #f0b232;
            color: #000;
            text-align: center;
            border-radius: 5px;
            border: none;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
            margin: 15px 0;
        }
        .button:hover {
            background-color: #d9a12c;
        }
        .button.red {
            background-color: #e74c3c;
            color: white;
        }
        .button.red:hover {
            background-color: #c0392b;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            color: #888;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Limpeza de Cache</h1>
        
        <div id="status-message" class="status" style="display: none;"></div>
        
        <p>Esta ferramenta ajuda a resolver problemas de navegação no site do Pirata Festival limpando os dados armazenados no seu navegador.</p>
        
        <button class="button" onclick="repairCart()">Reparar Carrinho de Compras</button>
        <button class="button red" onclick="clearAll()">Limpar Todo o Cache</button>
        
        <div class="footer">
            <p>Após a limpeza, você será redirecionado para a página inicial.</p>
            <p>Se o problema persistir, tente usar outro navegador ou entre em contato com o suporte.</p>
        </div>
    </div>

    <script>
        // Função para exibir mensagens de status
        function showStatus(message, type) {
            const statusElement = document.getElementById('status-message');
            statusElement.textContent = message;
            statusElement.className = 'status ' + type;
            statusElement.style.display = 'block';
        }
        
        // Função para reparar o carrinho
        function repairCart() {
            try {
                // Remover dados específicos do carrinho
                localStorage.removeItem('pirataFestivalCart');
                localStorage.removeItem('pirataFestivalCustomer');
                
                showStatus('Carrinho reparado com sucesso! Redirecionando...', 'success');
                
                // Redirecionar após um breve atraso
                setTimeout(function() {
                    window.location.href = '/';
                }, 2000);
            } catch (error) {
                showStatus('Erro ao reparar o carrinho: ' + error.message, 'error');
            }
        }
        
        // Função para limpar todo o cache
        function clearAll() {
            try {
                // Limpar localStorage
                localStorage.clear();
                
                // Limpar sessionStorage
                sessionStorage.clear();
                
                // Tentar limpar cookies
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i];
                    const eqPos = cookie.indexOf('=');
                    const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
                    document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
                }
                
                showStatus('Cache limpo com sucesso! Redirecionando...', 'success');
                
                // Redirecionar após um breve atraso
                setTimeout(function() {
                    window.location.href = '/';
                }, 2000);
            } catch (error) {
                showStatus('Erro ao limpar o cache: ' + error.message, 'error');
            }
        }
    </script>
</body>
</html>`;

// Caminho para salvar o arquivo
const outputPath = path.join(process.cwd(), 'public', 'limpar-cache.html');

// Salvar o arquivo
fs.writeFileSync(outputPath, htmlContent);

console.log(`Arquivo de limpeza de cache gerado com sucesso em: ${outputPath}`);
console.log('Acesse http://localhost:3000/limpar-cache.html para usar esta ferramenta.');
