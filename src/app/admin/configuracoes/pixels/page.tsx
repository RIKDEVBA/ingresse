'use client';

import { useState, useEffect } from 'react';
import { Switch } from '@headlessui/react';
import { CodeBracketIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

export default function PixelsConfigPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  // Estados para controle de cada pixel
  const [metaPixelEnabled, setMetaPixelEnabled] = useState(false);
  const [googleAdsEnabled, setGoogleAdsEnabled] = useState(false);
  
  // Estados para os valores dos campos
  const [settings, setSettings] = useState({
    metaPixelId: '',
    googleAdsId: '',
    customHeadScripts: '',
    customBodyScripts: ''
  });

  // Buscar configurações atuais
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/admin/settings/pixels');
        
        if (!response.ok) {
          throw new Error('Falha ao carregar configurações');
        }
        
        const data = await response.json();
        
        // Atualizar os estados com os dados recebidos
        setSettings({
          metaPixelId: data.metaPixelId || '',
          googleAdsId: data.googleAdsId || '',
          customHeadScripts: data.customHeadScripts || '',
          customBodyScripts: data.customBodyScripts || ''
        });
        
        // Definir quais pixels estão habilitados
        setMetaPixelEnabled(!!data.metaPixelId);
        setGoogleAdsEnabled(!!data.googleAdsId);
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
      
      // Preparar os dados para salvar
      const dataToSave = {
        ...settings,
        // Se o pixel não estiver habilitado, enviar string vazia
        metaPixelId: metaPixelEnabled ? settings.metaPixelId : '',
        googleAdsId: googleAdsEnabled ? settings.googleAdsId : ''
      };
      
      // Enviar para a API
      const response = await fetch('/api/admin/settings/pixels', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSave),
      });
      
      if (!response.ok) {
        throw new Error('Falha ao salvar configurações');
      }
      
      setMessage({ type: 'success', text: 'Configurações de rastreamento salvas com sucesso!' });
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setMessage({ type: 'error', text: 'Erro ao salvar configurações. Tente novamente.' });
    } finally {
      setSaving(false);
    }
  };

  // Função para lidar com mudanças nos campos
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  // Interface principal
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="border-b border-gray-200 pb-5">
        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Configuração de Pixels & Rastreamento
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Configure os pixels de rastreamento e scripts para análise de conversão
        </p>
      </div>

      {/* Formulário */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Mensagem de sucesso/erro */}
          {message && (
            <div className={`p-4 rounded-md ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              {message.text}
            </div>
          )}

          {/* Meta Pixel */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Meta Pixel (Facebook & Instagram)</h3>
                <Switch
                  checked={metaPixelEnabled}
                  onChange={setMetaPixelEnabled}
                  className={`${
                    metaPixelEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  } relative inline-flex h-6 w-11 items-center rounded-full`}
                >
                  <span className="sr-only">Ativar Meta Pixel</span>
                  <span
                    className={`${
                      metaPixelEnabled ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white transition`}
                  />
                </Switch>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label htmlFor="metaPixelId" className="block text-sm font-medium text-gray-700 mb-1">
                  ID do Pixel da Meta
                </label>
                <input
                  type="text"
                  id="metaPixelId"
                  name="metaPixelId"
                  value={settings.metaPixelId}
                  onChange={handleChange}
                  disabled={!metaPixelEnabled}
                  className={`w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono ${!metaPixelEnabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  placeholder="Cole aqui seu ID do Pixel (ex: 1234567890123456)"
                />
                <p className="mt-1 text-sm text-gray-500 flex items-start">
                  <InformationCircleIcon className="h-5 w-5 mr-1 text-gray-400 flex-shrink-0" />
                  <span>Você pode encontrar seu ID no Gerenciador de Eventos da Meta.</span>
                </p>
              </div>
            </div>
          </div>

          {/* Google Ads */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Google Ads</h3>
                <Switch
                  checked={googleAdsEnabled}
                  onChange={setGoogleAdsEnabled}
                  className={`${
                    googleAdsEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  } relative inline-flex h-6 w-11 items-center rounded-full`}
                >
                  <span className="sr-only">Ativar Rastreamento do Google Ads</span>
                  <span
                    className={`${
                      googleAdsEnabled ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white transition`}
                  />
                </Switch>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label htmlFor="googleAdsId" className="block text-sm font-medium text-gray-700 mb-1">
                  ID de Conversão do Google Ads (AW)
                </label>
                <input
                  type="text"
                  id="googleAdsId"
                  name="googleAdsId"
                  value={settings.googleAdsId}
                  onChange={handleChange}
                  disabled={!googleAdsEnabled}
                  className={`w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono ${!googleAdsEnabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  placeholder="Cole aqui seu ID de conversão (ex: AW-123456789)"
                />
                <p className="mt-1 text-sm text-gray-500 flex items-start">
                  <InformationCircleIcon className="h-5 w-5 mr-1 text-gray-400 flex-shrink-0" />
                  <span>Encontre este ID na sua conta do Google Ads em Ferramentas &gt; Conversões.</span>
                </p>
              </div>
            </div>
          </div>

          {/* Scripts Customizados (Avançado) */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <div className="flex items-center">
                <CodeBracketIcon className="h-5 w-5 mr-2 text-gray-500" />
                <h3 className="text-lg font-medium text-gray-900">Scripts Customizados (Avançado)</h3>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label htmlFor="customHeadScripts" className="block text-sm font-medium text-gray-700 mb-1">
                  Scripts para o &lt;head&gt;
                </label>
                <textarea
                  id="customHeadScripts"
                  name="customHeadScripts"
                  value={settings.customHeadScripts}
                  onChange={handleChange}
                  rows={6}
                  className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono"
                  placeholder="<!-- Cole aqui os scripts que devem ser carregados no cabeçalho da página -->"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Scripts adicionados aqui serão carregados no cabeçalho de todas as páginas.
                </p>
              </div>

              <div>
                <label htmlFor="customBodyScripts" className="block text-sm font-medium text-gray-700 mb-1">
                  Scripts para o &lt;body&gt;
                </label>
                <textarea
                  id="customBodyScripts"
                  name="customBodyScripts"
                  value={settings.customBodyScripts}
                  onChange={handleChange}
                  rows={6}
                  className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-mono"
                  placeholder="<!-- Cole aqui os scripts que devem ser carregados no final do corpo da página -->"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Scripts adicionados aqui serão carregados no final do corpo de todas as páginas.
                </p>
              </div>
            </div>
          </div>

          {/* Botão de salvar */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar Configurações de Rastreamento'}
            </button>
          </div>

          {/* Dicas sobre rastreamento */}
          <div className="bg-yellow-50 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <InformationCircleIcon className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Informações Importantes
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Os pixels só funcionarão quando o site <strong>não</strong> estiver em modo de manutenção.</li>
                    <li>Ativando o rastreamento, você concorda em cumprir as políticas de privacidade das respectivas plataformas.</li>
                    <li>Sempre teste os pixels após a configuração para verificar se estão disparando corretamente.</li>
                    <li>Para visualizar os eventos no Facebook Events Manager ou Google Analytics, pode ser necessário esperar algumas horas.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Link para página de teste */}
          <div className="bg-blue-50 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <CodeBracketIcon className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  🧪 Testar Configuração
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p className="mb-2">
                    Após salvar suas configurações, teste se os pixels estão funcionando corretamente.
                  </p>
                  <a 
                    href="/admin/configuracoes/pixels/teste"
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    🧪 Ir para Página de Testes
                  </a>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
