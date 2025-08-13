'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';

export default function DebugCarrinhoPage() {
  const { cartItems, total, isLoaded, updateQuantity, clearCart, addToCart } = useCart();
  const [localStorageData, setLocalStorageData] = useState<any>(null);
  const [actionResult, setActionResult] = useState<string | null>(null);
  const [showStorageEditor, setShowStorageEditor] = useState(false);
  const [editableStorage, setEditableStorage] = useState('');
  
  // Atualiza os dados do localStorage
  const updateLocalStorageInfo = () => {
    try {
      if (typeof window !== 'undefined') {
        const cartData = localStorage.getItem('pirataFestivalCart');
        const customerData = localStorage.getItem('pirataFestivalCustomer');
        
        const data = {
          cart: cartData ? JSON.parse(cartData) : null,
          customer: customerData ? JSON.parse(customerData) : null
        };
        
        setLocalStorageData(data);
        setEditableStorage(JSON.stringify(data, null, 2));
        
        setActionResult('Dados atualizados com sucesso');
        setTimeout(() => setActionResult(null), 3000);
      }
    } catch (error) {
      console.error('Erro ao ler localStorage:', error);
      setActionResult('Erro ao ler dados do localStorage');
    }
  };
  
  // Carrega os dados na montagem do componente
  useEffect(() => {
    updateLocalStorageInfo();
    
    // Configurar atualizações periódicas
    const interval = setInterval(updateLocalStorageInfo, 2000);
    return () => clearInterval(interval);
  }, []);
  
  // Limpa todos os dados do carrinho
  const handleClearCart = () => {
    if (window.confirm('Tem certeza que deseja limpar todos os dados do carrinho?')) {
      clearCart();
      localStorage.removeItem('pirataFestivalCart');
      localStorage.removeItem('pirataFestivalCustomer');
      updateLocalStorageInfo();
      setActionResult('Carrinho limpo com sucesso');
    }
  };
  
  // Adicionar um item de teste ao carrinho
  const addTestItem = () => {
    // Adicionar o ingresso PISTA
    updateQuantity(1, 2); // 2 ingressos PISTA
    setActionResult('Ingressos de teste adicionados ao carrinho');
    setTimeout(updateLocalStorageInfo, 100);
  };
  
  // Salvar dados editados no localStorage
  const saveEditedStorage = () => {
    try {
      const data = JSON.parse(editableStorage);
      
      if (data.cart) {
        localStorage.setItem('pirataFestivalCart', JSON.stringify(data.cart));
      }
      
      if (data.customer) {
        localStorage.setItem('pirataFestivalCustomer', JSON.stringify(data.customer));
      }
      
      setShowStorageEditor(false);
      setActionResult('Dados salvos com sucesso! Recarregando a página...');
      
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      setActionResult('Erro ao salvar dados: ' + error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-amber-500">Depuração do Carrinho</h1>
          <Link href="/tickets" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white">
            Voltar para ingressos
          </Link>
        </div>
        
        {actionResult && (
          <div className="bg-amber-500/20 border border-amber-500/30 text-amber-300 p-4 rounded-md mb-6">
            {actionResult}
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Estado do Contexto */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold mb-4 text-amber-400">Estado do Contexto</h2>
            
            <div className="mb-4">
              <p className="text-gray-300 mb-1">Contexto carregado: <span className={isLoaded ? "text-green-400" : "text-red-400"}>{isLoaded ? "Sim" : "Não"}</span></p>
              <p className="text-gray-300 mb-1">Itens no carrinho: {cartItems.length}</p>
              <p className="text-gray-300 mb-1">Valor total: R$ {total.toFixed(2)}</p>
            </div>
            
            <div className="bg-black p-4 rounded-md overflow-auto max-h-64">
              <pre className="text-xs text-gray-400">{JSON.stringify(cartItems, null, 2)}</pre>
            </div>
          </div>
          
          {/* Estado do LocalStorage */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-amber-400">LocalStorage</h2>
              <button 
                onClick={() => setShowStorageEditor(!showStorageEditor)}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 rounded-md text-white text-sm"
              >
                {showStorageEditor ? 'Cancelar' : 'Editar JSON'}
              </button>
            </div>
            
            {showStorageEditor ? (
              <div className="mb-4">
                <textarea 
                  value={editableStorage}
                  onChange={(e) => setEditableStorage(e.target.value)}
                  className="w-full h-64 bg-black text-gray-300 p-4 rounded-md font-mono text-xs border border-gray-700"
                />
                <button 
                  onClick={saveEditedStorage}
                  className="mt-2 px-4 py-2 bg-green-700 hover:bg-green-800 rounded-md text-white"
                >
                  Salvar Alterações
                </button>
              </div>
            ) : (
              <div className="bg-black p-4 rounded-md overflow-auto max-h-64 mb-4">
                <pre className="text-xs text-gray-400">{JSON.stringify(localStorageData, null, 2)}</pre>
              </div>
            )}
            
            <button 
              onClick={updateLocalStorageInfo}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white mr-2"
            >
              Atualizar
            </button>
          </div>
        </div>
        
        {/* Ferramentas de Teste */}
        <div className="mt-8 bg-gray-900 rounded-lg p-6 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-amber-400">Ferramentas de Teste</h2>
          
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={addTestItem}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 rounded-md text-white"
            >
              Adicionar Item de Teste
            </button>
            
            <button 
              onClick={handleClearCart}
              className="px-4 py-2 bg-red-800 hover:bg-red-900 rounded-md text-white"
            >
              Limpar Carrinho
            </button>
            
            <Link href="/verificar-carrinho?returnUrl=/checkout" className="px-4 py-2 bg-blue-800 hover:bg-blue-900 rounded-md text-white">
              Testar Verificação de Carrinho
            </Link>
            
            <Link href="/carrinho-vazio" className="px-4 py-2 bg-gray-700 hover:bg-gray-800 rounded-md text-white">
              Página Carrinho Vazio
            </Link>
          </div>
        </div>
        
        {/* Links para Navegação */}
        <div className="mt-8 p-6 bg-black/50 backdrop-blur-md rounded-lg border border-gray-800">
          <h3 className="font-medium text-amber-400 mb-3">Navegação Rápida</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/tickets" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Tickets
            </Link>
            <Link href="/checkout" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Checkout
            </Link>
            <Link href="/verificar-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Verificar Carrinho
            </Link>
            <Link href="/test-carrinho" className="px-4 py-2 bg-blue-800 hover:bg-blue-700 rounded-md text-center text-white text-sm">
              Testes
            </Link>
            <Link href="/diagnostico-carrinho" className="px-4 py-2 bg-green-800 hover:bg-green-700 rounded-md text-center text-white text-sm">
              Diagnóstico
            </Link>
            <Link href="/corrigir-carrinho" className="px-4 py-2 bg-amber-800 hover:bg-amber-700 rounded-md text-center text-white text-sm">
              Corrigir Carrinho
            </Link>
            <a href="/limpar-cache-avancado.html" className="px-4 py-2 bg-red-800 hover:bg-red-700 rounded-md text-center text-white text-sm">
              Limpar Cache
            </a>
            <Link href="/" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
