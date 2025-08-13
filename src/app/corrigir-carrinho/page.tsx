'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CorrigirCarrinhoPage() {
  const [status, setStatus] = useState<{
    localStorage: boolean;
    cookies: boolean;
    storage: number;
  }>({
    localStorage: false,
    cookies: false,
    storage: 0,
  });
  
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  
  // Verificar o estado do localStorage e cookies
  useEffect(() => {
    checkStatus();
  }, []);
  
  const checkStatus = () => {
    try {
      // Verificar se o localStorage está disponível
      const testKey = 'test_localStorage';
      localStorage.setItem(testKey, 'test');
      const testValue = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      
      // Verificar se os cookies estão habilitados
      const cookiesEnabled = navigator.cookieEnabled;
      
      // Verificar espaço disponível (estimativa)
      let storageEstimate = 0;
      try {
        const data = '0'.repeat(1024 * 1024); // 1MB de dados
        const key = 'storage_test';
        localStorage.setItem(key, data);
        storageEstimate = 1;
        localStorage.removeItem(key);
      } catch {
        storageEstimate = 0;
      }
      
      setStatus({
        localStorage: testValue === 'test',
        cookies: cookiesEnabled,
        storage: storageEstimate,
      });
    } catch (error) {
      console.error('Erro ao verificar status:', error);
      setStatus({
        localStorage: false,
        cookies: false,
        storage: 0,
      });
    }
  };
  
  // Limpar todos os dados armazenados
  const clearAllStorage = () => {
    try {
      // Limpar localStorage
      localStorage.clear();
      
      // Limpar sessionStorage
      sessionStorage.clear();
      
      // Tentar limpar alguns cookies
      document.cookie.split(';').forEach(cookie => {
        const eqPos = cookie.indexOf('=');
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      });
      
      setActionMessage('Armazenamento limpo com sucesso! Recarregando a página...');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      setActionMessage(`Erro ao limpar armazenamento: ${error}`);
    }
  };
  
  // Reparar problemas de carrinho
  const fixCart = () => {
    try {
      // Remover dados do carrinho
      localStorage.removeItem('pirataFestivalCart');
      localStorage.removeItem('pirataFestivalCustomer');
      
      setActionMessage('Carrinho reparado com sucesso! Redirecionando para a página de ingressos...');
      setTimeout(() => {
        window.location.href = '/tickets';
      }, 1500);
    } catch (error) {
      setActionMessage(`Erro ao reparar carrinho: ${error}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-amber-500 mb-2">Solucionador de Problemas</h1>
          <p className="text-gray-400">
            Use esta ferramenta para resolver problemas comuns com o carrinho de compras
          </p>
        </div>
        
        {actionMessage && (
          <div className="mb-6 p-4 bg-amber-500/20 border border-amber-500 rounded-md text-center">
            <p className="text-amber-300">{actionMessage}</p>
          </div>
        )}
        
        {/* Status do Navegador */}
        <div className="bg-gray-900 p-6 rounded-lg mb-6 border border-gray-800">
          <h2 className="text-xl font-bold text-white mb-4">Status do Navegador</h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-800 rounded-md">
              <span className="text-gray-300">LocalStorage</span>
              <span className={`font-medium ${status.localStorage ? 'text-green-500' : 'text-red-500'}`}>
                {status.localStorage ? 'Funcionando' : 'Problema Detectado'}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-800 rounded-md">
              <span className="text-gray-300">Cookies</span>
              <span className={`font-medium ${status.cookies ? 'text-green-500' : 'text-red-500'}`}>
                {status.cookies ? 'Habilitados' : 'Desabilitados'}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-800 rounded-md">
              <span className="text-gray-300">Espaço de Armazenamento</span>
              <span className={`font-medium ${status.storage > 0 ? 'text-green-500' : 'text-yellow-500'}`}>
                {status.storage > 0 ? 'Suficiente' : 'Limitado'}
              </span>
            </div>
          </div>
          
          <button 
            onClick={checkStatus}
            className="mt-4 px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-md text-white"
          >
            Verificar Novamente
          </button>
        </div>
        
        {/* Soluções Rápidas */}
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Soluções Rápidas</h2>
          
          <div className="space-y-4">
            <div className="bg-gray-800 p-4 rounded-md">
              <h3 className="font-bold text-amber-400 mb-2">Problemas com o carrinho?</h3>
              <p className="text-gray-300 text-sm mb-3">
                Use esta opção para limpar os dados do carrinho e recomeçar o processo de compra.
              </p>
              <button 
                onClick={fixCart}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 rounded-md text-white w-full"
              >
                Reparar Carrinho de Compras
              </button>
            </div>
            
            <div className="bg-gray-800 p-4 rounded-md">
              <h3 className="font-bold text-red-400 mb-2">Problemas Persistentes?</h3>
              <p className="text-gray-300 text-sm mb-3">
                Como último recurso, limpe todos os dados armazenados pelo site.
              </p>
              <button 
                onClick={clearAllStorage}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-white w-full"
              >
                Limpar Todo o Armazenamento
              </button>
            </div>
          </div>
        </div>
        
        {/* Instruções */}
        <div className="bg-black/50 p-6 rounded-lg backdrop-blur-md border border-gray-800">
          <h2 className="text-lg font-bold text-white mb-4">Instruções Adicionais</h2>
          
          <div className="space-y-4 text-sm text-gray-300">
            <div>
              <h3 className="font-medium text-amber-400 mb-1">Se o problema persistir:</h3>
              <ol className="list-decimal list-inside space-y-1 pl-2">
                <li>Tente usar outro navegador</li>
                <li>Verifique se você está com o modo de navegação privada desativado</li>
                <li>Desative bloqueadores de anúncios ou extensões de privacidade</li>
                <li>Limpe o cache e os cookies do navegador</li>
              </ol>
            </div>
            
            <div>
              <h3 className="font-medium text-amber-400 mb-1">Links Úteis:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                <Link href="/tickets" className="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-xs">
                  Comprar Ingressos
                </Link>
                <Link href="/debug-carrinho" className="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-xs">
                  Ferramentas de Debug
                </Link>
                <Link href="/test-carrinho" className="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-xs">
                  Teste de Carrinho
                </Link>
                <Link href="/" className="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-xs">
                  Página Inicial
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
