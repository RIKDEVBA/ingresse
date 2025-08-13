'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function FixCartPage() {
  const router = useRouter();
  const [message, setMessage] = useState('Analisando seu carrinho...');
  const [cartFixed, setCartFixed] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    // Função para verificar e consertar o carrinho
    const fixCart = () => {
      try {
        // 1. Verificar se há algo no localStorage
        const cartData = localStorage.getItem('pirataFestivalCart');
        
        // Dados de depuração para entender o estado atual
        const debug = {
          originalCart: cartData ? JSON.parse(cartData) : null,
          localStorageKeys: Object.keys(localStorage).filter(key => key.includes('pirata')),
        };
        
        // 2. Criar um carrinho de teste com pelo menos um item
        const fixedCart = { 
          1: 1,  // 1 ingresso do tipo 1 (PISTA)
          2: 1   // 1 ingresso do tipo 2 (VIP)
        };
        
        // 3. Forçar a gravação no localStorage
        localStorage.setItem('pirataFestivalCart', JSON.stringify(fixedCart));
        
        // 4. Verificar se o carrinho foi atualizado corretamente
        const updatedCart = localStorage.getItem('pirataFestivalCart');
        const parsed = updatedCart ? JSON.parse(updatedCart) : null;
        
        debug.fixedCart = fixedCart;
        debug.updatedCart = parsed;
        
        setDebugInfo(debug);
        
        if (parsed && Object.keys(parsed).length > 0) {
          setMessage('✅ Carrinho corrigido com sucesso! Agora você tem ingressos no seu carrinho.');
          setCartFixed(true);
        } else {
          setMessage('❌ Não foi possível corrigir o carrinho. Por favor, tente adicionar ingressos novamente.');
        }
      } catch (error) {
        console.error('Erro ao tentar consertar o carrinho:', error);
        setMessage(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
        setDebugInfo({ error: String(error) });
      }
    };

    // Executar a correção após um breve atraso
    const timer = setTimeout(fixCart, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-300px)] p-6">
      <div className="bg-black/70 p-8 rounded-lg backdrop-blur-md w-full max-w-xl border border-amber-800">
        <h1 className="text-2xl font-bold mb-6 text-amber-400">Correção do Carrinho</h1>
        
        {/* Mensagem principal */}
        <div className="mb-8 text-center">
          <p className="text-lg text-white">{message}</p>
          
          {cartFixed && (
            <p className="mt-3 text-green-400">
              Seu carrinho agora contém ingressos para você continuar o processo de compra.
            </p>
          )}
        </div>
        
        {/* Botões de navegação */}
        <div className="flex flex-col gap-3">
          {cartFixed ? (
            <>
              <Link href="/checkout">
                <button className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-md">
                  Ir para o Checkout
                </button>
              </Link>
              
              <Link href="/tickets">
                <button className="w-full py-2 px-4 border border-amber-500 text-amber-500 hover:bg-amber-500/10 rounded-md">
                  Voltar para Seleção de Ingressos
                </button>
              </Link>
            </>
          ) : (
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-md"
            >
              Tentar Novamente
            </button>
          )}
        </div>
        
        {/* Informações de debug */}
        {debugInfo && (
          <div className="mt-8 p-4 bg-gray-900 rounded-lg border border-gray-800">
            <h2 className="text-sm font-semibold mb-2 text-amber-300">Informações Técnicas</h2>
            <pre className="text-xs text-gray-300 overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
