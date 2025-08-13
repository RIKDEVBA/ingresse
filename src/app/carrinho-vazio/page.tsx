'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CarrinhoVazioPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  // Redirecionar para a página de ingressos após 5 segundos
  useEffect(() => {
    if (countdown <= 0) {
      router.push('/tickets');
      return;
    }
    
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [countdown, router]);

  // Função para ir diretamente para a página de ingressos
  const goToTickets = () => {
    router.push('/tickets');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-300px)] px-4">
      <div className="bg-black/70 p-8 rounded-lg backdrop-blur-md text-center max-w-md w-full border border-gray-800">
        <div className="relative">
          <svg 
            className="w-16 h-16 mx-auto text-amber-400 mb-4" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" 
            />
          </svg>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-black font-bold text-sm">
            0
          </div>
        </div>
        
        <h1 className="text-2xl font-bold mb-4">Seu carrinho está vazio</h1>
        <p className="text-gray-300 mb-6">
          Você precisa adicionar pelo menos um ingresso ao carrinho para continuar com a compra.
        </p>
        
        <div className="text-sm text-amber-400 mb-6 font-medium">
          Redirecionando para a seleção de ingressos em {countdown} segundos...
        </div>
        
        <Link href="/tickets" onClick={goToTickets}>
          <button className="bg-amber-500 hover:bg-amber-600 transition-colors text-black font-semibold py-3 px-6 rounded-md w-full">
            Ir para seleção de ingressos agora
          </button>
        </Link>
      </div>
    </div>
  );
}
