'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

export default function VerificarCarrinhoPage() {
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  
  // Verificar se estamos no cliente
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Se não estamos no cliente, mostrar um carregando
  if (!isClient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-300px)]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500 mb-4"></div>
        <p className="text-amber-500 font-medium mb-6">Verificando seu carrinho...</p>
      </div>
    );
  }

  const { cartItems, isLoaded } = useCart();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(true);
  const [hasTimeout, setHasTimeout] = useState(false);
  const [debugInfo, setDebugInfo] = useState<{
    cartState: string;
    redirectUrl: string | null;
    error: string | null;
    contextLoaded: boolean;
  }>({ 
    cartState: 'Aguardando...', 
    redirectUrl: null, 
    error: null,
    contextLoaded: false
  });
  
  // Timeout para evitar espera infinita
  useEffect(() => {
    const timeout = setTimeout(() => {
      setHasTimeout(true);
      setIsChecking(false);
    }, 5000); // 5 segundos de timeout
    
    return () => clearTimeout(timeout);
  }, []);
  
  // Verificar se o localStorage tem os dados do carrinho diretamente
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const localCart = localStorage.getItem('pirataFestivalCart');
        setDebugInfo(prev => ({
          ...prev,
          cartState: `LocalStorage: ${localCart ? 'Encontrado' : 'Vazio'}`,
          contextLoaded: isLoaded
        }));
      }
    } catch (error) {
      console.error('Erro ao acessar localStorage:', error);
    }
  }, [isLoaded]);
  
  // Verificação do carrinho e redirecionamento
  useEffect(() => {
    // Verificar diretamente o localStorage como fallback
    const verifyCartInStorage = () => {
      try {
        if (typeof window === 'undefined') return false;
        
        const cartData = localStorage.getItem('pirataFestivalCart');
        if (!cartData) return false;
        
        try {
          const parsedCart = JSON.parse(cartData);
          // Verificar se há algum item com quantidade > 0
          const hasItems = Object.values(parsedCart).some((qty: any) => qty > 0);
          return hasItems;
        } catch {
          return false;
        }
      } catch {
        return false;
      }
    };
    
    // Função unificada para redirecionamento
    const redirectToPath = (path: string) => {
      setDebugInfo(prev => ({
        ...prev,
        redirectUrl: path
      }));
      
      // Use setTimeout para dar tempo ao React de renderizar o estado de debug antes de redirecionar
      setTimeout(() => {
        router.replace(path);
      }, 100);
    };
    
    // Se já verificamos ou não estamos mais checando, não faça nada
    if (!isChecking) return;
    
    // Atualizar status de debug
    setDebugInfo(prev => ({
      ...prev,
      contextLoaded: isLoaded
    }));
    
    const checkCartAndRedirect = () => {
      setIsLoading(true);
      
      try {
        // Primeiro verificar pelo contexto se estiver carregado
        if (isLoaded) {
          const hasItemsInContext = cartItems && cartItems.length > 0;
          setDebugInfo(prev => ({
            ...prev,
            cartState: `cartItems via Context: ${cartItems.length}`
          }));
          
          if (!hasItemsInContext) {
            console.log('Carrinho vazio (via Context), redirecionando para /carrinho-vazio');
            redirectToPath('/carrinho-vazio');
            setIsChecking(false);
            return;
          }
        } else {
          // Se o contexto não estiver carregado, tentar verificar diretamente pelo localStorage
          setDebugInfo(prev => ({
            ...prev,
            cartState: 'Verificando carrinho diretamente no localStorage...'
          }));
          
          const hasItemsInStorage = verifyCartInStorage();
          
          if (!hasItemsInStorage) {
            console.log('Carrinho vazio (via localStorage), redirecionando para /carrinho-vazio');
            redirectToPath('/carrinho-vazio');
            setIsChecking(false);
            return;
          }
          
          setDebugInfo(prev => ({
            ...prev,
            cartState: 'Itens encontrados no localStorage'
          }));
        }
        
        // Se chegou aqui, o carrinho tem itens, redirecionar para a página original
        const returnUrl = searchParams?.get('returnUrl') || '/checkout';
        const decodedUrl = decodeURIComponent(returnUrl);
        
        console.log('Carrinho com itens, redirecionando para:', decodedUrl);
        redirectToPath(decodedUrl);
        
      } catch (error: any) {
        console.error('Erro ao verificar carrinho:', error);
        setDebugInfo(prev => ({
          ...prev,
          error: error?.message || 'Erro desconhecido'
        }));
      } finally {
        setIsChecking(false);
      }
    };
    
    // Executar a verificação com um pequeno delay para garantir que o localStorage está disponível
    setTimeout(checkCartAndRedirect, 500);
    
  }, [cartItems, router, searchParams, isChecking, isLoaded]);

  // Se teve timeout, mostra opções alternativas e informações de debug
  if (hasTimeout) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-300px)] px-4 py-8">
        <div className="bg-black/70 p-6 rounded-lg backdrop-blur-md text-center max-w-lg w-full border border-gray-800">
          <h1 className="text-2xl font-bold mb-4">Verificando seu carrinho...</h1>
          
          <p className="text-gray-300 mb-6">
            Estamos tendo problemas para verificar seu carrinho. Por favor, escolha uma das opções abaixo:
          </p>
          
          <div className="space-y-4 mb-8">
            <Link href="/tickets">
              <button className="bg-amber-500 hover:bg-amber-600 transition-colors text-black font-semibold py-3 px-6 rounded-md w-full">
                Ir para seleção de ingressos
              </button>
            </Link>
            
            <Link href="/checkout">
              <button className="border border-amber-500 hover:bg-amber-500/10 transition-colors text-amber-500 font-semibold py-3 px-6 rounded-md w-full">
                Tentar ir para checkout
              </button>
            </Link>
          </div>
          
          {/* Informações de debug para ajudar na resolução do problema */}
          <div className="mt-8 border-t border-gray-700 pt-4">
            <h3 className="text-sm font-medium text-amber-400 mb-2">Informações de Debug</h3>
            <div className="bg-gray-900 p-3 rounded text-left text-xs text-gray-300 font-mono">
              <p>Estado do Carrinho: {debugInfo.cartState}</p>
              <p>Contexto Carregado: {debugInfo.contextLoaded ? 'Sim' : 'Não'}</p>
              <p>Redirecionamento: {debugInfo.redirectUrl || 'Nenhum'}</p>
              {debugInfo.error && <p className="text-red-400">Erro: {debugInfo.error}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loader durante o processo normal com informações de debug
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-300px)]">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500 mb-4"></div>
      <p className="text-amber-500 font-medium mb-6">Verificando seu carrinho...</p>
      
      {/* Mostrar informações de debug durante o carregamento */}
      <div className="mt-8 bg-black/40 p-4 rounded-lg max-w-md">
        <h3 className="text-sm font-medium text-amber-400 mb-2">Informações de Debug</h3>
        <div className="bg-black/70 p-3 rounded text-left text-xs text-gray-300 font-mono">
          <p>Estado do Carrinho: {debugInfo.cartState}</p>
          <p>Contexto Carregado: {debugInfo.contextLoaded ? 'Sim' : 'Não'}</p>
          <p>Redirecionamento: {debugInfo.redirectUrl || 'Aguardando...'}</p>
          {debugInfo.error && <p className="text-red-400">Erro: {debugInfo.error}</p>}
        </div>
      </div>
    </div>
  );
}
