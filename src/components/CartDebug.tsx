'use client';

import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';

export default function CartDebug() {
  const { cartItems, total, isLoaded } = useCart();
  const [isExpanded, setIsExpanded] = useState(false);
  const [localStorageData, setLocalStorageData] = useState<any>(null);
  
  // Busca dados do localStorage quando o componente é expandido
  const fetchLocalStorage = () => {
    if (typeof window !== 'undefined') {
      const cartData = localStorage.getItem('pirataFestivalCart');
      const customerData = localStorage.getItem('pirataFestivalCustomer');
      
      setLocalStorageData({
        cart: cartData ? JSON.parse(cartData) : null,
        customer: customerData ? JSON.parse(customerData) : null
      });
    }
  };
  
  // Limpa o carrinho no localStorage
  const clearLocalStorage = () => {
    if (window.confirm('Tem certeza que deseja limpar os dados do carrinho?')) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pirataFestivalCart');
        localStorage.removeItem('pirataFestivalCustomer');
        fetchLocalStorage();
        // Recarrega a página para atualizar o contexto
        window.location.reload();
      }
    }
  };

  const toggleExpand = () => {
    if (!isExpanded) {
      fetchLocalStorage();
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex flex-col items-end">
        {isExpanded && (
          <div className="bg-black/90 backdrop-blur-lg p-4 rounded-lg shadow-lg mb-2 border border-amber-500/30 text-sm max-w-md w-full">
            <div className="flex items-center justify-between border-b border-amber-500/20 pb-2 mb-2">
              <h3 className="text-amber-400 font-medium">
                Depuração do Carrinho
              </h3>
              <span className={`text-xs ${isLoaded ? 'text-green-400' : 'text-red-400'}`}>
                {isLoaded ? 'Carregado' : 'Não carregado'}
              </span>
            </div>
            
            <div className="space-y-4">
              {/* Estado do Contexto */}
              <div>
                <h4 className="text-white text-xs font-bold mb-1">Estado do Contexto:</h4>
                <div className="bg-gray-900 p-2 rounded font-mono text-xs overflow-auto max-h-32">
                  <p>Items no carrinho: {cartItems.length}</p>
                  <p>Total: R$ {total.toFixed(2)}</p>
                  <pre className="text-gray-300">
                    {JSON.stringify(cartItems, null, 2)}
                  </pre>
                </div>
              </div>
              
              {/* Estado do LocalStorage */}
              <div>
                <h4 className="text-white text-xs font-bold mb-1">LocalStorage:</h4>
                <div className="bg-gray-900 p-2 rounded font-mono text-xs overflow-auto max-h-32">
                  <pre className="text-gray-300">
                    {localStorageData ? JSON.stringify(localStorageData, null, 2) : 'Carregando...'}
                  </pre>
                </div>
              </div>
              
              {/* Links */}
              <div className="flex gap-2 mt-4">
                <Link 
                  href="/debug-carrinho" 
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-700 rounded text-xs text-white flex-1 text-center"
                >
                  Página de Debug
                </Link>
                
                <Link 
                  href="/tickets" 
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs text-white flex-1 text-center"
                >
                  Tickets
                </Link>
              </div>
              
              {/* Ações */}
              <div className="flex gap-2 justify-between mt-2">
                <button 
                  onClick={fetchLocalStorage}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs"
                >
                  Atualizar
                </button>
                <button 
                  onClick={clearLocalStorage}
                  className="px-3 py-1 bg-red-700 hover:bg-red-600 rounded text-xs"
                >
                  Limpar Cache
                </button>
              </div>
            </div>
          </div>
        )}
        
        <button
          onClick={toggleExpand}
          className={`${isLoaded ? 'bg-amber-500 hover:bg-amber-600' : 'bg-gray-600 hover:bg-gray-700'} text-black p-2 rounded-full shadow-lg flex items-center justify-center`}
          title="Debug do Carrinho"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span className="ml-1 font-bold">{cartItems.length}</span>
        </button>
      </div>
    </div>
  );
}
