'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';

export default function TestCarrinhoPage() {
  const { cartItems, isLoaded, updateQuantity, addToCart } = useCart();
  const [testResults, setTestResults] = useState<{
    test: string;
    passed: boolean;
    message: string;
  }[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  
  // Função para executar os testes
  const runTests = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    // Verificar se o contexto foi carregado
    addTestResult({
      test: 'Carregamento do Contexto',
      passed: isLoaded,
      message: isLoaded 
        ? 'CartContext carregou corretamente'
        : 'CartContext não foi carregado'
    });
    
    // Teste de leitura do localStorage
    try {
      const cartData = localStorage.getItem('pirataFestivalCart');
      addTestResult({
        test: 'Leitura do localStorage',
        passed: true,
        message: cartData 
          ? `Carrinho encontrado no localStorage: ${cartData.substring(0, 50)}...`
          : 'Carrinho não encontrado, mas a leitura funcionou'
      });
    } catch (error) {
      addTestResult({
        test: 'Leitura do localStorage',
        passed: false,
        message: `Erro ao ler localStorage: ${error}`
      });
    }
    
    // Teste de escrita no localStorage
    try {
      const testKey = 'carrinhoTestKey';
      localStorage.setItem(testKey, 'teste');
      const readBack = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      
      addTestResult({
        test: 'Escrita no localStorage',
        passed: readBack === 'teste',
        message: readBack === 'teste'
          ? 'Escrita e leitura no localStorage funcionaram'
          : `Erro de escrita/leitura: ${readBack}`
      });
    } catch (error) {
      addTestResult({
        test: 'Escrita no localStorage',
        passed: false,
        message: `Erro ao escrever no localStorage: ${error}`
      });
    }
    
    // Teste de adicionar item ao carrinho
    try {
      // Guardar o estado inicial do carrinho
      const initialItemCount = cartItems.length;
      
      // Adicionar um item
      updateQuantity(2, 1);
      
      // Esperar um pouco para a atualização
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Verificar se o item foi adicionado
      const newItemCount = cartItems.length;
      const itemAdded = newItemCount > initialItemCount || 
                        cartItems.some(item => item.id === 2 && item.quantity > 0);
      
      addTestResult({
        test: 'Adicionar Item ao Carrinho',
        passed: itemAdded,
        message: itemAdded 
          ? 'Item adicionado ao carrinho com sucesso'
          : 'Falha ao adicionar item ao carrinho'
      });
    } catch (error) {
      addTestResult({
        test: 'Adicionar Item ao Carrinho',
        passed: false,
        message: `Erro ao adicionar item: ${error}`
      });
    }
    
    setIsRunning(false);
  };
  
  const addTestResult = (result: {
    test: string;
    passed: boolean;
    message: string;
  }) => {
    setTestResults(prev => [...prev, result]);
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-amber-500">Teste do Carrinho</h1>
          <Link href="/debug-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white">
            Debug Completo
          </Link>
        </div>
        
        <div className="bg-gray-900 rounded-lg p-6 border border-gray-800 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-amber-400">Testes de Funcionamento</h2>
            <button 
              onClick={runTests}
              disabled={isRunning}
              className={`px-4 py-2 rounded-md text-white ${
                isRunning 
                  ? 'bg-gray-600 cursor-not-allowed' 
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {isRunning ? 'Executando...' : 'Executar Testes'}
            </button>
          </div>
          
          {testResults.length > 0 && (
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-md ${
                    result.passed 
                      ? 'bg-green-900/30 border border-green-800' 
                      : 'bg-red-900/30 border border-red-800'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full mr-2 ${
                      result.passed ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <h3 className="font-medium text-white">{result.test}</h3>
                  </div>
                  <p className="ml-6 mt-1 text-sm text-gray-300">{result.message}</p>
                </div>
              ))}
            </div>
          )}
          
          {testResults.length === 0 && !isRunning && (
            <p className="text-center text-gray-400 py-8">
              Clique em "Executar Testes" para verificar o funcionamento do carrinho
            </p>
          )}
          
          {isRunning && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500"></div>
              <p className="ml-3 text-amber-500">Executando testes...</p>
            </div>
          )}
        </div>
        
        <div className="bg-black/50 backdrop-blur-md rounded-lg p-6 border border-gray-800">
          <h3 className="font-medium text-amber-400 mb-3">Navegação Rápida</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/tickets" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Tickets
            </Link>
            <Link href="/debug-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Debug
            </Link>
            <Link href="/diagnostico-carrinho" className="px-4 py-2 bg-green-800 hover:bg-green-700 rounded-md text-center text-white text-sm">
              Diagnóstico
            </Link>
            <Link href="/corrigir-carrinho" className="px-4 py-2 bg-amber-800 hover:bg-amber-700 rounded-md text-center text-white text-sm">
              Corrigir
            </Link>
            <Link href="/debug-middleware" className="px-4 py-2 bg-blue-800 hover:bg-blue-700 rounded-md text-center text-white text-sm">
              Middleware
            </Link>
            <a href="/limpar-cache-avancado.html" className="px-4 py-2 bg-red-800 hover:bg-red-700 rounded-md text-center text-white text-sm">
              Limpar Cache
            </a>
            <Link href="/verificar-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Verificar
            </Link>
            <Link href="/" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-center text-white text-sm">
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
