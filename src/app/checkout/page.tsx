'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CheckoutGuide from '@/components/CheckoutGuide';
import MercadoPagoProvider from '@/lib/mercadopago';

// Tipo para os ingressos
type Ticket = {
  id: string;
  name: string;
  basePrice: number;
  convenienceFee: number;
  processingFee: number;
  maxInstallments: number;
  quantity: number;
};

// Tipo para o carrinho de compras
type Cart = {
  tickets: Ticket[];
  totalBasePrice: number;
  totalFees: number;
  totalAmount: number;
};

// Tipo para os dados do cliente
type CustomerData = {
  name: string;
  email: string;
  documentId: string;
  phone: string;
};

export default function Checkout() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'customer-data' | 'payment'>('customer-data');
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'pix'>('credit');
  const [customerData, setCustomerData] = useState<CustomerData>({
    name: '',
    email: '',
    documentId: '',
    phone: '',
  });

  // Carrega o carrinho do sessionStorage
  useEffect(() => {
    const savedCart = sessionStorage.getItem('cart');
    
    if (!savedCart) {
      router.push('/ingressos');
      return;
    }
    
    try {
      setCart(JSON.parse(savedCart));
    } catch (err) {
      console.error('Erro ao carregar o carrinho:', err);
      router.push('/ingressos');
    }
  }, [router]);

  // Formata valor para reais
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(value);
  };

  // Atualiza os dados do cliente
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCustomerData({
      ...customerData,
      [name]: value,
    });
  };

  // Avança para o próximo passo
  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação dos campos
    if (!customerData.name.trim()) {
      setError('Nome completo é obrigatório');
      return;
    }
    
    if (!customerData.email.trim() || !customerData.email.includes('@')) {
      setError('Email inválido');
      return;
    }
    
    if (!customerData.documentId.trim()) {
      setError('CPF ou RG é obrigatório');
      return;
    }
    
    if (!customerData.phone.trim()) {
      setError('Telefone é obrigatório');
      return;
    }
    
    setError(null);
    setStep('payment');
  };

  // Integração do Mercado Pago
  const cardFormRef = useRef<any>(null);
  const cardTokenRef = useRef<string | null>(null);
  const [mpReady, setMpReady] = useState(false);

  // Monitora quando o Mercado Pago está disponível
  useEffect(() => {
    const checkMpInterval = setInterval(() => {
      if (window.mercadoPagoInstance) {
        clearInterval(checkMpInterval);
        setMpReady(true);
      }
    }, 500);
    
    return () => {
      clearInterval(checkMpInterval);
    };
  }, []);

  useEffect(() => {
    if (step === 'payment' && mpReady && cart?.totalAmount) {
      try {
        // Usa a instância já carregada pelo MercadoPagoProvider
        const mp = window.mercadoPagoInstance;
        
        // Configurações do formulário
        const cardFormConfig = {
          amount: cart.totalAmount.toString(),
          autoMount: false,
          form: {
            id: "payment-form",
            cardNumber: {
              id: "cardNumber",
              placeholder: "Número do cartão",
            },
            cardholderName: {
              id: "cardName",
              placeholder: "Nome como aparece no cartão",
            },
            expirationDate: {
              id: "expiry",
              placeholder: "MM/AA",
            },
            securityCode: {
              id: "cvv",
              placeholder: "CVV",
            },
            installments: {
              id: "installments",
            },
            identificationType: {
              id: "docType",
              placeholder: "Tipo",
              hidden: true
            },
            identificationNumber: {
              id: "docNumber",
              placeholder: "CPF já preenchido",
              hidden: true
            },
          },
          callbacks: {
            onFormMounted: (error: any) => {
              if (error) {
                console.error("Erro ao montar o formulário:", error);
                setError("Erro ao carregar formulário de pagamento");
              } else {
                console.log("Formulário do Mercado Pago montado com sucesso");
              }
            },
            onFormUnmounted: (error: any) => {
              if (error) console.error("Erro ao desmontar o formulário:", error);
            },
            onIdentificationTypesReceived: (error: any, identificationTypes: any) => {
              if (error) {
                console.error("Erro ao receber tipos de identificação:", error);
              }
            },
            onSubmit: (event: any) => {
              event.preventDefault();
              
              if (cardFormRef.current) {
                cardFormRef.current.createCardToken()
                  .then((token: any) => {
                    console.log("Token do cartão gerado:", token.id);
                    cardTokenRef.current = token.id;
                    handlePayment('credit');
                  })
                  .catch((error: any) => {
                    console.error("Erro ao gerar token do cartão:", error);
                    setError('Erro ao processar o cartão. Verifique os dados e tente novamente.');
                  });
              } else {
                setError('Erro ao processar pagamento: formulário não está pronto');
              }
            }
          }
        };
        
        // Cria o formulário
        const cardForm = mp.cardForm(cardFormConfig);
        
        cardFormRef.current = cardForm;
        
        // Damos um pequeno intervalo para garantir que os elementos DOM existam
        setTimeout(() => {
          try {
            cardForm.mount();
          } catch (err) {
            console.error("Erro ao montar formulário:", err);
            setError('Não foi possível montar o formulário de pagamento');
          }
        }, 500);
        
        return () => {
          try {
            if (cardFormRef.current) {
              cardFormRef.current.unmount();
            }
          } catch (err) {
            console.error("Erro ao desmontar formulário:", err);
          }
        };
      } catch (err: any) {
        console.error("Erro ao configurar Mercado Pago:", err);
        setError(`Erro ao configurar pagamento: ${err.message}`);
      }
    }
  }, [step, cart?.totalAmount, mpReady]);

  // Processa o pagamento
  const handlePayment = async (paymentType: 'credit' | 'pix') => {
    if (!cart) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // Prepara os dados para enviar à API
      const paymentData: any = {
        cart,
        customer: customerData,
        paymentType,
      };
      
      // Adiciona o token do cartão se for pagamento com cartão de crédito
      if (paymentType === 'credit' && cardTokenRef.current) {
        paymentData.cardToken = cardTokenRef.current;
      }

      // Faz a chamada para a API de processamento de pagamento real
      const response = await fetch('/api/process-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erro ao processar o pagamento');
      }
      
      // Para pagamento PIX, mostra o QR Code
      if (paymentType === 'pix' && data.pixQrCodeBase64) {
        // Implementar exibição do QR Code PIX aqui
        console.log("QR Code PIX:", data.pixQrCodeBase64);
        // Você poderia mostrar o QR code numa modal ou redirecionar para uma página específica
      } else {
        // Para cartão de crédito ou PIX já pago, redireciona para a página de sucesso
        router.push(`/checkout/success?orderId=${data.orderId}`);
      }
    } catch (err: any) {
      console.error('Erro ao processar o pagamento:', err);
      setError(err.message || 'Ocorreu um erro ao processar o pagamento. Por favor, tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!cart) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-primary">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <MercadoPagoProvider>
      <CheckoutGuide />
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="flex items-center justify-between mb-8">
          <Link href="/ingressos" className="flex items-center text-text-secondary hover:text-primary transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5 mr-2">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Voltar para Ingressos
          </Link>
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5 text-green-500 mr-1">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-sm text-text-secondary">Pagamento 100% Seguro</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 1: Customer Data */}
            {step === 'customer-data' && (
              <div className="bg-surface rounded-xl shadow-lg overflow-hidden">
                <div className="bg-primary/10 px-6 py-5 border-b border-gray-700">
                  <h2 className="text-xl font-medium text-primary">Dados do Comprador</h2>
                </div>
                
                <div className="p-6">
                  <form onSubmit={handleNextStep} className="space-y-6">
                    <div>
                      <label htmlFor="name" className="block text-text-primary text-sm font-medium mb-2">
                        Nome Completo
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Digite seu nome completo"
                        value={customerData.name}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-text-primary text-sm font-medium mb-2">
                        Email
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Digite seu email"
                        value={customerData.email}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="documentId" className="block text-text-primary text-sm font-medium mb-2">
                          CPF
                        </label>
                        <input
                          id="documentId"
                          name="documentId"
                          type="text"
                          className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="000.000.000-00"
                          value={customerData.documentId}
                          onChange={handleInputChange}
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="phone" className="block text-text-primary text-sm font-medium mb-2">
                          Telefone
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          className="w-full px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="(00) 00000-0000"
                          value={customerData.phone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    {error && (
                      <div className="bg-red-900/30 border border-red-800 rounded-lg p-3">
                        <p className="text-red-400 text-sm flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {error}
                        </p>
                      </div>
                    )}
                    
                    <div className="flex justify-end pt-4">
                      <button type="submit" className="px-6 py-3 bg-primary text-black font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center">
                        Continuar para Pagamento
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 'payment' && (
              <div className="space-y-6">
                {/* Customer Data Summary */}
                <div className="bg-surface rounded-xl shadow-lg overflow-hidden">
                  <div className="bg-primary/10 px-6 py-4 flex items-center justify-between border-b border-gray-700">
                    <h2 className="text-lg font-medium text-primary">Dados do Comprador</h2>
                    <button 
                      onClick={() => setStep('customer-data')} 
                      className="text-text-secondary hover:text-primary text-sm flex items-center"
                      disabled={isLoading}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                      Editar
                    </button>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-text-secondary">Nome:</p>
                        <p className="text-text-primary">{customerData.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-text-secondary">Email:</p>
                        <p className="text-text-primary">{customerData.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-text-secondary">CPF:</p>
                        <p className="text-text-primary">{customerData.documentId}</p>
                      </div>
                      <div>
                        <p className="text-sm text-text-secondary">Telefone:</p>
                        <p className="text-text-primary">{customerData.phone}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Payment Methods */}
                <div className="bg-surface rounded-xl shadow-lg overflow-hidden">
                  <div className="bg-primary/10 px-6 py-5 border-b border-gray-700">
                    <h2 className="text-xl font-medium text-primary">FORMA DE PAGAMENTO</h2>
                  </div>
                  
                  <div className="p-6 space-y-8">
                    {/* Payment Tabs */}
                    <div className="flex border-b border-gray-700">
                      <button 
                        type="button" 
                        className="px-6 py-3 text-primary font-medium border-b-2 border-primary"
                        onClick={() => setPaymentMethod('credit')}
                      >
                        Cartão de Crédito
                      </button>
                      <button 
                        type="button" 
                        className="px-6 py-3 text-text-secondary hover:text-text-primary"
                        onClick={() => setPaymentMethod('pix')}
                      >
                        PIX
                      </button>
                    </div>
                    
                    {/* Formulário real de pagamento Mercado Pago */}
                    <form id="payment-form" className="space-y-6">
                      <input type="hidden" name="transactionAmount" id="transactionAmount" value={cart.totalAmount} />
                      <input type="hidden" name="docType" id="docType" value="CPF" />
                      <input type="hidden" name="docNumber" id="docNumber" value={customerData.documentId.replace(/\D/g, '')} />
                      
                      {!mpReady ? (
                        <div className="p-4 border border-amber-700 bg-amber-900/30 rounded-lg">
                          <p className="flex items-center text-amber-200">
                            <svg className="animate-spin mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Carregando formulário de pagamento...
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-1">
                            <label htmlFor="cardNumber" className="block text-text-primary text-sm font-medium">
                              Número do Cartão
                            </label>
                            <div className="relative">
                              <div id="cardNumber" className="w-full h-12 px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent pl-12"></div>
                              <div className="absolute top-0 left-0 h-full flex items-center justify-center px-3 text-text-secondary pointer-events-none">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                              </div>
                            </div>
                            <p className="text-xs text-text-secondary mt-1">Aceitamos todas as principais bandeiras</p>
                          </div>
                          
                          <div>
                            <label htmlFor="cardName" className="block text-text-primary text-sm font-medium mb-1">
                              Nome no Cartão
                            </label>
                            <div id="cardName" className="w-full h-12 px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"></div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="expiry" className="block text-text-primary text-sm font-medium mb-1">
                                Data de Validade
                              </label>
                              <div id="expiry" className="w-full h-12 px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"></div>
                            </div>
                            
                            <div>
                              <label htmlFor="cvv" className="block text-text-primary text-sm font-medium mb-1">
                                CVV
                              </label>
                              <div className="relative">
                                <div id="cvv" className="w-full h-12 px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"></div>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <label htmlFor="installments" className="block text-text-primary text-sm font-medium mb-1">
                              Parcelas
                            </label>
                            <div id="installments" className="w-full h-12 px-4 py-3 bg-surface border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"></div>
                          </div>
                        </>
                      )}
                      
                      <div className="pt-4">
                        <button 
                          type="submit"
                          form="payment-form"
                          className="w-full px-6 py-4 bg-amber-400 text-black font-medium rounded-lg hover:bg-amber-500 transition-colors flex items-center justify-center"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Processando pagamento...
                            </>
                          ) : (
                            <>
                              Finalizar Compra
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                              </svg>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                    
                    <div className="flex items-center justify-center gap-2 py-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <span className="text-sm text-text-secondary">Ambiente 100% seguro</span>
                    </div>
                  </div>
                </div>
                
                {error && (
                  <div className="bg-red-900/30 border border-red-800 rounded-lg p-4">
                    <p className="text-red-400 text-sm flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-surface rounded-xl shadow-lg overflow-hidden sticky top-24">
              <div className="bg-primary/10 px-6 py-5 border-b border-gray-700">
                <h3 className="text-lg font-medium text-primary">RESUMO DA COMPRA</h3>
              </div>
              
              <div className="p-6">
                <div className="space-y-4 mb-6">
                  {cart.tickets.map(ticket => (
                    <div key={ticket.id} className="pb-3 border-b border-gray-700 last:border-0">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-text-primary font-medium">{ticket.name}</p>
                        <p className="text-text-primary font-medium">
                          {formatCurrency((ticket.basePrice + ticket.convenienceFee + ticket.processingFee) * ticket.quantity)}
                        </p>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-text-secondary">{ticket.quantity} {ticket.quantity > 1 ? 'ingressos' : 'ingresso'}</p>
                        <p className="text-xs text-text-secondary">
                          Unitário: {formatCurrency(ticket.basePrice + ticket.convenienceFee + ticket.processingFee)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-3 py-4 border-t border-b border-gray-700">
                  <div className="flex justify-between items-center">
                    <p className="text-text-secondary">Subtotal:</p>
                    <p className="text-text-primary">{formatCurrency(cart.totalBasePrice)}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-text-secondary">Taxas:</p>
                    <p className="text-text-primary">{formatCurrency(cart.totalFees)}</p>
                  </div>
                </div>
                
                <div className="pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <p className="text-lg text-text-primary font-medium">Total:</p>
                    <div className="text-right">
                      <p className="text-xl text-primary font-bold">{formatCurrency(cart.totalAmount)}</p>
                      <p className="text-xs text-text-secondary">em até 12x sem juros</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 justify-center pt-2 border-t border-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-xs text-text-secondary">Compra 100% segura</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MercadoPagoProvider>
  );
}
