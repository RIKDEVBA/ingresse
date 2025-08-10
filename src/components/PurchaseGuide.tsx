'use client';

import { useState, useEffect } from 'react';

type Step = {
  title: string;
  description: string;
  target: string;
  position: 'top' | 'bottom' | 'left' | 'right';
};

export default function PurchaseGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showButton, setShowButton] = useState(true);

  const steps: Step[] = [
    {
      title: "Selecione seu ingresso",
      description: "Escolha o tipo de ingresso que deseja comprar e clique no botão + para adicionar ao carrinho.",
      target: ".card:first-of-type .items-center button:last-child",
      position: "bottom"
    },
    {
      title: "Verifique o resumo",
      description: "Confira os ingressos selecionados e o valor total no resumo do pedido.",
      target: ".sticky",
      position: "left"
    },
    {
      title: "Finalize o pedido",
      description: "Clique em 'Finalizar Pedido' para prosseguir para o checkout.",
      target: ".btn-primary",
      position: "top"
    },
    {
      title: "Preencha seus dados",
      description: "Na próxima tela, você precisará preencher seus dados pessoais para continuar.",
      target: "body",
      position: "top"
    },
    {
      title: "Escolha a forma de pagamento",
      description: "Selecione sua forma de pagamento preferida: cartão de crédito ou PIX.",
      target: "body",
      position: "top"
    }
  ];

  useEffect(() => {
    // Verificar se é a primeira visita à página de ingressos
    const hasVisited = localStorage.getItem('hasVisitedTicketPage');
    
    if (!hasVisited) {
      setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem('hasVisitedTicketPage', 'true');
      }, 1500); // Dar tempo para a página carregar completamente
    }
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      
      // Localizar o elemento alvo para este passo e rolar até ele
      const targetElement = document.querySelector(steps[currentStep + 1].target);
      if (targetElement && steps[currentStep + 1].target !== 'body') {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      setIsOpen(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      
      // Localizar o elemento alvo para este passo e rolar até ele
      const targetElement = document.querySelector(steps[currentStep - 1].target);
      if (targetElement && steps[currentStep - 1].target !== 'body') {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleOpen = () => {
    setCurrentStep(0);
    setIsOpen(true);
    
    // Localizar o elemento alvo para o primeiro passo e rolar até ele
    const targetElement = document.querySelector(steps[0].target);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  useEffect(() => {
    // Adicionar highlight ao elemento alvo do passo atual
    if (isOpen && steps[currentStep].target !== 'body') {
      const targetElement = document.querySelector(steps[currentStep].target);
      if (targetElement) {
        targetElement.classList.add('guide-highlight');
        
        return () => {
          targetElement.classList.remove('guide-highlight');
        };
      }
    }
  }, [currentStep, isOpen, steps]);

  if (!showButton && !isOpen) return null;

  return (
    <>
      {/* Guia flutuante */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-surface rounded-xl p-6 max-w-md mx-4 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">
                Guia de Compra - Passo {currentStep + 1} de {steps.length}
              </h3>
              <button 
                onClick={handleClose}
                className="text-text-secondary hover:text-text-primary"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-white mb-2">{steps[currentStep].title}</h4>
              <p className="text-text-secondary">{steps[currentStep].description}</p>
            </div>
            
            <div className="flex justify-between">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className={`px-4 py-2 rounded ${
                  currentStep === 0 
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                    : 'bg-primary/20 text-primary hover:bg-primary/30'
                }`}
              >
                Anterior
              </button>
              
              <button
                onClick={handleNext}
                className="px-4 py-2 rounded bg-primary text-black font-medium hover:bg-primary/90"
              >
                {currentStep < steps.length - 1 ? 'Próximo' : 'Concluir'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Botão flutuante para abrir o guia */}
      {!isOpen && showButton && (
        <button
          onClick={handleOpen}
          className="fixed bottom-8 right-8 z-40 bg-primary text-black rounded-full p-4 shadow-lg hover:bg-primary/90 transition-all animate-bounce"
          title="Guia de Compra"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}
    </>
  );
}
