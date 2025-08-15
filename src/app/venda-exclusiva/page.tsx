'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { FaPlus, FaMinus, FaInfoCircle, FaCrown } from "react-icons/fa";
import { usePaymentFees } from "@/hooks/usePaymentFees";

interface TicketData {
    id: string;
    lotId: string;
    ticketTypeId: string;
    title: string;
    basePrice: number;
    feeAmount: number;
    finalPrice: number;
    unit_price: number;
    quantityAvailable: number;
    maxInstallments: number;
    lotName: string;
    ticketTypeName: string;
    requiresVerification: boolean;
}

interface PresaleUser {
    documentId: string;
    fullName: string;
    email: string;
    lotId: string;
}

export default function VendaExclusiva() {
    const router = useRouter();
    const { cartItems, total, updateQuantity, isLoaded, setAvailableTickets } = useCart();
    const { fees, loading: feesLoading, pixFixed, calculateCreditCardFee, calculatePixFee, feeApplication } = usePaymentFees();
    const [isProcessing, setIsProcessing] = useState(false);
    const [tickets, setTickets] = useState<TicketData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [presaleUser, setPresaleUser] = useState<PresaleUser | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [hasPresalePurchase, setHasPresalePurchase] = useState(false);
    const [checkingPurchase, setCheckingPurchase] = useState(true);
    const [mounted, setMounted] = useState(false);

    // Garantir hidratação correta
    useEffect(() => {
        setMounted(true);
    }, []);

    // Verificar se usuário já tem compra aprovada na pré-venda
    useEffect(() => {
        const checkExistingPresalePurchase = async () => {
            if (!presaleUser) return;
            
            try {
                setCheckingPurchase(true);
                const response = await fetch('/api/orders/check-presale-purchase', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        document: presaleUser.documentId,
                        lotId: presaleUser.lotId
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    setHasPresalePurchase(data.hasApprovedPurchase);
                }
            } catch (err) {
                console.error('Erro ao verificar compras anteriores:', err);
                // Em caso de erro, permitir acesso (fail-safe)
                setHasPresalePurchase(false);
            } finally {
                setCheckingPurchase(false);
            }
        };

        if (isAuthenticated && presaleUser) {
            checkExistingPresalePurchase();
        }
    }, [isAuthenticated, presaleUser]);

    // Verificar autenticação de pré-venda
    useEffect(() => {
        const checkPresaleAuth = async () => {
            const token = sessionStorage.getItem('presale_token');
            
            if (!token) {
                router.push('/acesso-exclusivo');
                return;
            }

            try {
                // Decodificar o token para obter informações do usuário
                const payload = JSON.parse(atob(token.split('.')[1]));
                
                setPresaleUser({
                    documentId: payload.document_id,
                    fullName: payload.name || 'Usuário Pré-Venda',
                    email: payload.email || '',
                    lotId: payload.lot_id
                });
                
                setIsAuthenticated(true);
            } catch (err) {
                console.error('Token inválido:', err);
                router.push('/acesso-exclusivo');
                return;
            }
        };

        checkPresaleAuth();
    }, [router]);

    // Buscar ingressos de pré-venda da API
    useEffect(() => {
        const fetchPresaleTickets = async () => {
            if (!presaleUser) return;
            
            try {
                setLoading(true);
                const response = await fetch(`/api/tickets/presale?lotId=${presaleUser.lotId}`);
                if (!response.ok) throw new Error('Erro ao carregar ingressos de pré-venda');
                
                let data;
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    try {
                        data = await response.json();
                    } catch (e) {
                        data = null;
                    }
                } else {
                    data = null;
                }
                if (!data) throw new Error('Resposta inválida da API de pré-venda');
                setTickets(data);
                
                // Atualizar os ingressos disponíveis no contexto do carrinho
                setAvailableTickets(data);
            } catch (err) {
                setError('Erro ao carregar ingressos de pré-venda');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        if (isAuthenticated && presaleUser) {
            fetchPresaleTickets();
        }
    }, [isAuthenticated, presaleUser, setAvailableTickets]);

    useEffect(() => {
        // Forçar re-renderização quando o contexto estiver carregado
        if (isLoaded) {
            console.log('Contexto do carrinho carregado para pré-venda!');
        }
    }, [isLoaded]);

    const getQuantity = (id: string) => cartItems.find(item => item.id === id)?.quantity || 0;

    // Calcular valor base total (sem taxa de conveniência)
    const getBaseTotal = () => {
        return cartItems.reduce((sum, item) => {
            // Usar basePrice se disponível, senão usar unit_price - feeAmount, senão unit_price
            let basePrice = item.basePrice;
            
            if (!basePrice || basePrice === 0) {
                if (item.feeAmount) {
                    basePrice = item.unit_price - item.feeAmount;
                } else {
                    // Se não temos feeAmount, assumir que é cerca de R$ 3 (taxa de conveniência padrão)
                    basePrice = item.unit_price - 3.00;
                }
            }
            
            return sum + (basePrice * item.quantity);
        }, 0);
    };

    // Função para continuar para o checkout
    const handleContinue = async () => {
        if (cartItems.length === 0) {
            alert("Por favor, selecione pelo menos um ingresso para continuar.");
            return;
        }
        
        setIsProcessing(true);
        
        try {
            // Forçar uma atualização no localStorage para garantir que os dados estão sincronizados
            if (typeof window !== 'undefined') {
                // Salva novamente para garantir que o localStorage está atualizado
                const cartData = cartItems.reduce((acc, item) => ({
                    ...acc, 
                    [item.id]: item.quantity
                }), {});
                
                localStorage.setItem('pirataFestivalCart', JSON.stringify(cartData));
                
                // Salvar também as informações do usuário de pré-venda
                localStorage.setItem('presaleUserInfo', JSON.stringify(presaleUser));
                
                // Log para debug
                console.log('Carrinho de pré-venda salvo antes do checkout:', cartData);
                
                // Pequeno delay para garantir que o localStorage foi atualizado
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            // Redirecionar para o checkout
            router.push('/checkout');
        } catch (error) {
            console.error('Erro ao salvar carrinho:', error);
            alert('Ocorreu um erro ao processar seu carrinho. Por favor, tente novamente.');
            setIsProcessing(false);
        }
    };

    if (!isAuthenticated || checkingPurchase || !mounted) {
        return (
            <div className="flex justify-center items-center h-[50vh]">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white">
                        {!mounted 
                            ? 'Carregando...'
                            : !isAuthenticated 
                                ? 'Verificando acesso...' 
                                : 'Verificando compras anteriores...'
                        }
                    </p>
                </div>
            </div>
        );
    }

    // Se usuário já tem compra aprovada na pré-venda, mostrar mensagem
    if (hasPresalePurchase) {
        return (
            <div key="venda-exclusiva-purchased" className="flex flex-col">
                {/* Banner de Pré-venda Exclusiva */}
                <div className="bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-b border-amber-500/30">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-center space-x-3">
                            <FaCrown className="text-amber-400 text-xl" />
                            <div className="text-center">
                                <p className="text-amber-300 font-bold text-lg">PRÉ-VENDA EXCLUSIVA</p>
                                <p className="text-amber-200 text-sm">
                                    Olá, {presaleUser?.fullName}!
                                </p>
                            </div>
                            <FaCrown className="text-amber-400 text-xl" />
                        </div>
                    </div>
                </div>

                <div className="w-full flex justify-center items-center p-4 sm:p-8 min-h-[calc(100vh-300px)]">
                    <div className="p-6 bg-[#000000]/70 text-white rounded-md w-full max-w-[450px] backdrop-blur-md border border-green-500/30">
                        <div className="text-center">
                            <div className="text-6xl mb-4">✅</div>
                            <h2 className="text-xl font-bold text-green-400 mb-4">Compra Realizada!</h2>
                            <p className="text-gray-300 mb-4">
                                Você já possui ingressos adquiridos na pré-venda para este evento.
                            </p>
                            <p className="text-sm text-gray-400 mb-6">
                                Verifique seu email para os vouchers ou entre em contato conosco para mais informações.
                            </p>
                            
                            <div className="space-y-3">
                                <button
                                    onClick={() => router.push('/')}
                                    className="w-full py-3 px-4 rounded-md font-bold bg-gradient-to-r from-amber-500 to-yellow-500 text-black hover:from-amber-600 hover:to-yellow-600 transition-colors"
                                >
                                    Voltar ao Início
                                </button>
                                
                                <p className="text-xs text-gray-500">
                                    💡 <strong>Quer mais ingressos?</strong> Você ainda pode comprar na venda pública quando ela abrir!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div key="venda-exclusiva-page" className="flex flex-col">
            {/* Banner de Pré-venda Exclusiva */}
            <div className="bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-b border-amber-500/30">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-center space-x-3">
                        <FaCrown className="text-amber-400 text-xl" />
                        <div className="text-center">
                            <p className="text-amber-300 font-bold text-lg">PRÉ-VENDA EXCLUSIVA</p>
                            <p className="text-amber-200 text-sm">
                                Olá, {presaleUser?.fullName}! Você tem acesso antecipado aos ingressos.
                            </p>
                        </div>
                        <FaCrown className="text-amber-400 text-xl" />
                    </div>
                </div>
            </div>

            {/* Indicador de carregamento do contexto */}
            {!isLoaded && (
                <div className="bg-amber-500/20 text-amber-300 p-2 text-center text-sm">
                    Carregando dados do carrinho...
                </div>
            )}
            
            <div className="w-full flex justify-center items-center p-4 sm:p-8 min-h-[calc(100vh-300px)]"> 
                <div className="p-4 sm:p-6 bg-[#000000]/70 text-white rounded-md w-full max-w-[450px] backdrop-blur-md border border-amber-500/30">
                    <div className="flex justify-between items-center pb-2 border-b border-amber-500/30">
                        <h2 className="text-xl font-bold text-amber-400">INGRESSOS PRÉ-VENDA</h2>
                    </div>
                    
                    {/* Loading state */}
                    {loading && (
                        <div className="text-center py-4">
                            <div className="text-amber-400">Carregando ingressos de pré-venda...</div>
                        </div>
                    )}
                    
                    {/* Error state */}
                    {error && (
                        <div className="text-center py-4">
                            <div className="text-red-400">{error}</div>
                        </div>
                    )}
                    
                    {/* Tickets list - LAYOUT MOBILE CORRIGIDO */}
                    {!loading && !error && (
                        <div className="flex flex-col space-y-2 mt-4">
                            {tickets.map(ticket => {
                                const quantity = getQuantity(ticket.id);
                                return (
                                    <div key={ticket.id} className="flex justify-between items-center border border-amber-500/20 rounded-md p-3 gap-3">
                                        <div className="flex-1 min-w-0">
                                            {/* Título do ingresso - sem lote separado */}
                                            <div className="mb-1">
                                                <p className="text-sm sm:text-base font-bold text-amber-300 uppercase leading-tight">{ticket.title}</p>
                                            </div>
                                            {/* Preço */}
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-lg font-bold text-amber-300">R$ {ticket.basePrice.toFixed(2)}</span>
                                                <span className="text-xs text-gray-400 whitespace-nowrap">(+ R$ {ticket.feeAmount.toFixed(2)} taxa)</span>
                                            </div>
                                        </div>
                                        {/* Controles de quantidade - sempre à direita */}
                                        <div className="flex items-center bg-black/50 rounded-full flex-shrink-0">
                                            <button 
                                                aria-label="Remover" 
                                                className="w-8 h-8 flex items-center justify-center rounded-full text-amber-400 hover:bg-amber-500/20 text-sm"
                                                onClick={() => updateQuantity(ticket.id, quantity - 1)}
                                                disabled={!isLoaded}
                                            >
                                                <FaMinus />
                                            </button>
                                            <span className="w-8 text-center font-bold text-amber-300 text-sm">{quantity}</span>
                                            <button 
                                                aria-label="Adicionar" 
                                                className="w-8 h-8 flex items-center justify-center rounded-full text-amber-400 hover:bg-amber-500/20 text-sm"
                                                onClick={() => {
                                                    if (quantity < ticket.quantityAvailable) {
                                                        updateQuantity(ticket.id, quantity + 1);
                                                        console.log(`Ingresso de pré-venda ${ticket.id} adicionado, nova quantidade: ${quantity + 1}`);
                                                    } else {
                                                        alert('Quantidade não disponível para este ingresso');
                                                    }
                                                }}
                                                disabled={!isLoaded || quantity >= ticket.quantityAvailable}
                                            >
                                                <FaPlus />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            
                            {tickets.length === 0 && (
                                <div className="text-center py-8 text-gray-400">
                                    Nenhum ingresso de pré-venda disponível no momento
                                </div>
                            )}
                        </div>
                    )}

                    <hr className="my-4 border-amber-500/30" />
                    <div className="p-3 bg-black/50 rounded-md border border-amber-500/20">
                        <h3 className="text-sm font-bold mb-3 text-amber-400">RESUMO DA COMPRA</h3>
                        {cartItems.length > 0 ? (
                            <>
                                {/* Lista de itens no carrinho - COMPACTA */}
                                <div className="space-y-1.5">
                                    {cartItems.map(item => (
                                        <div key={item.id} className="flex justify-between text-xs">
                                            <span>{item.quantity}x {item.title}</span>
                                            <span>R$ {(item.quantity * (item.basePrice || 50)).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                                <hr className="my-2 border-amber-500/30" />

                                {/* Detalhamento de Subtotal e Taxas - COMPACTO */}
                                <div className="space-y-1 text-xs">
                                    <div className="flex justify-between">
                                        <span>Subtotal ingressos:</span>
                                        <span>R$ {cartItems.reduce((acc, item) => acc + ((item.basePrice || 50) * item.quantity), 0).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Taxas de Serviço:</span>
                                        <span>+ R$ {cartItems.reduce((acc, item) => acc + ((item.feeAmount || 4) * item.quantity), 0).toFixed(2)}</span>
                                    </div>
                                </div>
                                <hr className="my-2 border-amber-500/30" />

                                {/* TOTAIS FINAIS - ULTRA COMPACTO */}
                                <div className="space-y-2 mt-3">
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
                                                    <span className="text-sm font-bold text-amber-400">Cartão</span>
                                                    <div className="text-xs text-amber-300">Até 12x com taxa</div>
                                                </div>
                                            </div>
                                            <div className="text-lg font-bold text-amber-400">
                                                R$ {total.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-2 leading-tight">O desconto PIX será aplicado na finalização do Mercado Pago.</p>
                            </>
                        ) : (
                            <p className="text-gray-400 italic">Seu carrinho está vazio.</p>
                        )}
                    </div>
                    
                    {/* Botão principal */}
                    <button 
                        className={`w-full mt-6 py-3 px-4 rounded-md font-bold ${
                            cartItems.length === 0 || isProcessing || !isLoaded
                            ? 'bg-gray-600 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black hover:from-amber-600 hover:to-yellow-600 transition-colors'
                        }`}
                        onClick={handleContinue}
                        disabled={cartItems.length === 0 || isProcessing || !isLoaded}
                    >
                        {isProcessing ? (
                            <div className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processando...
                            </div>
                        ) : (
                            'Continuar para o checkout'
                        )}
                    </button>
                    
                    {/* Vantagens da pré-venda */}
                    <div className="mt-4 p-3 bg-amber-500/10 rounded-md border border-amber-500/20">
                        <h4 className="text-amber-400 font-semibold text-sm mb-2">🎉 Vantagens da Pré-Venda:</h4>
                        <ul className="text-xs text-amber-200 space-y-1">
                            <li>• Preço mais baixo</li>
                            <li>• Brindes exclusivos</li>
                            <li>• Acesso garantido antes da venda geral</li>
                            <li>• Pagamento em mais parcelas</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
