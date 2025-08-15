// src/hooks/usePaymentFees.ts
import { useState, useEffect } from 'react';

interface PaymentFee {
  type: 'FIXED' | 'PERCENTAGE';
  value: number;
  displayText: string;
}

interface PaymentFees {
  creditCard: PaymentFee;
  pix: PaymentFee;
}

interface PaymentFeeConfig {
  creditCardPercentage: number;
  creditCardFixed: number;
  pixFixed: number;
  feeApplication: 'PER_TICKET' | 'PER_ORDER';
}

interface UsePaymentFeesReturn {
  fees: PaymentFees | null;
  loading: boolean;
  error: string | null;
  calculateCreditCardFee: (baseTotal: number, quantity?: number) => number;
  calculatePixFee: (baseTotal: number, quantity?: number) => number;
  pixFixed: number;
  creditCardPercent: number;
  feeApplication: 'FIXED' | 'PER_TICKET';
  config: PaymentFeeConfig | null;
}

export const usePaymentFees = (): UsePaymentFeesReturn => {
  const [config, setConfig] = useState<PaymentFeeConfig | null>(null);
  const [fees, setFees] = useState<PaymentFees | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFees = async () => {
      try {
        setLoading(true);
        console.log('🔍 Buscando configurações de taxas do banco de dados...');
        
        const response = await fetch('/api/admin/payment-fees');
        const result = await response.json();
        
        if (result.success && result.data) {
          const feeConfig = result.data;
          setConfig(feeConfig);
          
          // Converter para o formato antigo para compatibilidade
          setFees({
            creditCard: {
              type: 'FIXED',
              value: feeConfig.creditCardFixed,
              displayText: `+R$ ${feeConfig.creditCardFixed.toFixed(2)}`
            },
            pix: {
              type: 'FIXED',
              value: feeConfig.pixFixed,
              displayText: `+R$ ${feeConfig.pixFixed.toFixed(2)} taxa fixa`
            }
          });
          
          console.log('✅ Configurações carregadas do banco:', {
            creditCardPercentage: `${feeConfig.creditCardPercentage}%`,
            creditCardFixed: `R$ ${feeConfig.creditCardFixed}`,
            pixFixed: `R$ ${feeConfig.pixFixed}`,
            feeApplication: feeConfig.feeApplication
          });
          
        } else {
          throw new Error(result.error || 'Erro ao carregar taxas');
        }
      } catch (err) {
        console.error('❌ Erro ao buscar taxas do banco, usando valores padrão:', err);
        setError('Erro ao carregar taxas de pagamento, usando valores padrão');
        
        // Usar configuração padrão como fallback
        const defaultConfig: PaymentFeeConfig = {
          creditCardPercentage: 0,
          creditCardFixed: 4.00,
          pixFixed: 1.00,
          feeApplication: 'PER_TICKET'
        };
        
        setConfig(defaultConfig);
        setFees({
          creditCard: {
            type: 'FIXED',
            value: defaultConfig.creditCardFixed,
            displayText: `+R$ ${defaultConfig.creditCardFixed.toFixed(2)}`
          },
          pix: {
            type: 'FIXED',
            value: defaultConfig.pixFixed,
            displayText: `+R$ ${defaultConfig.pixFixed.toFixed(2)} taxa fixa`
          }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFees();
  }, []);

  const calculateCreditCardFee = (baseTotal: number, quantity: number = 1): number => {
    if (!config) return 4.00; // Valor padrão
    
    const percentagePart = baseTotal * (config.creditCardPercentage / 100);
    const fixedPart = config.feeApplication === 'PER_TICKET' 
      ? config.creditCardFixed * quantity 
      : config.creditCardFixed;
    
    return percentagePart + fixedPart;
  };

  const calculatePixFee = (baseTotal: number, quantity: number = 1): number => {
    if (!config) return 1.00; // Valor padrão
    
    return config.feeApplication === 'PER_TICKET' 
      ? config.pixFixed * quantity 
      : config.pixFixed;
  };

  const pixFixed = config?.pixFixed || 1.00;
  const creditCardPercent = config?.creditCardPercentage || 0;
  const feeApplication = config?.feeApplication === 'PER_TICKET' ? 'PER_TICKET' as const : 'FIXED' as const;

  return {
    fees,
    loading,
    error,
    calculateCreditCardFee,
    calculatePixFee,
    pixFixed,
    creditCardPercent,
    feeApplication,
    config
  };
};
