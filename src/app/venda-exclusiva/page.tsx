'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { createEventPlaceholderImageUrl } from '@/lib/placeholder-images';

// Tipo para os ingressos
type Ticket = {
  id: string;
  name: string;
  basePrice: number;
  convenienceFee: number;
  processingFee: number;
  maxInstallments: number;
  quantity: number; // Para o carrinho
};

// Tipo para o carrinho de compras
type Cart = {
  tickets: Ticket[];
  totalBasePrice: number;
  totalFees: number;
  totalAmount: number;
};

export default function VendaExclusiva() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [cart, setCart] = useState<Cart>({
    tickets: [],
    totalBasePrice: 0,
    totalFees: 0,
    totalAmount: 0,
  });

  // Verifica autenticação e carrega dados
  useEffect(() => {
    const token = sessionStorage.getItem('presale_token');
    
    if (!token) {
      router.push('/acesso-exclusivo');
      return;
    }

    // Decodifica o token para obter o nome do usuário (simulado)
    // Em produção, isso seria validado pela API
    setUserName('Usuário Pré-Venda');
    setIsAuthenticated(true);

    // Simula carregamento de ingressos do backend
    const mockTickets = [
      {
        id: '1',
        name: 'INGRESSO PISTA - PRÉ-VENDA',
        basePrice: 80.00,
        convenienceFee: 8.00,
        processingFee: 2.00,
        maxInstallments: 3,
        quantity: 0
      },
      {
        id: '2',
        name: 'INGRESSO VIP - PRÉ-VENDA',
        basePrice: 140.00,
        convenienceFee: 14.00,
        processingFee: 3.50,
        maxInstallments: 6,
        quantity: 0
      }
    ];

    setTickets(mockTickets);
    setLoading(false);
  }, [router]);

  // Adiciona um ingresso ao carrinho
  const addTicket = (ticket: Ticket) => {
    const updatedCart = { ...cart };
    const ticketIndex = updatedCart.tickets.findIndex(t => t.id === ticket.id);
    
    if (ticketIndex > -1) {
      // Incrementa a quantidade se o ingresso já estiver no carrinho
      updatedCart.tickets[ticketIndex].quantity += 1;
    } else {
      // Adiciona novo ingresso com quantidade 1
      updatedCart.tickets.push({ ...ticket, quantity: 1 });
    }
    
    // Recalcula totais
    calculateCartTotals(updatedCart);
    setCart(updatedCart);
  };

  // Remove um ingresso do carrinho
  const removeTicket = (ticket: Ticket) => {
    const updatedCart = { ...cart };
    const ticketIndex = updatedCart.tickets.findIndex(t => t.id === ticket.id);
    
    if (ticketIndex > -1) {
      if (updatedCart.tickets[ticketIndex].quantity > 1) {
        // Decrementa a quantidade
        updatedCart.tickets[ticketIndex].quantity -= 1;
      } else {
        // Remove o ingresso do carrinho
        updatedCart.tickets.splice(ticketIndex, 1);
      }
      
      // Recalcula totais
      calculateCartTotals(updatedCart);
      setCart(updatedCart);
    }
  };

  // Calcula os totais do carrinho
  const calculateCartTotals = (cart: Cart) => {
    let totalBasePrice = 0;
    let totalFees = 0;
    
    cart.tickets.forEach(ticket => {
      totalBasePrice += ticket.basePrice * ticket.quantity;
      totalFees += (ticket.convenienceFee + ticket.processingFee) * ticket.quantity;
    });
    
    cart.totalBasePrice = totalBasePrice;
    cart.totalFees = totalFees;
    cart.totalAmount = totalBasePrice + totalFees;
  };

  // Formata valor para reais
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(value);
  };

  // Redireciona para o checkout
  const goToCheckout = () => {
    // Salva o carrinho no sessionStorage
    sessionStorage.setItem('cart', JSON.stringify(cart));
    router.push('/checkout');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-primary">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Não renderiza nada, o usuário será redirecionado pelo useEffect
  }

  return (
    <>
      {/* Banner da Pré-venda */}
      <div className="bg-primary/10 py-4 border-b border-primary/20">
        <div className="container mx-auto px-4">
          <p className="text-center text-primary font-medium">
            <span className="bg-primary text-background px-2 py-1 rounded-md mr-2">PRÉ-VENDA EXCLUSIVA</span>
            Olá, {userName}! Você tem acesso à compra antecipada de ingressos.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="mb-12">
          <h1 className="heading-lg text-center mb-4">INGRESSOS PRÉ-VENDA</h1>
          <p className="text-text-secondary text-center max-w-2xl mx-auto">
            Você está na pré-venda exclusiva para o nosso próximo evento. 
            Aproveite para garantir seu ingresso antes que a venda geral seja aberta.
          </p>
        </div>

        {/* Event Banner */}
        <div className="relative h-64 md:h-80 rounded-xl overflow-hidden mb-16">
          <div className="absolute inset-0 bg-black/50 z-10"></div>
          <Image
            src={createEventPlaceholderImageUrl('TECHNO NIGHT - PRE VENDA EXCLUSIVA')}
            alt="TECHNO NIGHT"
            fill
            style={{ objectFit: 'cover' }}
          />
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="text-center">
              <h2 className="heading-xl text-white mb-2">TECHNO NIGHT</h2>
              <p className="text-lg text-text-primary">10 de Setembro, 2025 • Casa do Mancha, São Paulo</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Tickets */}
            <div className="space-y-6">
              {tickets.map(ticket => {
                // Encontra o ingresso no carrinho se existir
                const cartTicket = cart.tickets.find(t => t.id === ticket.id);
                const quantity = cartTicket?.quantity || 0;
                
                return (
                  <div key={ticket.id} className="card">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="heading-md text-primary mb-2">{ticket.name}</h3>
                        <p className="text-text-secondary mb-1">
                          {formatCurrency(ticket.basePrice)} + {formatCurrency(ticket.convenienceFee + ticket.processingFee)} (taxas)
                        </p>
                        <p className="text-sm text-text-secondary">
                          Em até {ticket.maxInstallments}x de {formatCurrency((ticket.basePrice + ticket.convenienceFee + ticket.processingFee) / ticket.maxInstallments)} sem juros
                        </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => removeTicket(ticket)}
                          disabled={quantity === 0}
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            quantity === 0 ? 'bg-surface/50 text-text-secondary' : 'bg-primary/20 text-primary hover:bg-primary/30'
                          }`}
                        >
                          -
                        </button>
                        <span className="text-text-primary font-medium">{quantity}</span>
                        <button
                          onClick={() => addTicket(ticket)}
                          className="w-8 h-8 rounded-full bg-primary/20 text-primary hover:bg-primary/30 flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h3 className="heading-md mb-6">RESUMO DO PEDIDO</h3>
              
              {cart.tickets.length > 0 ? (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.tickets.map(ticket => (
                      <div key={ticket.id} className="flex justify-between">
                        <div>
                          <p className="text-text-primary">{ticket.name}</p>
                          <p className="text-text-secondary text-sm">{ticket.quantity}x {formatCurrency(ticket.basePrice + ticket.convenienceFee + ticket.processingFee)}</p>
                        </div>
                        <p className="text-text-primary">
                          {formatCurrency((ticket.basePrice + ticket.convenienceFee + ticket.processingFee) * ticket.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-primary/10 pt-4 mb-6">
                    <div className="flex justify-between mb-2">
                      <p className="text-text-secondary">Subtotal:</p>
                      <p className="text-text-primary">{formatCurrency(cart.totalBasePrice)}</p>
                    </div>
                    <div className="flex justify-between mb-4">
                      <p className="text-text-secondary">Taxas:</p>
                      <p className="text-text-primary">{formatCurrency(cart.totalFees)}</p>
                    </div>
                    <div className="flex justify-between font-medium">
                      <p className="text-text-primary">Total:</p>
                      <p className="text-primary text-xl">{formatCurrency(cart.totalAmount)}</p>
                    </div>
                  </div>
                  
                  <button onClick={goToCheckout} className="btn-primary w-full">
                    Finalizar Pedido
                  </button>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-text-secondary mb-4">Seu carrinho está vazio</p>
                  <p className="text-text-secondary text-sm">
                    Adicione ingressos ao seu carrinho para continuar com a compra
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
