'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutGuide() {
  const [isOpen, setIsOpen] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  
  const steps = [
    {
      title: "Preencha seus dados",
      description: "Complete todos os campos com seus dados pessoais. Estas informações são necessárias para a emissão do ingresso."
    },
    {
      title: "Escolha o método de pagamento",
      description: "Selecione entre cartão de crédito ou PIX para efetuar o pagamento dos seus ingressos."
    },
    {
      title: "Confirme seu pedido",
      description: "Verifique se todos os detalhes estão corretos e finalize seu pedido com segurança."
    }
  ];
  
  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsOpen(false);
    }
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const handleClose = () => {
    setIsOpen(false);
  };
  
  // Só mostra o guia uma vez por sessão
  useEffect(() => {
    const hasSeenCheckoutGuide = sessionStorage.getItem('hasSeenCheckoutGuide');
    if (hasSeenCheckoutGuide) {
      setIsOpen(false);
    } else {
      sessionStorage.setItem('hasSeenCheckoutGuide', 'true');
    }
  }, []);
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center backdrop-blur-sm">
      <div className="bg-surface rounded-xl p-6 max-w-md mx-4 animate-fadeIn">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-primary">
            Guia de Checkout - Passo {currentStep + 1} de {steps.length}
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
            {currentStep < steps.length - 1 ? 'Próximo' : 'Começar'}
          </button>
        </div>
      </div>
    </div>
  );
}
