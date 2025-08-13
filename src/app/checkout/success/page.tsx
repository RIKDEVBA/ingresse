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
          
          <h1 className="heading-lg mb-4 animate-fadeIn">PAGAMENTO CONFIRMADO!</h1>
          
          <div className="bg-green-900/30 border border-green-600 rounded-md p-4 mb-6 animate-fadeIn animation-delay-300">
            <p className="text-green-400 font-bold text-xl mb-2">
              Compra realizada com sucesso!
            </p>
            <p className="text-green-200">
              O voucher de acesso ao evento será enviado para o seu e-mail nas próximas horas.
            </p>
          </div>
          
          <p className="text-text-secondary mb-6 animate-fadeIn animation-delay-300">
            Seu pedido <span className="text-primary font-bold">#{orderId || 'XXXX-XXXX'}</span> foi processado com sucesso e já está sendo preparado. Fique atento à sua caixa de entrada.
          </p>
          
          <div className="bg-[#0A0A0A] p-4 mb-8 rounded-lg border border-primary/20 animate-fadeIn animation-delay-300">
            <h3 className="text-primary font-bold mb-2">Informações Importantes:</h3>
            <ul className="text-left text-sm text-text-secondary space-y-2">
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>O voucher será enviado para o e-mail que você informou no cadastro nas próximas horas</span>
              </li>
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Apresente o QR code do voucher na entrada do evento (impresso ou no celular)</span>
              </li>
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Documento com foto é obrigatório para entrada no evento</span>
              </li>
              <li className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Caso não receba o voucher em até 24h, entre em contato conosco</span>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4 animate-fadeIn animation-delay-600">
            <Link href="/" className="btn-primary w-full">
              Voltar para a Página Inicial
            </Link>
            
            <Link href="/" className="btn-outline w-full">
              Voltar para Home
            </Link>
          </div>
          
          <div className="mt-8 pt-6 border-t border-primary/20">
            <p className="text-text-secondary text-sm mb-2">
              Em caso de dúvidas, entre em contato pelo e-mail: <span className="text-primary">contato@pistapirata.com.br</span>
            </p>
            <p className="text-amber-400 text-sm font-bold">
              Obrigado por comprar seu ingresso conosco! Nos vemos no evento!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
