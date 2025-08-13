'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

export default function DebugCartPage() {
  const { cartItems, total, isLoaded, updateQuantity } = useCart();
  const [localStorageData, setLocalStorageData] = useState<string>('Carregando...');
  const [directData, setDirectData] = useState<string>('Carregando...');
  const [testCartStatus, setTestCartStatus] = useState<string>('');

  useEffect(() => {
    // Carregar dados do localStorage diretamente
    if (typeof window !== 'undefined') {
      try {
        const cartData = localStorage.getItem('pirataFestivalCart');
        setLocalStorageData(cartData || 'Nenhum dado encontrado');
        
        // Tentar parsear os dados do carrinho para verificar a estrutura
        if (cartData) {
          try {
            const parsed = JSON.parse(cartData);
            setDirectData(JSON.stringify(parsed, null, 2));
          } catch (error) {
            setDirectData(`Erro ao parsear: ${error}`);
          }
        } else {
          setDirectData('Não há dados no localStorage');
        }
      } catch (error) {
        setLocalStorageData(`Erro: ${error}`);
      }
    }
  }, []);

  // Adicionar item de teste ao carrinho
  const addTestItem = () => {
    setTestCartStatus('Adicionando item de teste ao carrinho...');
    try {
      updateQuantity(1, 1); // Adiciona 1 unidade do ingresso 1
      setTimeout(() => {
        setTestCartStatus('Item adicionado! Verificando localStorage...');
        const cartData = localStorage.getItem('pirataFestivalCart');
        setLocalStorageData(cartData || 'Nenhum dado encontrado após adicionar');
        setDirectData(cartData ? JSON.stringify(JSON.parse(cartData), null, 2) : 'Sem dados');
        
        setTimeout(() => {
          setTestCartStatus('Teste concluído! Por favor, verifique se o item foi adicionado corretamente.');
        }, 500);
      }, 1000);
    } catch (error) {
      setTestCartStatus(`Erro: ${error}`);
    }
  };

  // Limpar localStorage diretamente
  const clearStorage = () => {
    try {
      localStorage.removeItem('pirataFestivalCart');
      localStorage.removeItem('pirataFestivalCustomer');
      setTestCartStatus('LocalStorage limpo com sucesso!');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      setTestCartStatus(`Erro ao limpar: ${error}`);
    }
  };

  // Inicializar localStorage diretamente
  const initializeCart = () => {
    try {
      const initialData = { '1': 1 }; // Adiciona 1 unidade do ingresso 1
      localStorage.setItem('pirataFestivalCart', JSON.stringify(initialData));
      setTestCartStatus('Carrinho inicializado com 1 ingresso!');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      setTestCartStatus(`Erro ao inicializar: ${error}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto bg-gray-900 p-6 rounded-lg border border-gray-700">
        <h1 className="text-2xl font-bold mb-6 text-amber-400">Diagnóstico do Carrinho</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Coluna 1: Dados do contexto */}
          <div className="bg-black/50 p-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-3 text-amber-300">Dados do Contexto</h2>
            
            <div className="mb-4">
              <p className="text-sm text-gray-300 mb-1">Contexto carregado: <span className={isLoaded ? "text-green-400" : "text-red-400"}>{isLoaded ? 'Sim' : 'Não'}</span></p>
              <p className="text-sm text-gray-300 mb-1">Itens no carrinho: {cartItems.length}</p>
              <p className="text-sm text-gray-300 mb-1">Total: R$ {total.toFixed(2)}</p>
            </div>
            
            <div className="bg-gray-800 p-3 rounded-md">
              <h3 className="text-sm font-medium mb-2 text-amber-200">Itens no Carrinho:</h3>
              {cartItems.length > 0 ? (
                <ul>
                  {cartItems.map(item => (
                    <li key={item.id} className="text-sm text-gray-300 mb-1">
                      {item.quantity}x {item.title} (R$ {item.unit_price.toFixed(2)})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-400 italic">Nenhum item no carrinho</p>
              )}
            </div>
          </div>
          
          {/* Coluna 2: Dados do localStorage */}
          <div className="bg-black/50 p-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-3 text-amber-300">Dados do localStorage</h2>
            
            <div className="mb-4">
              <h3 className="text-sm font-medium mb-1 text-amber-200">Raw localStorage:</h3>
              <div className="bg-gray-800 p-2 rounded-md overflow-x-auto">
                <pre className="text-xs text-gray-300 whitespace-pre-wrap">{localStorageData}</pre>
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="text-sm font-medium mb-1 text-amber-200">Parsed JSON:</h3>
              <div className="bg-gray-800 p-2 rounded-md overflow-x-auto">
                <pre className="text-xs text-gray-300 whitespace-pre-wrap">{directData}</pre>
              </div>
            </div>
          </div>
        </div>
        
        {/* Ferramentas de Diagnóstico */}
        <div className="mt-6 p-4 bg-gray-800 rounded-lg">
          <h2 className="text-lg font-semibold mb-3 text-amber-300">Ferramentas de Diagnóstico</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <button 
              onClick={addTestItem}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md text-sm"
            >
              Adicionar Item de Teste
            </button>
            
            <button 
              onClick={clearStorage}
              className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-md text-sm"
            >
              Limpar localStorage
            </button>
            
            <button 
              onClick={initializeCart}
              className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md text-sm"
            >
              Inicializar Carrinho
            </button>
          </div>
          
          {testCartStatus && (
            <div className="mt-3 p-2 bg-gray-700 rounded-md">
              <p className="text-sm text-amber-300">{testCartStatus}</p>
            </div>
          )}
        </div>
        
        {/* Links de Navegação */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/tickets">
            <button className="bg-amber-500 hover:bg-amber-600 text-black py-2 px-4 rounded-md text-sm">
              Ir para Seleção de Ingressos
            </button>
          </Link>
          
          <Link href="/checkout">
            <button className="bg-amber-700 hover:bg-amber-800 text-white py-2 px-4 rounded-md text-sm">
              Ir para Checkout
            </button>
          </Link>
          
          <Link href="/">
            <button className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-md text-sm">
              Página Inicial
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
