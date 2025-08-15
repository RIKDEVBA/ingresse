'use client';

import { useState, useEffect } from 'react';

interface PaymentFeeConfig {
  id?: string;
  creditCardPercentage: number;
  creditCardFixed: number;
  pixFixed: number;
  feeApplication: 'PER_TICKET' | 'PER_ORDER';
}

export default function PaymentFeesConfigPage() {
  const [config, setConfig] = useState<PaymentFeeConfig>({
    creditCardPercentage: 0,
    creditCardFixed: 4.00,
    pixFixed: 1.00,
    feeApplication: 'PER_TICKET'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Carregar configurações atuais
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/admin/payment-fees');
        const result = await response.json();
        
        if (result.success) {
          setConfig(result.data);
        } else {
          setMessage({ type: 'error', text: result.error || 'Erro ao carregar configurações' });
        }
      } catch (error) {
        setMessage({ type: 'error', text: 'Erro ao conectar com o servidor' });
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  // Salvar configurações
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/payment-fees', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      const result = await response.json();
      
      if (result.success) {
        setConfig(result.data);
        setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
      } else {
        setMessage({ type: 'error', text: result.error || 'Erro ao salvar configurações' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro ao conectar com o servidor' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" key="payment-fees-config">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuração das Taxas de Pagamento</h1>
        <p className="mt-2 text-sm text-gray-600">
          Defina as taxas de serviço que serão aplicadas aos pagamentos com PIX e Cartão de Crédito.
        </p>
      </div>

      {/* Mensagens */}
      {message && (
        <div className={`rounded-md p-4 ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-700' 
            : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {message.type === 'success' ? (
                <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          </div>
        </div>
      )}

      {/* Formulário */}
      <form onSubmit={handleSave} className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6 space-y-6">
          
          {/* Seção Cartão de Crédito */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Taxa para Cartão de Crédito</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Taxa Percentual (%)
                </label>
                <div className="mt-1 relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={config.creditCardPercentage}
                    onChange={(e) => setConfig({
                      ...config,
                      creditCardPercentage: parseFloat(e.target.value) || 0
                    })}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">%</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">Percentual sobre o valor base</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Taxa Fixa (R$)
                </label>
                <div className="mt-1 relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={config.creditCardFixed}
                    onChange={(e) => setConfig({
                      ...config,
                      creditCardFixed: parseFloat(e.target.value) || 0
                    })}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">R$</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">Valor fixo em reais</p>
              </div>
            </div>
          </div>

          {/* Seção PIX */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Taxa para PIX</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Taxa Fixa (R$)
                </label>
                <div className="mt-1 relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={config.pixFixed}
                    onChange={(e) => setConfig({
                      ...config,
                      pixFixed: parseFloat(e.target.value) || 0
                    })}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">R$</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">Valor fixo em reais</p>
              </div>
            </div>
          </div>

          {/* Seção Regra de Aplicação */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Regra de Aplicação da Taxa Fixa</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  id="per-ticket"
                  type="radio"
                  name="feeApplication"
                  value="PER_TICKET"
                  checked={config.feeApplication === 'PER_TICKET'}
                  onChange={(e) => setConfig({
                    ...config,
                    feeApplication: e.target.value as 'PER_TICKET' | 'PER_ORDER'
                  })}
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="per-ticket" className="ml-3 block text-sm text-gray-700">
                  A cada ingresso no carrinho
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="per-order"
                  type="radio"
                  name="feeApplication"
                  value="PER_ORDER"
                  checked={config.feeApplication === 'PER_ORDER'}
                  onChange={(e) => setConfig({
                    ...config,
                    feeApplication: e.target.value as 'PER_TICKET' | 'PER_ORDER'
                  })}
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="per-order" className="ml-3 block text-sm text-gray-700">
                  Apenas uma vez sobre o pedido total
                </label>
              </div>
            </div>
          </div>

          {/* Preview dos Cálculos */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Preview dos Cálculos</h4>
            <div className="text-xs text-gray-600 space-y-1">
              <p>
                <strong>Exemplo com 2 ingressos de R$ 50,00 cada:</strong>
              </p>
              <p>
                • Cartão: R$ 100,00 + {config.creditCardPercentage}% + 
                {config.feeApplication === 'PER_TICKET' 
                  ? ` R$ ${(config.creditCardFixed * 2).toFixed(2)} (R$ ${config.creditCardFixed.toFixed(2)} x 2)`
                  : ` R$ ${config.creditCardFixed.toFixed(2)}`
                } = R$ {(100 + (100 * config.creditCardPercentage / 100) + (config.feeApplication === 'PER_TICKET' ? config.creditCardFixed * 2 : config.creditCardFixed)).toFixed(2)}
              </p>
              <p>
                • PIX: R$ 100,00 + 
                {config.feeApplication === 'PER_TICKET' 
                  ? ` R$ ${(config.pixFixed * 2).toFixed(2)} (R$ ${config.pixFixed.toFixed(2)} x 2)`
                  : ` R$ ${config.pixFixed.toFixed(2)}`
                } = R$ {(100 + (config.feeApplication === 'PER_TICKET' ? config.pixFixed * 2 : config.pixFixed)).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer com botão de salvar */}
        <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 rounded-b-lg">
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${
              saving 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            }`}
          >
            {saving ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Salvando...
              </>
            ) : (
              'Salvar Configurações'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
