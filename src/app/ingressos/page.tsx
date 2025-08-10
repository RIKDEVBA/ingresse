'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

export default function Ingressos() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [cart, setCart] = useState<Cart>({
    tickets: [],
    totalBasePrice: 0,
    totalFees: 0,
    totalAmount: 0,
  });

  // Carrega os ingressos
  useEffect(() => {
    // Simulação de carregamento de ingressos do backend
    const mockTickets = [
      {
        id: '1',
        name: 'INGRESSO PISTA (1º LOTE)',
        basePrice: 180.00,
        convenienceFee: 18.00,
        processingFee: 4.50,
        maxInstallments: 6,
        quantity: 0
      },
      {
        id: '2',
        name: 'INGRESSO VIP',
        basePrice: 350.00,
        convenienceFee: 35.00,
        processingFee: 8.75,
        maxInstallments: 10,
        quantity: 0
      },
      {
        id: '3',
        name: 'INGRESSO PREMIUM + OPEN BAR',
        basePrice: 650.00,
        convenienceFee: 65.00,
        processingFee: 16.25,
        maxInstallments: 12,
        quantity: 0
      }
    ];

    setTickets(mockTickets);
    setLoading(false);
  }, []);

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

  const calculateTotal = () => {
    return cart.totalAmount;
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8 md:py-12">

        {/* Event Banner */}
        <div className="relative h-64 md:h-80 rounded-xl overflow-hidden mb-8">
          <div className="absolute inset-0 bg-black/70 z-10"></div>
          <Image
            src="/images/slides/1.webp"
            alt="PIRATA FESTIVAL"
            fill
            style={{ objectFit: 'cover' }}
            priority
          />
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="text-center">
              <h2 className="heading-xl text-white mb-2">PIRATA FESTIVAL</h2>
              <p className="text-lg text-text-primary">31 de Agosto, 2025 • Arena Conexão Ancestral, São Paulo</p>
            </div>
          </div>
        </div>

        {/* Mobile tickets section (visible only on small screens) */}
        <div className="block lg:hidden mb-8">
          <h3 className="heading-md mb-4">INGRESSOS</h3>
          <p className="text-amber-500 text-sm font-medium mb-3">Últimos ingressos!</p>
          
          <div className="space-y-4">
            {tickets.map(ticket => {
              // Encontra o ingresso no carrinho se existir
              const cartTicket = cart.tickets.find(t => t.id === ticket.id);
              const quantity = cartTicket?.quantity || 0;
              const totalPrice = ticket.basePrice + ticket.convenienceFee + ticket.processingFee;
              
              return (
                <div key={ticket.id} className="card border-l-4 border-l-primary">
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <h4 className="text-primary font-medium">{ticket.name}</h4>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-text-primary font-medium">
                          {formatCurrency(ticket.basePrice)} <span className="text-xs text-text-secondary font-normal">(+{formatCurrency(ticket.convenienceFee + ticket.processingFee)} taxa)</span>
                        </p>
                      </div>
                      <p className="text-xs text-text-secondary mt-1">
                        Em até {ticket.maxInstallments}x de {formatCurrency(totalPrice / ticket.maxInstallments)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 ml-2">
                      <button
                        onClick={() => removeTicket(ticket)}
                        disabled={quantity === 0}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                          quantity === 0 ? 'border-gray-300 text-gray-300 cursor-not-allowed' : 'border-primary text-primary hover:bg-primary/10'
                        }`}
                      >
                        <span className="text-lg leading-none">-</span>
                      </button>
                      <span className="text-text-primary font-medium w-5 text-center">{quantity}</span>
                      <button
                        onClick={() => addTicket(ticket)}
                        className="w-8 h-8 rounded-full border border-primary text-primary hover:bg-primary/10 flex items-center justify-center"
                      >
                        <span className="text-lg leading-none">+</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Descrição do evento */}
            <div className="mb-8">
              <h3 className="heading-md mb-4">DESCRIÇÃO DO EVENTO</h3>
              <div className="card mb-6">
                <p className="text-text-secondary mb-4">
                  Prepare-se para a maior conexão ancestral do Brasil! O Pirata Festival traz 24h de música e cultura em uma experiência única e imersiva.
                </p>
                <p className="text-text-secondary mb-4">
                  Atrações confirmadas incluem os maiores nomes da música eletrônica mundial em um ambiente único com decorações, instalações artísticas e muito mais.
                </p>
                <p className="text-text-secondary">
                  Não perca essa experiência incrível que vai transformar sua conexão com a música e a cultura.
                </p>
              </div>
            </div>
            
            {/* Informações adicionais */}
            {/* Informações do evento */}
            <div className="space-y-8">
              <div>
                <h3 className="heading-md mb-4">INFORMAÇÕES DO EVENTO</h3>
                <div className="card">
                  <div className="space-y-6">
                    <div className="flex items-start">
                      <div className="mr-4 text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-text-primary font-medium">Data e Hora</h4>
                        <p className="text-text-secondary">31 de Agosto, 2025 • 16:00 - 16:00 (24h)</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="mr-4 text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-text-primary font-medium">Local</h4>
                        <p className="text-text-secondary">Arena Conexão Ancestral</p>
                        <p className="text-text-secondary">Rodovia dos Imigrantes, km 25 - São Paulo, SP</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="mr-4 text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-text-primary font-medium">Observações</h4>
                        <p className="text-text-secondary mb-2">• Evento para maiores de 18 anos. Apresentação de documento oficial com foto obrigatória.</p>
                        <p className="text-text-secondary mb-2">• É proibido entrar com bebidas, alimentos, objetos cortantes ou substâncias ilícitas.</p>
                        <p className="text-text-secondary">• Não é permitido reentrada após saída do evento.</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="mr-4 text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-text-primary font-medium">Atrações</h4>
                        <p className="text-text-secondary mb-2">• Ame (Live) • DJ Patife • Victor Lou • Mila Journée</p>
                        <p className="text-text-secondary mb-2">• Shapeless • Valentina Luz • DJ Marky • Fran Bortolossi</p>
                        <p className="text-text-secondary">• Gabe • Chapeleiro • Kohen • KVSH • +30 artistas</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Política do evento */}
              <div>
                <h3 className="heading-md mb-4">POLÍTICA DO EVENTO</h3>
                <div className="card">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-text-primary font-medium mb-2">Cancelamento de pedidos</h4>
                      <p className="text-text-secondary text-sm mb-2">
                        Cancelamentos de pedidos serão aceitos até 7 dias após a compra, desde que a solicitação seja
                        enviada até 48 horas antes do início do evento.
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="text-text-primary font-medium mb-2">Edição de participantes</h4>
                      <p className="text-text-secondary text-sm">
                        Você poderá editar o participante de um ingresso apenas uma vez. Essa opção ficará disponível
                        até 24 horas antes do início do evento.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Organizador */}
              <div>
                <h3 className="heading-md mb-4">ORGANIZAÇÃO</h3>
                <div className="card flex items-center">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-lg font-bold text-gray-600">PF</span>
                  </div>
                  <div>
                    <h4 className="text-text-primary font-medium">Pirata Festival Produções</h4>
                    <p className="text-text-secondary text-sm">Produzindo as melhores experiências em música eletrônica desde 2018</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Sidebar: Tickets + Cart Summary */}
          <div className="lg:col-span-1 relative">
            {/* Tickets Selection - visible only on desktop */}
            <div className="hidden lg:block card shadow-md mb-6">
              <h3 className="heading-md mb-4">INGRESSOS</h3>
              <p className="text-amber-500 text-sm font-medium mb-3">Últimos ingressos!</p>
              
              <div className="space-y-5">
                {tickets.map(ticket => {
                  // Encontra o ingresso no carrinho se existir
                  const cartTicket = cart.tickets.find(t => t.id === ticket.id);
                  const quantity = cartTicket?.quantity || 0;
                  const totalPrice = ticket.basePrice + ticket.convenienceFee + ticket.processingFee;
                  
                  return (
                    <div key={ticket.id} className="pb-4 border-b border-gray-200 last:border-0">
                      <div className="mb-2">
                        <h4 className="text-primary font-medium">{ticket.name}</h4>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-text-primary font-medium">
                            {formatCurrency(ticket.basePrice)} <span className="text-xs text-text-secondary font-normal">(+{formatCurrency(ticket.convenienceFee + ticket.processingFee)} taxa)</span>
                          </p>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => removeTicket(ticket)}
                              disabled={quantity === 0}
                              className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                                quantity === 0 ? 'border-gray-300 text-gray-300 cursor-not-allowed' : 'border-primary text-primary hover:bg-primary/10'
                              }`}
                            >
                              <span className="text-lg leading-none">-</span>
                            </button>
                            <span className="text-text-primary font-medium w-5 text-center">{quantity}</span>
                            <button
                              onClick={() => addTicket(ticket)}
                              className="w-7 h-7 rounded-full border border-primary text-primary hover:bg-primary/10 flex items-center justify-center"
                            >
                              <span className="text-lg leading-none">+</span>
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-text-secondary mt-1">
                          Em até {ticket.maxInstallments}x de {formatCurrency(totalPrice / ticket.maxInstallments)} • Vendas até 30/08/2025
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cart Summary */}
            <div className="card shadow-md sticky top-24">
              <h3 className="heading-md mb-4">Resumo da compra</h3>
              
              {cart.tickets.length === 0 ? (
                <div className="text-center py-4">
                  <div className="flex justify-center mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-text-secondary opacity-60">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <p className="text-text-secondary">Seu carrinho está vazio</p>
                </div>
              ) : (
                <>
                  {/* Ticket items */}
                  <div className="space-y-3 mb-4">
                    {cart.tickets.map(item => {
                      const ticket = tickets.find(t => t.id === item.id)!;
                      const itemTotal = ticket.basePrice * item.quantity;
                      const taxesTotal = (ticket.convenienceFee + ticket.processingFee) * item.quantity;
                      
                      return (
                        <div key={item.id} className="pb-3 border-b border-gray-200 last:border-0">
                          <div className="flex justify-between items-start mb-1">
                            <p className="text-sm text-text-primary font-medium">{ticket.name} <span className="text-text-secondary font-normal">({item.quantity}x)</span></p>
                            <p className="text-sm text-text-primary font-medium">
                              {formatCurrency(itemTotal + taxesTotal)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Total */}
                  <div className="border-t border-gray-200 pt-3 mb-4">
                    <div className="flex justify-between items-center">
                      <p className="text-text-primary font-medium">Total</p>
                      <p className="text-lg text-primary font-bold">{formatCurrency(cart.totalAmount)}</p>
                    </div>
                    <p className="text-xs text-text-secondary text-right">
                      em até 12x de {formatCurrency(cart.totalAmount / 12)} sem juros
                    </p>
                  </div>
                  
                  {/* Checkout button */}
                  <button onClick={goToCheckout} className="btn-primary w-full py-3 text-base font-medium">
                    Finalizar Pedido
                  </button>
                </>
              )}
              
              <div className="mt-4 pt-3 border-t border-gray-200 text-center">
                <p className="text-xs text-text-secondary">Pagamento 100% seguro</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
