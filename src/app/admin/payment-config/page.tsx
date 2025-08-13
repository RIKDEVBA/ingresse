'use client';

import { useState, FormEvent } from 'react';

export default function PaymentConfigPage() {
  const [publicKey, setPublicKey] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      // Aqui você pode fazer uma chamada para seu backend para verificar se as credenciais são válidas
      // Este é um exemplo simplificado que apenas mostra como você poderia implementar
      
      // Gerar o conteúdo do arquivo .env.local
      const envContent = `# .env.local - Gerado em ${new Date().toLocaleString()}

# Chave pública usada no frontend
NEXT_PUBLIC_MP_PUBLIC_KEY="${publicKey}"

# Chave secreta usada SOMENTE no backend. Nunca exponha publicamente.
MP_ACCESS_TOKEN="${accessToken}"

# URL base do seu site para construir os links de retorno
NEXT_PUBLIC_HOST_URL="http://localhost:3000"
`;
      
      // Mostrar o conteúdo que deve ser colocado no arquivo .env.local
      setMessage({
        type: 'success',
        text: 'Copie o conteúdo abaixo e salve no arquivo .env.local na raiz do projeto. Depois reinicie o servidor Next.js para que as alterações sejam aplicadas.'
      });
      
      // Em um ambiente de produção real, você salvaria isso de forma segura no servidor
      console.log(envContent);
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Erro ao processar as credenciais: ${error instanceof Error ? error.message : String(error)}`
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Configuração do Mercado Pago</h1>
      
      <div className="bg-yellow-50 p-4 border-l-4 border-yellow-400 mb-6">
        <p className="text-yellow-800">
          ⚠️ <strong>Importante:</strong> Nunca compartilhe seu Access Token! Ele deve ser armazenado apenas no servidor.
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <label htmlFor="publicKey" className="block text-gray-700 text-sm font-bold mb-2">
            Chave Pública (Public Key)
          </label>
          <input
            type="text"
            id="publicKey"
            value={publicKey}
            onChange={(e) => setPublicKey(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="TEST-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            Encontrada em Mercado Pago Developers &gt; Sua aplicação &gt; Credenciais
          </p>
        </div>
        
        <div className="mb-6">
          <label htmlFor="accessToken" className="block text-gray-700 text-sm font-bold mb-2">
            Access Token
          </label>
          <input
            type="text"
            id="accessToken"
            value={accessToken}
            onChange={(e) => setAccessToken(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="TEST-xxxxxxxxxxxxxxxxxxxxxxxxxxxx-xxxxxx-xxxxxx"
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            Encontrado em Mercado Pago Developers &gt; Sua aplicação &gt; Credenciais &gt; Access Token
          </p>
        </div>
        
        <div className="flex items-center justify-between">
          <button
            type="submit"
            className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processando...' : 'Salvar Configurações'}
          </button>
          
          <a
            href="https://www.mercadopago.com.br/developers/panel/app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800"
          >
            Acessar Painel do Mercado Pago
          </a>
        </div>
      </form>
      
      {message && (
        <div className={`mt-6 p-4 border-l-4 ${message.type === 'success' ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
          <p className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </p>
          
          {message.type === 'success' && (
            <pre className="mt-4 bg-gray-800 text-white p-4 rounded-md overflow-x-auto text-sm">
              {`# .env.local - Gerado em ${new Date().toLocaleString()}

# Chave pública usada no frontend
NEXT_PUBLIC_MP_PUBLIC_KEY="${publicKey}"

# Chave secreta usada SOMENTE no backend. Nunca exponha publicamente.
MP_ACCESS_TOKEN="${accessToken}"

# URL base do seu site para construir os links de retorno
NEXT_PUBLIC_HOST_URL="http://localhost:3000"
`}
            </pre>
          )}
        </div>
      )}
      
      <div className="mt-10">
        <h2 className="text-xl font-bold mb-4">Como obter suas credenciais do Mercado Pago</h2>
        
        <ol className="list-decimal pl-5 space-y-3">
          <li>Acesse o <a href="https://www.mercadopago.com.br/developers/panel/app" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Painel de Desenvolvedores do Mercado Pago</a></li>
          <li>Faça login na sua conta</li>
          <li>Crie uma nova aplicação ou selecione uma existente</li>
          <li>Vá para a seção "Credenciais"</li>
          <li>Escolha entre credenciais de "Teste" ou "Produção" (use Teste para desenvolvimento)</li>
          <li>Copie a "Chave Pública" e o "Access Token" e cole nos campos acima</li>
          <li>Após salvar, reinicie seu servidor Next.js para aplicar as alterações</li>
        </ol>
        
        <div className="mt-6 bg-blue-50 p-4 border-l-4 border-blue-400">
          <p className="text-blue-800">
            <strong>Dica:</strong> Para testar a integração, use o script <code className="bg-blue-100 px-1 rounded">node scripts/test-mercadopago-token.js</code> para verificar se suas credenciais estão funcionando corretamente.
          </p>
        </div>
      </div>
    </div>
  );
}
