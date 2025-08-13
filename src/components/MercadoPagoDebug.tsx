'use client';

import { useState } from 'react';

export default function MercadoPagoDebug() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const testSimplePreference = async () => {
    setIsLoading(true);
    setResult(null);
    setError(null);
    
    try {
      // Criar uma preferência simples para testar a API
      // Usar dados reais do carrinho se disponíveis
      let cartData;
      let customerData;
      
      try {
        // Tentar obter dados reais do localStorage
        const savedCart = localStorage.getItem('pirataFestivalCart');
        const savedCustomer = localStorage.getItem('pirataFestivalCustomer');
        
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);
          const ingressosDisponiveis = [
            { id: 1, title: "INGRESSO PISTA (1º LOTE)", unit_price: 180.00 },
            { id: 2, title: "INGRESSO VIP", unit_price: 250.00 },
            { id: 3, title: "INGRESSO PREMIUM + OPEN BAR", unit_price: 400.00 },
          ];
          
          cartData = Object.entries(parsedCart).map(([id, quantity]) => {
            const ingresso = ingressosDisponiveis.find(ing => ing.id === Number(id));
            if (ingresso && Number(quantity) > 0) {
              return {
                id: `ticket-${id}`,
                title: ingresso.title,
                description: `Ingresso para o evento: ${ingresso.title}`,
                quantity: Number(quantity),
                unit_price: ingresso.unit_price,
                currency_id: "BRL"
              };
            }
            return null;
          }).filter(item => item !== null);
        }
        
        // Se não há carrinho real ou está vazio, usar dados de teste
        if (!cartData || cartData.length === 0) {
          cartData = [{
            id: `test-${Date.now()}`,
            title: "Item de teste",
            description: "Item para testar a integração",
            quantity: 1,
            unit_price: 0.01,
            currency_id: "BRL",
          }];
        }
        
        // Usar dados do cliente se disponíveis, ou dados de teste
        if (savedCustomer) {
          customerData = JSON.parse(savedCustomer);
        } else {
          customerData = {
            nomeCompleto: "Usuário Teste",
            email: "teste@example.com",
            cpf: "12345678909"
          };
        }
      } catch (error) {
        console.error('Erro ao obter dados do carrinho:', error);
        // Em caso de erro, usar dados de teste
        cartData = [{
          id: `test-${Date.now()}`,
          title: "Item de teste (fallback)",
          description: "Item para testar a integração",
          quantity: 1,
          unit_price: 0.01,
          currency_id: "BRL",
        }];
        
        customerData = {
          nomeCompleto: "Usuário Teste",
          email: "teste@example.com",
          cpf: "12345678909"
        };
      }
      
      // Fazer a requisição com os dados obtidos
      const response = await fetch('/api/checkout/create-preference-simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartData,
          payerData: customerData
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar preferência de teste');
      }
      
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Erro desconhecido');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-amber-500 text-black p-2 rounded-md shadow-lg"
        >
          🛠️ Debug MP
        </button>
      ) : (
        <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg shadow-xl w-80">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-amber-400">Mercado Pago Debug</h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
              ✕
            </button>
          </div>
          
          <button 
            onClick={testSimplePreference}
            disabled={isLoading}
            className="w-full bg-amber-500 text-black p-2 rounded-md mb-4 hover:bg-amber-400 transition-colors"
          >
            {isLoading ? 'Testando...' : 'Testar Preferência Simples'}
          </button>
          
          {error && (
            <div className="bg-red-900/50 border border-red-700 p-2 rounded-md mb-4">
              <p className="text-red-400 text-sm">Erro: {error}</p>
            </div>
          )}
          
          {result && (
            <div className="bg-green-900/50 border border-green-700 p-2 rounded-md">
              <p className="text-green-400 text-sm mb-1">Sucesso!</p>
              <p className="text-xs text-green-300 break-all">URL: {result.redirectUrl}</p>
              <div className="mt-2">
                <a 
                  href={result.redirectUrl} 
                  target="_blank"
                  rel="noopener noreferrer" 
                  className="text-xs bg-green-700 hover:bg-green-600 text-white px-2 py-1 rounded-md"
                >
                  Abrir Link
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
