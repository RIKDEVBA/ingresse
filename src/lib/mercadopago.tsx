'use client';

import { useEffect, useState, ReactNode } from 'react';
import Script from 'next/script';
import { mercadoPagoService } from './services/mercadopago-service';

// Definição de tipos para o Mercado Pago
declare global {
  interface Window {
    MercadoPago: any;
    mercadoPagoInstance: any;
  }
}

interface MercadoPagoProviderProps {
  children: ReactNode;
}

// Cliente dinâmico para o Mercado Pago
const MercadoPagoProvider = ({ children }: MercadoPagoProviderProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publicKey, setPublicKey] = useState<string>('');
  
  // Buscar a chave do serviço de configuração
  useEffect(() => {
    const loadConfig = async () => {
      const config = await mercadoPagoService.getConfig();
      
      if (config && config.publicKey) {
        setPublicKey(config.publicKey);
      } else {
        // Fallback para a chave do ambiente ou uma chave de teste
        setPublicKey(process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY || 'TEST-13425c75-7734-427e-a5f9-7f8f4792bee4');
      }
    };
    
    loadConfig();
  }, []);

  useEffect(() => {
    // Só carrega o SDK quando tivermos uma chave pública válida
    if (!publicKey) return;
    
    // Carrega o SDK do Mercado Pago
    if (typeof window !== 'undefined' && !window.mercadoPagoInstance) {
      setIsLoading(true);
      setError(null);
      
      try {
        const script = document.createElement('script');
        script.src = "https://sdk.mercadopago.com/js/v2";
        script.async = true;
        
        script.onload = () => {
          try {
            if (window.MercadoPago) {
              // Inicializa o Mercado Pago com a locale correta
              window.mercadoPagoInstance = new window.MercadoPago(publicKey, { 
                locale: 'pt-BR'
              });
              
              console.log('Mercado Pago SDK carregado com sucesso!');
              setIsLoading(false);
            } else {
              throw new Error('SDK do Mercado Pago não foi carregado corretamente');
            }
          } catch (err: any) {
            console.error('Erro ao inicializar Mercado Pago:', err);
            setError(`Erro ao inicializar pagamento: ${err.message}`);
            setIsLoading(false);
          }
        };
        
        script.onerror = (e) => {
          console.error('Erro ao carregar script do Mercado Pago:', e);
          setError('Não foi possível carregar o serviço de pagamento');
          setIsLoading(false);
        };
        
        document.body.appendChild(script);
        
        return () => {
          if (document.body.contains(script)) {
            document.body.removeChild(script);
          }
        };
      } catch (err: any) {
        console.error('Erro ao inicializar MercadoPago:', err);
        setError(err.message);
        setIsLoading(false);
      }
    } else if (window.mercadoPagoInstance) {
      // Se a instância já existe, marque como carregado
      setIsLoading(false);
    }
  }, [publicKey]);

  // Em caso de erro, mostra uma mensagem amigável
  if (error) {
    return (
      <>
        <div className="bg-red-800/30 border border-red-700 p-4 rounded-lg my-4">
          <p className="text-red-200 font-medium">
            Erro ao carregar serviço de pagamento: {error}
          </p>
          <p className="text-red-300 text-sm mt-2">
            Por favor, tente novamente mais tarde ou entre em contato com o suporte.
          </p>
        </div>
        {/* Renderiza as crianças mesmo com erro para que a página seja utilizável */}
        {children}
      </>
    );
  }

  return (
    <>
      {isLoading && (
        <div className="bg-amber-800/30 border border-amber-700 p-4 rounded-lg my-4">
          <p className="text-amber-200 font-medium flex items-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Carregando serviço de pagamento...
          </p>
        </div>
      )}
      {children}
    </>
  );
};

export default MercadoPagoProvider;
