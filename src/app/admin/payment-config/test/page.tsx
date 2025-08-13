'use client';

import { useEffect, useState } from 'react';

export default function TestMercadoPage() {
  const [tokenStatus, setTokenStatus] = useState<'loading' | 'valid' | 'invalid' | 'error'>('loading');
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    async function checkToken() {
      try {
        const response = await fetch('https://api.mercadopago.com/users/me', {
          method: 'GET',
          headers: {
            // Não incluímos o token aqui pois seria exposto no frontend
            // Este teste deve ser realizado apenas no servidor
          }
        });

        // Este teste não irá funcionar diretamente no frontend
        // Estamos apenas simulando para mostrar como verificar
        setTokenStatus('invalid');
        setErrorDetails('Teste de token não pode ser realizado no frontend. Utilize o script no servidor.');
      } catch (error) {
        setTokenStatus('error');
        setErrorDetails('Erro ao verificar token: ' + (error instanceof Error ? error.message : String(error)));
      }
    }

    async function checkTokenViaAPI() {
      try {
        // Fazendo uma chamada para o nosso próprio API endpoint que testa o token
        const response = await fetch('/api/admin/payment-config/test', {
          method: 'GET',
        });

        const data = await response.json();

        if (response.ok && data.valid) {
          setTokenStatus('valid');
          setUserData(data.userData);
        } else {
          setTokenStatus('invalid');
          setErrorDetails(data.message || 'Token inválido');
        }
      } catch (error) {
        setTokenStatus('error');
        setErrorDetails('Erro ao verificar token via API: ' + (error instanceof Error ? error.message : String(error)));
      }
    }

    checkTokenViaAPI();
  }, []);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Teste de Integração com Mercado Pago</h1>
      
      <div className="bg-gray-100 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Status do Token</h2>
        
        {tokenStatus === 'loading' && (
          <div className="flex items-center space-x-2 text-blue-600">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Verificando status do token...</span>
          </div>
        )}
        
        {tokenStatus === 'valid' && (
          <div className="text-green-600">
            <p className="font-semibold">✅ Token válido!</p>
            {userData && (
              <div className="mt-4 p-4 bg-white rounded-md">
                <p><strong>ID do usuário:</strong> {userData.id}</p>
                <p><strong>Nome:</strong> {userData.first_name} {userData.last_name}</p>
                <p><strong>Email:</strong> {userData.email}</p>
              </div>
            )}
          </div>
        )}
        
        {tokenStatus === 'invalid' && (
          <div className="text-red-600">
            <p className="font-semibold">❌ Token inválido!</p>
            {errorDetails && <p className="mt-2 text-sm">{errorDetails}</p>}
          </div>
        )}
        
        {tokenStatus === 'error' && (
          <div className="text-red-600">
            <p className="font-semibold">⚠️ Erro ao verificar token</p>
            {errorDetails && <p className="mt-2 text-sm">{errorDetails}</p>}
          </div>
        )}
      </div>
      
      <div className="mt-8 bg-gray-100 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Como resolver problemas com o token?</h2>
        
        <ol className="list-decimal pl-5 space-y-2">
          <li>Verifique se o token foi copiado corretamente no arquivo <code className="bg-gray-200 px-2 py-1 rounded">.env.local</code></li>
          <li>Certifique-se que o formato do token é correto e não contém espaços extras</li>
          <li>Acesse o <a href="https://www.mercadopago.com.br/developers/panel/app" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Painel do Mercado Pago</a> e verifique se o token ainda é válido</li>
          <li>Para tokens de teste, eles podem expirar após um certo período - gere um novo se necessário</li>
          <li>Execute o script <code className="bg-gray-200 px-2 py-1 rounded">node scripts/test-mercadopago-token.js</code> para validar o token no servidor</li>
        </ol>
      </div>
      
      <div className="mt-8 bg-yellow-50 p-6 rounded-lg shadow-md border border-yellow-200">
        <h2 className="text-xl font-semibold mb-4 text-yellow-800">⚠️ Importante</h2>
        
        <p className="text-yellow-800">
          Para realizar testes completos com a API do Mercado Pago, você precisa executar o script <code className="bg-yellow-100 px-2 py-1 rounded">test-mercadopago-token.js</code> no servidor:
        </p>
        
        <div className="mt-4 bg-gray-800 text-white p-4 rounded-md overflow-x-auto">
          <code>node scripts/test-mercadopago-token.js</code>
        </div>
        
        <p className="mt-4 text-yellow-800">
          Este script verifica se o token configurado em <code className="bg-yellow-100 px-2 py-1 rounded">.env.local</code> é válido e pode se comunicar com a API do Mercado Pago.
        </p>
      </div>
    </div>
  );
}
