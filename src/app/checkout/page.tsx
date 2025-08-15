'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import MercadoPagoDebug from '@/components/MercadoPagoDebug';
import Cookies from 'js-cookie';
import { PROMOTER_COOKIE_KEY } from '@/components/PromoterTracker';
import { trackMetaEvent, trackGtagEvent } from '@/lib/tracking-events';
import { usePaymentFees } from '@/hooks/usePaymentFees';

export default function CheckoutPage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  
  // Verificar se estamos no cliente
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Se não estamos no cliente, mostrar um carregando
  if (!isClient) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-[#1A1A1A]/60 rounded"></div>
          <div className="h-32 bg-[#1A1A1A]/60 rounded"></div>
          <div className="h-24 bg-[#1A1A1A]/60 rounded"></div>
          <div className="h-12 bg-[#1A1A1A]/60 rounded"></div>
        </div>
      </div>
    );
  }
  
  const { cartItems, total, customerInfo, setCustomerInfo, getCartForApi, clearCart, isLoaded } = useCart();
  const { fees, loading: feesLoading, calculateCreditCardFee, calculatePixFee, pixFixed, feeApplication } = usePaymentFees();
  
  // Calcular valor base total (mesma lógica da página de tickets)
  const getBaseTotal = () => {
    return cartItems.reduce((sum, item) => {
      return sum + ((item.basePrice || 50) * item.quantity);
    }, 0);
  };

  const [formErrors, setFormErrors] = useState({ nomeCompleto: '', email: '', cpf: '', celular: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [reservationExpiry, setReservationExpiry] = useState<Date | null>(null);

  // Efeito apenas para verificar o carrinho e mostrar eventos de analytics - sem criar preferência
  useEffect(() => {
    // Verificar se estamos no cliente
    if (typeof window === 'undefined') return;
    
    // Verificar se o contexto foi carregado
    if (!isLoaded) return;
    
    // Se o carrinho estiver vazio, redirecionar para a página de tickets
    if (cartItems.length === 0 && localStorage.getItem('redirectingToPayment') !== 'true') {
      console.log('[Checkout] Carrinho vazio, redirecionando para seleção de ingressos');
      router.replace('/tickets');
      return;
    }
    
    console.log('[Checkout] Carrinho tem itens:', cartItems);
    
    // Disparar evento de InitiateCheckout quando a página de checkout carrega com itens
    trackMetaEvent('InitiateCheckout', {
      content_category: 'tickets',
      contents: cartItems.map(item => ({
        id: item.id,
        quantity: item.quantity,
        item_price: item.unit_price,
      })),
      value: total,
      currency: 'BRL',
      num_items: cartItems.reduce((sum, item) => sum + item.quantity, 0),
    });
    
    // Disparar evento para o Google Analytics
    trackGtagEvent('begin_checkout', {
      items: cartItems.map(item => ({
        id: item.id,
        name: item.title || '',
        category: 'tickets',
        quantity: item.quantity,
        price: item.unit_price,
      })),
      value: total,
      currency: 'BRL',
    });
    
    // Indicar que a página está pronta
    console.log('[Checkout] Página de checkout carregada e pronta');
    
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems, router, isLoaded, total]);
  
  // Função para criar a reserva de ingressos
  const createTicketReservation = async () => {
    try {
      // Preparar dados dos tickets para a reserva
      const ticketsToReserve = cartItems.map(item => {
        // Extrair o ID do ticket do formato "lotId-ticketId" ou usar o ID direto se não tiver hífen
        let ticketTypeId = item.id;
        if (item.id.includes('-')) {
          ticketTypeId = item.id.split('-')[1];
        }
        
        console.log(`[Checkout] Reservando ingresso: ${ticketTypeId}, quantidade: ${item.quantity}`);
        
        return {
          ticketTypeId,
          quantity: item.quantity
        };
      });
      
      const response = await fetch('/api/checkout/reserve-tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tickets: ticketsToReserve })
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Não foi possível reservar os ingressos');
      }
      
      // Armazenar o ID da reserva e a expiração
      setReservationId(data.reservationId);
      setReservationExpiry(new Date(data.expiresAt));
      
      console.log('[Checkout] Reserva criada:', data);
      
      // Configurar timer para avisar quando a reserva estiver prestes a expirar
      const expiryTime = new Date(data.expiresAt).getTime();
      const warningTime = expiryTime - (2 * 60 * 1000); // 2 minutos antes de expirar
      
      const now = new Date().getTime();
      const timeUntilWarning = warningTime - now;
      
      if (timeUntilWarning > 0) {
        setTimeout(() => {
          alert(`Atenção! Sua reserva expira em 2 minutos. Por favor, conclua sua compra para garantir seus ingressos.`);
        }, timeUntilWarning);
      }
    } catch (error: any) {
      console.error('[Checkout] Erro ao criar reserva:', error);
      
      // Fornecer uma mensagem mais específica e amigável
      if (error.message && error.message.includes('quantidade suficiente')) {
        alert('Alguns ingressos selecionados não estão mais disponíveis na quantidade desejada. Retornando para a seleção de ingressos.');
      } else {
        alert('Não foi possível reservar os ingressos. Tente novamente ou selecione outros ingressos.');
      }
      
      router.replace('/tickets');
    }
  };

  // Efeito para lidar com o redirecionamento pós-pagamento
  useEffect(() => {
    // Verificar se estamos no cliente
    if (typeof window === 'undefined') return;
    
    // Verificar se estamos retornando de um redirecionamento para pagamento
    const isReturningFromPayment = localStorage.getItem('redirectingToPayment') === 'true';
    
    if (isReturningFromPayment) {
      // Se estamos retornando e o carrinho está vazio, isso é normal - limpamos na redirect
      if (cartItems.length === 0 && isLoaded) {
        // Limpar o flag de redirecionamento
        localStorage.removeItem('redirectingToPayment');
        // Redirecionar para a página inicial ou de sucesso, dependendo do seu fluxo
        router.replace('/');
      }
    }
  }, [isLoaded, cartItems.length, router]);

  // Se o carrinho estiver vazio e não estamos voltando de um redirecionamento, não renderize nada
  // Isso evita que a página de checkout apareça brevemente antes do redirecionamento
  if (typeof window !== 'undefined' && 
      cartItems.length === 0 && 
      localStorage.getItem('redirectingToPayment') !== 'true') {
    return null; 
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Verificação defensiva para garantir que customerInfo existe
    if (!customerInfo) {
      setCustomerInfo({ nomeCompleto: '', email: '', cpf: '', celular: '' });
      return;
    }
    
    let value = e.target.value;
    const name = e.target.name;
    
    // Formatação automática para o campo CPF
    if (name === 'cpf') {
      // Remove todos os caracteres não numéricos
      const numericValue = value.replace(/\D/g, '');
      // Limita a 11 dígitos
      const limitedValue = numericValue.slice(0, 11);
      
      // Aplica a máscara: 123.456.789-01
      if (limitedValue.length <= 3) {
        value = limitedValue;
      } else if (limitedValue.length <= 6) {
        value = `${limitedValue.slice(0, 3)}.${limitedValue.slice(3)}`;
      } else if (limitedValue.length <= 9) {
        value = `${limitedValue.slice(0, 3)}.${limitedValue.slice(3, 6)}.${limitedValue.slice(6)}`;
      } else {
        value = `${limitedValue.slice(0, 3)}.${limitedValue.slice(3, 6)}.${limitedValue.slice(6, 9)}-${limitedValue.slice(9)}`;
      }
    }
    
    // Formatação automática para o campo celular
    if (name === 'celular') {
      // Remove todos os caracteres não numéricos
      const numericValue = value.replace(/\D/g, '');
      // Limita a 11 dígitos
      const limitedValue = numericValue.slice(0, 11);
      
      // Aplica a máscara: (11) 99999-9999
      if (limitedValue.length <= 2) {
        value = limitedValue;
      } else if (limitedValue.length <= 7) {
        value = `(${limitedValue.slice(0, 2)}) ${limitedValue.slice(2)}`;
      } else {
        value = `(${limitedValue.slice(0, 2)}) ${limitedValue.slice(2, 7)}-${limitedValue.slice(7)}`;
      }
    }
    
    setCustomerInfo({ ...customerInfo, [name]: value });
    
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors = { nomeCompleto: '', email: '', cpf: '', celular: '' };
    let isValid = true;
    
    // Verificação defensiva para garantir que customerInfo existe
    if (!customerInfo) {
      errors.nomeCompleto = 'Por favor, insira seu nome e sobrenome.';
      errors.email = 'Formato de e-mail inválido.';
      errors.cpf = 'CPF deve conter 11 dígitos numéricos.';
      errors.celular = 'Por favor, insira um número de celular válido.';
      setFormErrors(errors);
      return false;
    }
    
    if (!customerInfo.nomeCompleto?.trim() || customerInfo.nomeCompleto.trim().split(' ').length < 2) {
      errors.nomeCompleto = 'Por favor, insira seu nome e sobrenome.'; isValid = false;
    }
    if (!customerInfo.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerInfo.email)) {
      errors.email = 'Formato de e-mail inválido.'; isValid = false;
    }
    
    // Validação para CPF
    const cpfNumbers = customerInfo.cpf.replace(/\D/g, '');
    if (!cpfNumbers || cpfNumbers.length !== 11) {
      errors.cpf = 'CPF deve conter 11 dígitos numéricos.'; isValid = false;
    }
    
    // Validação para celular
    const celularNumbers = customerInfo.celular.replace(/\D/g, '');
    if (!celularNumbers || celularNumbers.length < 10 || celularNumbers.length > 11) {
      errors.celular = 'Por favor, insira um número de celular válido.'; isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };
  
  // Componente de timer FAKE para criar pressão no usuário (apenas visual)
  const PressureTimer = () => {
    const [timeLeft, setTimeLeft] = useState('14:32'); // Começamos com um tempo fixo
    
    useEffect(() => {
      let minutes = 14;
      let seconds = 32;
      
      const timer = setInterval(() => {
        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else {
          // Reset para não chegar a zero (mantém a pressão)
          minutes = 14;
          seconds = 32;
        }
        
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        setTimeLeft(timeString);
      }, 1000);
      
      return () => clearInterval(timer);
    }, []);
    
    return (
      <div className="flex items-center justify-center p-2 rounded-md bg-amber-900 text-amber-100 mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
        </svg>
        <span className="font-medium text-sm">🔥 Oferta termina em:</span>
        <span className="ml-2 font-bold text-lg">{timeLeft}</span>
        <span className="ml-2 text-xs opacity-75">(Últimas vagas!)</span>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-xl font-bold mb-6">Finalizar Compra</h1>
        
        {/* Timer de pressão (sempre visível) */}
        <PressureTimer />
        
        {/* Resumo do pedido - MESMA LÓGICA DA PÁGINA DE TICKETS */}
        <div className="bg-surface rounded-lg border border-gray-700 p-4 mb-6">
          <h2 className="text-lg font-semibold mb-3">1. Resumo do seu Pedido</h2>
          
          {/* Lista de itens no carrinho - COMPACTA */}
          <div className="space-y-1.5">
            {cartItems.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>{item.quantity}x {item.title}</span>
                <span>R$ {(item.quantity * (item.basePrice || 50)).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <hr className="my-3 border-gray-700" />

          {/* Detalhamento de Subtotal e Taxas - COMPACTO */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal ingressos:</span>
              <span>R$ {cartItems.reduce((acc, item) => acc + ((item.basePrice || 50) * item.quantity), 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Taxas de Serviço:</span>
              <span>+ R$ {cartItems.reduce((acc, item) => acc + ((item.feeAmount || 4) * item.quantity), 0).toFixed(2)}</span>
            </div>
          </div>
          <hr className="my-3 border-gray-700" />

          <div className="flex justify-between mb-4">
            <span className="text-lg font-bold">VALOR FINAL</span>
            <span className="text-xl font-bold text-[#ffdb88]">R$ {total.toFixed(2)}</span>
          </div>
          
          {/* Informações sobre taxas - COMPACTO */}
          <div className="mt-3 pt-3 border-t border-gray-700">
            <h3 className="text-sm font-semibold text-[#ffdb88] mb-3">VALORES POR MÉTODO:</h3>
            
            {/* CARDS IGUAIS AOS DA PÁGINA DE TICKETS */}
            <div className="space-y-2">
              <div className="bg-gradient-to-r from-green-900/30 to-green-800/30 border border-green-500/40 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">🏦</span>
                    <div>
                      <span className="text-sm font-bold text-green-400">PIX</span>
                      <div className="text-xs text-green-300">💰 Economia: R$ {(() => {
                        const baseTotal = cartItems.reduce((acc, item) => acc + ((item.basePrice || 50) * item.quantity), 0);
                        const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
                        const pixFee = calculatePixFee(baseTotal, totalQuantity);
                        const pixTotal = baseTotal + pixFee;
                        const economia = total - pixTotal;
                        return economia.toFixed(2);
                      })()}</div>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-green-400">
                    R$ {(() => {
                      const baseTotal = cartItems.reduce((acc, item) => acc + ((item.basePrice || 50) * item.quantity), 0);
                      const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
                      const pixFee = calculatePixFee(baseTotal, totalQuantity);
                      return (baseTotal + pixFee).toFixed(2);
                    })()}
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-amber-900/30 to-yellow-800/30 border border-amber-500/40 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">💳</span>
                    <div>
                      <span className="text-sm font-bold text-[#ffdb88]">Cartão</span>
                      <div className="text-xs text-amber-300">Até 12x com taxa</div>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-[#ffdb88]">
                    R$ {total.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2 leading-tight">O desconto PIX será aplicado na finalização do Mercado Pago.</p>
          </div>
        </div>
        
        {/* Dados do cliente - COMPACTO */}
        <div className="bg-surface rounded-lg border border-gray-700 p-4 mb-6">
          <h2 className="text-lg font-semibold mb-3">2. Seus Dados</h2>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nome Completo</label>
              <input 
                type="text" 
                name="nomeCompleto"
                value={customerInfo?.nomeCompleto || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md text-sm"
              />
              <div className="h-4 mt-1">
                {formErrors.nomeCompleto && (
                  <p className="text-red-500 text-xs">{formErrors.nomeCompleto}</p>
                )}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">E-mail</label>
              <input 
                type="email" 
                name="email"
                value={customerInfo?.email || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md text-sm"
              />
              <div className="h-4 mt-1">
                {formErrors.email && (
                  <p className="text-red-500 text-xs">{formErrors.email}</p>
                )}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">CPF</label>
              <input 
                type="text" 
                name="cpf"
                value={customerInfo?.cpf || ''}
                onChange={handleInputChange}
                placeholder="123.456.789-01"
                maxLength={14}
                className="w-full px-3 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md text-sm"
              />
              <div className="h-4 mt-1">
                {formErrors.cpf && (
                  <p className="text-red-500 text-xs">{formErrors.cpf}</p>
                )}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Número de Celular</label>
              <input 
                type="text" 
                name="celular"
                value={customerInfo?.celular || ''}
                onChange={handleInputChange}
                placeholder="(11) 99999-9999"
                maxLength={15}
                className="w-full px-3 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md text-sm"
              />
              <div className="h-4 mt-1">
                {formErrors.celular && (
                  <p className="text-red-500 text-xs">{formErrors.celular}</p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Botões de ação */}
        <div className="flex flex-col space-y-3">
          {/* Botão para processar o pagamento */}
          <button
            onClick={async (e) => {
              e.preventDefault();
              
      // Se customerInfo é undefined, inicialize-o
              if (!customerInfo) {
                setCustomerInfo({ nomeCompleto: '', email: '', cpf: '', celular: '' });
                alert("Por favor, preencha seus dados para continuar.");
                return;
              }
              
              // Primeiro, valida o formulário
              if (!validateForm()) {
                alert("Por favor, preencha seus dados corretamente para continuar.");
                return;
              }
              
              // Verificar se a reserva ainda é válida
              if (reservationExpiry && new Date() > reservationExpiry) {
                alert("Sua reserva expirou. Você será redirecionado para selecionar ingressos novamente.");
                router.replace('/tickets');
                return;
              }
              
              // Iniciar o processo de pagamento
              setIsLoading(true);
              
              try {
                // Criar reserva se não existir
                if (!reservationId) {
                  await createTicketReservation();
                }
                
                // Criar a preferência de pagamento
                const creditCardFixed = fees?.creditCard.value || 4.00;
                const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
                const cartData = getCartForApi(undefined, { 
                  pixFixed, 
                  creditCardFixed, 
                  feeApplication,
                  totalQuantity
                });
                const promoterCode = Cookies.get(PROMOTER_COOKIE_KEY);
                
                console.log('[Checkout] Criando preferência de pagamento...');
                
                const response = await fetch('/api/checkout/create-preference-simple', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ 
                    ...cartData, 
                    promoterCode,
                    reservationId: reservationId 
                  }),
                });

                const data = await response.json();

                if (!response.ok || !data.success || !data.redirectUrl) {
                  throw new Error(data.error || 'Falha ao preparar o ambiente de pagamento.');
                }
                
                console.log('[Checkout] Preferência criada, redirecionando...', data.redirectUrl);
                
                // Armazenar um flag indicando que o redirecionamento está ocorrendo
                if (typeof window !== 'undefined') {
                  localStorage.setItem('redirectingToPayment', 'true');
                  
                  // Armazenar informações importantes antes de redirecionar
                  localStorage.setItem('lastRedirectInfo', JSON.stringify({
                    timestamp: new Date().toISOString(),
                    orderId: reservationId || data.orderId || 'unknown'
                  }));
                }
                
                // Redirecionar para o Mercado Pago
                window.location.href = data.redirectUrl;
                
              } catch (err: any) {
                console.error('[Checkout] Erro ao processar pagamento:', err);
                alert('Erro ao processar pagamento: ' + (err.message || 'Tente novamente em alguns instantes.'));
              } finally {
                setIsLoading(false);
              }
            }}
            disabled={isLoading}
            className={`w-full py-3 px-4 flex items-center justify-center rounded-md font-bold text-center ${
              isLoading
                ? 'bg-gray-600 cursor-not-allowed text-gray-400'
                : 'bg-[#ffdb88] text-black hover:bg-[#ffc75f] transition-colors'
            }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-black mr-2"></div>
                Preparando Pagamento...
              </>
            ) : (
              'Ir para Pagamento Seguro'
            )}
          </button>
          
          <Link href="/tickets">
            <button className="w-full py-2 px-4 border border-gray-700 hover:bg-[#1A1A1A] transition-colors rounded-md">
              Voltar e editar pedido
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
