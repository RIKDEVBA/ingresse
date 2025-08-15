'use client';

import { useState } from 'react';
import { trackMetaEvent, trackGtagEvent, trackGoogleAdsConversion } from '@/lib/tracking-events';

export default function PixelTestPage() {
  const [testResults, setTestResults] = useState<string[]>([]);
  
  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testMetaPixel = () => {
    try {
      trackMetaEvent('ViewContent', {
        content_type: 'product',
        content_ids: ['test-123'],
        content_name: 'Teste Meta Pixel',
        value: 50.00,
        currency: 'BRL'
      });
      addResult('✅ Meta Pixel - Evento ViewContent disparado');
    } catch (error) {
      addResult('❌ Meta Pixel - Erro: ' + (error as Error).message);
    }
  };

  const testGoogleAds = () => {
    try {
      trackGtagEvent('view_item', {
        item_name: 'Teste Google Ads',
        item_id: 'test-123',
        price: 50.00,
        currency: 'BRL'
      });
      addResult('✅ Google Ads - Evento view_item disparado');
    } catch (error) {
      addResult('❌ Google Ads - Erro: ' + (error as Error).message);
    }
  };

  const testPurchaseEvent = () => {
    try {
      const purchaseData = {
        value: 100.00,
        currency: 'BRL',
        transaction_id: 'test-purchase-123',
        content_ids: ['ticket-1', 'ticket-2'],
        content_type: 'product',
        num_items: 2
      };

      trackMetaEvent('Purchase', purchaseData);
      trackGtagEvent('purchase', {
        ...purchaseData,
        items: [
          { item_id: 'ticket-1', item_name: 'Ingresso Teste 1', price: 50.00, quantity: 1 },
          { item_id: 'ticket-2', item_name: 'Ingresso Teste 2', price: 50.00, quantity: 1 }
        ]
      });
      
      addResult('✅ Eventos de Purchase disparados para ambas as plataformas');
    } catch (error) {
      addResult('❌ Eventos de Purchase - Erro: ' + (error as Error).message);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const checkPixelPresence = () => {
    const hasFbq = typeof window !== 'undefined' && typeof (window as any).fbq === 'function';
    const hasGtag = typeof window !== 'undefined' && typeof (window as any).gtag === 'function';
    
    addResult(`🔍 Meta Pixel (fbq): ${hasFbq ? '✅ Disponível' : '❌ Não encontrado'}`);
    addResult(`🔍 Google (gtag): ${hasGtag ? '✅ Disponível' : '❌ Não encontrado'}`);
    
    if (hasFbq) {
      addResult('📊 Meta Pixel carregado e pronto para usar');
    }
    
    if (hasGtag) {
      addResult('📊 Google Analytics/Ads carregado e pronto para usar');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-5">
        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          🧪 Teste de Pixels & Rastreamento
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Teste se os pixels estão funcionando corretamente e disparando eventos
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          onClick={checkPixelPresence}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
        >
          🔍 Verificar Presença dos Pixels
        </button>

        <button
          onClick={testMetaPixel}
          className="bg-blue-800 hover:bg-blue-900 text-white font-bold py-2 px-4 rounded-lg"
        >
          📱 Testar Meta Pixel
        </button>

        <button
          onClick={testGoogleAds}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg"
        >
          🎯 Testar Google Ads
        </button>

        <button
          onClick={testPurchaseEvent}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg"
        >
          💰 Testar Evento de Compra
        </button>

        <button
          onClick={clearResults}
          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
        >
          🗑️ Limpar Resultados
        </button>
      </div>

      {/* Log de Resultados */}
      <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
        <div className="mb-2 text-white font-bold">📋 Log de Testes:</div>
        {testResults.length === 0 ? (
          <div className="text-gray-500">Nenhum teste executado ainda...</div>
        ) : (
          testResults.map((result, index) => (
            <div key={index} className="mb-1">
              {result}
            </div>
          ))
        )}
      </div>

      {/* Instruções */}
      <div className="bg-yellow-50 p-4 rounded-md">
        <h3 className="text-sm font-medium text-yellow-800">💡 Instruções de Teste</h3>
        <div className="mt-2 text-sm text-yellow-700">
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Verificar Presença:</strong> Confirma se os pixels estão carregados na página</li>
            <li><strong>Testar Meta Pixel:</strong> Dispara um evento ViewContent para o Facebook</li>
            <li><strong>Testar Google Ads:</strong> Dispara um evento view_item para o Google</li>
            <li><strong>Testar Compra:</strong> Simula um evento de compra completa</li>
            <li><strong>Verificação:</strong> Abra o Developer Tools (F12) para ver logs detalhados</li>
          </ul>
          <p className="mt-2 font-semibold">
            📊 Para verificar se os eventos chegaram às plataformas, use:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><a href="https://business.facebook.com/events_manager" target="_blank" rel="noopener" className="text-blue-600 underline">Facebook Events Manager</a></li>
            <li><a href="https://analytics.google.com/analytics/web/" target="_blank" rel="noopener" className="text-blue-600 underline">Google Analytics</a></li>
            <li>Meta Pixel Helper (extensão do Chrome)</li>
            <li>Google Analytics Debugger (extensão do Chrome)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
