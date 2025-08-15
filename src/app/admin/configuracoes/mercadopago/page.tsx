'use client';

import { useState, useEffect } from 'react';
import { CreditCardIcon, KeyIcon, GlobeAltIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function MercadoPagoSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [settings, setSettings] = useState({
    mpPublicKey: '',
    mpAccessToken: '',
    mpWebhookSecret: '',
    hostUrl: ''
  });

  // Buscar configurações atuais
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/admin/settings/payment');
        
        if (!response.ok) {
          throw new Error('Falha ao carregar configurações');
        }
        
        const data = await response.json();
        setSettings({
          mpPublicKey: data.mpPublicKey || '',
          mpAccessToken: data.mpAccessToken || '',
          mpWebhookSecret: data.mpWebhookSecret || '',
          hostUrl: data.hostUrl || ''
        });
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
        setMessage({ type: 'error', text: 'Erro ao carregar configurações. Tente novamente.' });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Função para salvar as configurações
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setMessage(null);
      
      const response = await fetch('/api/admin/settings/payment', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
      
      if (!response.ok) {
        throw new Error('Falha ao salvar configurações');
      }
      
      setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setMessage({ type: 'error', text: 'Erro ao salvar configurações. Tente novamente.' });
    } finally {
      setSaving(false);
    }
  };

  // Função para lidar com mudanças nos campos
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  // Interface principal
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="border-b border-gray-200 pb-5">
        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Configurações do Mercado Pago
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Gerencie as chaves e configurações de integração do Mercado Pago
        </p>
      </div>

      {/* Formulário */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="p-6 space-y-6">
              {/* Mensagem de sucesso/erro */}
              {message && (
                <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                  {message.text}
                </div>
              )}

              <div className="space-y-6">
                {/* Chave Pública */}
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <KeyIcon className="h-5 w-5 mr-2 text-gray-500" />
                    Chave Pública (NEXT_PUBLIC_MP_PUBLIC_KEY)
                  </label>
                  <input
                    type="text"
                    name="mpPublicKey"
                    value={settings.mpPublicKey}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono"
                    placeholder="APP_USR-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Usada para inicializar o SDK do Mercado Pago no frontend.
                  </p>
                </div>

                {/* Token de Acesso */}
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <CreditCardIcon className="h-5 w-5 mr-2 text-gray-500" />
                    Token de Acesso (MP_ACCESS_TOKEN)
                  </label>
                  <input
                    type="text"
                    name="mpAccessToken"
                    value={settings.mpAccessToken}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono"
                    placeholder="APP_USR-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Usado para autenticar requisições do servidor ao Mercado Pago.
                  </p>
                </div>

                {/* Chave de Webhook */}
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <ShieldCheckIcon className="h-5 w-5 mr-2 text-gray-500" />
                    Chave de Webhook (MERCADO_PAGO_WEBHOOK_SECRET)
                  </label>
                  <input
                    type="text"
                    name="mpWebhookSecret"
                    value={settings.mpWebhookSecret}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono"
                    placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Usada para validar webhooks recebidos do Mercado Pago.
                  </p>
                </div>

                {/* URL do Host */}
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <GlobeAltIcon className="h-5 w-5 mr-2 text-gray-500" />
                    URL do Host (NEXT_PUBLIC_HOST_URL)
                  </label>
                  <input
                    type="text"
                    name="hostUrl"
                    value={settings.hostUrl}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono"
                    placeholder="https://exemplo.com"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    URL base do site, usada para construir links de retorno do Mercado Pago.
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 text-right">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'Salvar Configurações'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Dicas de segurança */}
      <div className="bg-yellow-50 p-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Informações de Segurança
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Nunca compartilhe as chaves de acesso do Mercado Pago.</li>
                <li>As chaves são armazenadas de forma segura no banco de dados.</li>
                <li>Após alterar as configurações, faça um teste de pagamento para confirmar que tudo está funcionando.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
