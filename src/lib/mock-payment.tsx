'use client';

import { useState } from 'react';

// Interface para os dados do cartão
interface CardData {
  cardNumber: string;
  cardholderName: string;
  expirationDate: string;
  securityCode: string;
  installments: number;
}

// Interface para o token gerado
interface CardToken {
  id: string;
  firstSixDigits: string;
  lastFourDigits: string;
  expirationMonth: number;
  expirationYear: number;
  cardholderName: string;
}

// Componente de formulário de cartão simulado
export const MockCardForm = ({
  onTokenGenerated,
  onError
}: {
  onTokenGenerated: (token: CardToken) => void;
  onError: (error: Error) => void;
}) => {
  const [cardData, setCardData] = useState<CardData>({
    cardNumber: '',
    cardholderName: '',
    expirationDate: '',
    securityCode: '',
    installments: 1
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCardData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação básica
    if (!cardData.cardNumber || cardData.cardNumber.length < 16) {
      onError(new Error('Número de cartão inválido'));
      return;
    }
    
    if (!cardData.cardholderName) {
      onError(new Error('Nome do titular é obrigatório'));
      return;
    }
    
    if (!cardData.expirationDate || !cardData.expirationDate.includes('/')) {
      onError(new Error('Data de validade inválida'));
      return;
    }
    
    if (!cardData.securityCode || cardData.securityCode.length < 3) {
      onError(new Error('Código de segurança inválido'));
      return;
    }

    // Simula a geração de um token
    const [month, year] = cardData.expirationDate.split('/');
    const token: CardToken = {
      id: `mock_token_${Date.now()}`,
      firstSixDigits: cardData.cardNumber.substring(0, 6),
      lastFourDigits: cardData.cardNumber.substring(cardData.cardNumber.length - 4),
      expirationMonth: parseInt(month, 10),
      expirationYear: parseInt(`20${year}`, 10),
      cardholderName: cardData.cardholderName
    };
    
    // Chama o callback com o token gerado
    onTokenGenerated(token);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-text-primary text-sm font-medium mb-1">
          Número do Cartão
        </label>
        <input
          type="text"
          name="cardNumber"
          value={cardData.cardNumber}
          onChange={handleChange}
          placeholder="0000 0000 0000 0000"
          className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg"
          maxLength={19}
        />
      </div>
      
      <div>
        <label className="block text-text-primary text-sm font-medium mb-1">
          Nome no Cartão
        </label>
        <input
          type="text"
          name="cardholderName"
          value={cardData.cardholderName}
          onChange={handleChange}
          placeholder="Nome como aparece no cartão"
          className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-text-primary text-sm font-medium mb-1">
            Validade
          </label>
          <input
            type="text"
            name="expirationDate"
            value={cardData.expirationDate}
            onChange={handleChange}
            placeholder="MM/AA"
            className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg"
            maxLength={5}
          />
        </div>
        
        <div>
          <label className="block text-text-primary text-sm font-medium mb-1">
            CVV
          </label>
          <input
            type="text"
            name="securityCode"
            value={cardData.securityCode}
            onChange={handleChange}
            placeholder="123"
            className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg"
            maxLength={4}
          />
        </div>
      </div>
      
      <div>
        <label className="block text-text-primary text-sm font-medium mb-1">
          Parcelas
        </label>
        <select
          name="installments"
          value={cardData.installments}
          onChange={handleChange}
          className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg"
        >
          <option value={1}>1x</option>
          <option value={2}>2x</option>
          <option value={3}>3x</option>
          <option value={6}>6x</option>
          <option value={10}>10x</option>
        </select>
      </div>
      
      <div className="pt-4">
        <button
          type="submit"
          className="w-full px-6 py-4 bg-amber-400 text-black font-medium rounded-lg hover:bg-amber-500 transition-colors"
        >
          Finalizar Compra
        </button>
      </div>
    </form>
  );
};

// Função de mock para o cardForm.createCardToken
export const createMockCardToken = async () => {
  // Simula um delay de rede
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    id: `mock_token_${Date.now()}`,
    firstSixDigits: "424242",
    lastFourDigits: "4242",
    expirationMonth: 12,
    expirationYear: 2025,
    cardholderName: "USUARIO TESTE"
  };
};

// Mock da classe MercadoPago
export class MockMercadoPago {
  public options: any;
  
  constructor(publicKey: string, options: any = {}) {
    this.options = options;
    console.log('Mock MercadoPago inicializado com chave:', publicKey);
  }
  
  cardForm(config: any) {
    console.log('Mock cardForm inicializado com config:', config);
    
    return {
      mount: () => {
        console.log('Mock cardForm montado');
        
        // Simula o preenchimento do formulário com dados fictícios
        setTimeout(() => {
          if (config.callbacks?.onFormMounted) {
            config.callbacks.onFormMounted(null);
          }
        }, 500);
      },
      unmount: () => {
        console.log('Mock cardForm desmontado');
      },
      createCardToken: async () => {
        console.log('Criando token do cartão simulado');
        // Simula um delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Retorna um token fictício
        return {
          id: `mock_token_${Date.now()}`,
          first_six_digits: "424242",
          last_four_digits: "4242",
          expiration_month: 12,
          expiration_year: 2025,
          cardholder: {
            name: "USUARIO TESTE",
            identification: {
              type: "CPF",
              number: "12345678909"
            }
          }
        };
      }
    };
  }
}
