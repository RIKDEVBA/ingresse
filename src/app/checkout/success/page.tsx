'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutSuccess() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams?.get('orderId');
  const [showConfetti, setShowConfetti] = useState(true);

  // Removido o redirecionamento automático

  // Limpa o carrinho após compra bem-sucedida
  useEffect(() => {
    sessionStorage.removeItem('cart');
    sessionStorage.removeItem('presale_token');
    
    // Esconde confetti após 8 segundos
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 8000);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="container mx-auto px-4 py-16 relative">
      {showConfetti && (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="confetti-container">
            {Array.from({ length: 100 }).map((_, i) => (
              <div 
                key={i} 
                className="confetti"
                style={{
                  left: `${Math.random() * 100}%`,
                  width: `${Math.random() * 10 + 5}px`,
                  height: `${Math.random() * 10 + 5}px`,
                  background: ['#ffdb88', '#84ffc7', '#ff88a6', '#88a9ff'][Math.floor(Math.random() * 4)],
                  animation: `fall ${Math.random() * 3 + 2}s linear infinite`,
                  animationDelay: `${Math.random() * 3}s`
                }}
              />
            ))}
          </div>
        </div>
      )}
      
      <div className="max-w-xl mx-auto relative z-10">
        <div className="card text-center bg-[#1A1A1A]/90">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 text-primary mb-6 animate-zoomIn">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-12 h-12">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="heading-lg mb-4 animate-fadeIn">PEDIDO CONFIRMADO!</h1>
          
          <p className="text-text-secondary mb-6 animate-fadeIn animation-delay-300">
            Seu pedido <span className="text-primary font-bold">#{orderId}</span> foi processado com sucesso. Em breve você receberá um e-mail com seu ingresso e informações adicionais.
          </p>
          
          <div className="bg-[#0A0A0A] p-4 mb-8 rounded-lg border border-primary/20 animate-fadeIn animation-delay-300">
            <h3 className="text-primary font-bold mb-2">Lembre-se:</h3>
            <ul className="text-left text-sm text-text-secondary space-y-2">
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>O ingresso será enviado para o e-mail informado no cadastro</span>
              </li>
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Apresente o QR code na entrada do evento, impresso ou no celular</span>
              </li>
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Documento com foto obrigatório para entrada no evento</span>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4 animate-fadeIn animation-delay-600">
            <Link href="/" className="btn-primary w-full">
              Voltar para a Página Inicial
            </Link>
            
            <Link href="/ingressos" className="btn-outline w-full">
              Ver Mais Ingressos
            </Link>
          </div>
          
          <div className="mt-8 pt-6 border-t border-primary/20">
            <p className="text-text-secondary text-sm">
              Em caso de dúvidas, entre em contato pelo e-mail: <span className="text-primary">contato@pistapirata.com.br</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
