'use client';

import { useState } from 'react';
import Image from 'next/image';
import Countdown from './Countdown';

interface MaintenancePageProps {
  title: string;
  message: string;
  targetDate?: string;
  hasPin: boolean;
}

export default function MaintenancePage({ 
  title, 
  message, 
  targetDate, 
  hasPin 
}: MaintenancePageProps) {
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!pin.trim()) {
      setPinError('Por favor, insira o PIN de acesso.');
      return;
    }

    setIsValidating(true);
    setPinError('');
    
    try {
      const response = await fetch('/api/settings/validate-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pin }),
        credentials: 'include' // Importante: Garante que os cookies sejam enviados e recebidos
      });

      const data = await response.json();

      if (response.ok) {
        // Definindo um cookie local adicional como backup
        // Garantindo que é visível no cliente e servidor
        document.cookie = `maintenance-bypass-js=true;path=/;max-age=${60*60*24};SameSite=Lax`;
        
        // Log para confirmar que cookies foram definidos
        console.log('PIN validado - Cookies atuais:', document.cookie);
        
        // Mostrar mensagem de sucesso
        alert('PIN validado com sucesso! Você será redirecionado para o site.');
        
        // Espera um momento para garantir que os cookies foram processados
        setTimeout(() => {
          // Forçar a navegação normal com window.location para garantir que os cookies sejam enviados
          window.location.href = '/?bypass=true&t=' + new Date().getTime();
        }, 500);
      } else {
        setPinError(data.error || 'PIN inválido. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao validar PIN:', error);
      setPinError('Erro ao validar o PIN. Tente novamente.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Background Image */}
      <div className="fixed inset-0 z-0">
        <Image
          src="/images/backgrounds/bg.jpg"
          alt="Background"
          fill
          className="object-cover opacity-15"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 to-background/60"></div>
      </div>
      
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8 relative z-10">
        <div className="w-full max-w-lg mx-auto text-center">
          {/* Logo */}
          <div className="mb-8">
            <img
              src="/images/logo-simbolo.png"
              alt="Pirata Festival"
              width={160}
              height={160}
              className="mx-auto"
            />
          </div>
          
          {/* Título e Mensagem */}
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-white">{title}</h1>
          <p className="text-lg text-text-secondary mb-8">{message}</p>
          
          {/* Countdown Timer (opcional) */}
          {targetDate && (
            <div className="mb-8">
              <Countdown targetDate={targetDate} />
            </div>
          )}
        </div>
      </main>
      
      <footer className="relative z-10 p-4 text-center text-text-secondary text-sm">
        <button
          onClick={() => setShowPinModal(true)}
          className="inline-block mb-2 text-text-secondary/20 hover:text-primary transition-colors duration-300"
          aria-label="Configurações administrativas"
          title="Configurações administrativas"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="w-5 h-5"
          >
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
        <p>© {new Date().getFullYear()} Pirata Festival. Todos os direitos reservados.</p>
      </footer>

      {/* Modal do PIN */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Acesso da Equipe</h2>
            <p className="text-text-secondary mb-4">
              Insira o PIN para acessar o site durante o modo de manutenção.
            </p>
            
            <form onSubmit={handlePinSubmit}>
              <input
                type="text"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Digite o PIN de acesso"
                className="w-full p-3 border border-border rounded-md bg-background text-white mb-2"
                autoFocus
              />
              
              {pinError && (
                <p className="text-red-500 text-sm mb-4">{pinError}</p>
              )}
              
              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="px-4 py-2 text-text-secondary hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                
                <button
                  type="submit"
                  disabled={isValidating}
                  className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors disabled:opacity-70"
                >
                  {isValidating ? 'Validando...' : 'Acessar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
