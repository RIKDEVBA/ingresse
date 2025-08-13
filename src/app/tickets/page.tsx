'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { FaPlus, FaMinus, FaInfoCircle } from "react-icons/fa";

const ingressosParaVenda = [
    { id: 1, title: "INGRESSO PISTA (1º LOTE)", unit_price: 180.00 },
    { id: 2, title: "INGRESSO VIP", unit_price: 250.00 },
    { id: 3, title: "INGRESSO PREMIUM + OPEN BAR", unit_price: 400.00 },
];

export default function SelectTickets() {
    const router = useRouter();
    const { cartItems, total, updateQuantity, isLoaded } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
    const [showDebugInfo, setShowDebugInfo] = useState(false);

    useEffect(() => {
        // Forçar re-renderização quando o contexto estiver carregado
        if (isLoaded) {
            console.log('Contexto do carrinho carregado!');
            // Não adicionar ingressos automaticamente - deixar o usuário escolher
        }
    }, [isLoaded]);

    const getQuantity = (id: number) => cartItems.find(item => item.id === id)?.quantity || 0;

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
                
                // Log para debug
                console.log('Carrinho salvo antes do checkout:', cartData);
                
                // Verificar se o localStorage foi realmente atualizado
                const savedCart = localStorage.getItem('pirataFestivalCart');
                console.log('LocalStorage após salvar:', savedCart);
                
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

    // Removido o redirecionamento para verificação de carrinho
    // Agora vamos direto para o checkout

    return (
        <div className="flex flex-col">
            {/* Indicador de carregamento do contexto */}
            {!isLoaded && (
                <div className="bg-amber-500/20 text-amber-300 p-2 text-center text-sm">
                    Carregando dados do carrinho...
                </div>
            )}
            
            <div className="w-full flex justify-center items-center p-8 min-h-[calc(100vh-300px)]"> 
                <div className="p-6 bg-[#000000]/70 text-white rounded-md w-full max-w-[450px] backdrop-blur-md border border-gray-800">
                    <div className="flex justify-between items-center pb-2 border-b border-gray-700">
                        <h2 className="text-xl font-bold">INGRESSOS</h2>
                        <button 
                            onClick={() => setShowDebugInfo(!showDebugInfo)}
                            className="text-gray-400 hover:text-amber-400"
                            title="Informações de depuração"
                        >
                            <FaInfoCircle />
                        </button>
                    </div>
                    
                    {/* Informações de debug */}
                    {showDebugInfo && (
                        <div className="mt-2 mb-4 p-3 bg-gray-900 rounded-md text-xs">
                            <p>Contexto carregado: {isLoaded ? 'Sim' : 'Não'}</p>
                            <p>Items no carrinho: {cartItems.length}</p>
                            <p>LocalStorage: {typeof window !== 'undefined' && localStorage.getItem('pirataFestivalCart') ? 'Presente' : 'Vazio'}</p>
                        </div>
                    )}
                    
                    <div className="flex flex-col space-y-4 mt-4">
                        {ingressosParaVenda.map(ing => {
                            const quantity = getQuantity(ing.id);
                            return (
                                <div key={ing.id} className="flex justify-between items-center">
                                    <div>
                                        <p className="font-bold">{ing.title}</p>
                                        <p className="text-gray-300">R$ {ing.unit_price.toFixed(2)}</p>
                                    </div>
                                    <div className="flex items-center bg-black/50 rounded-full">
                                        <button 
                                            aria-label="Remover" 
                                            className="w-8 h-8 flex items-center justify-center rounded-full"
                                            onClick={() => updateQuantity(ing.id, quantity - 1)}
                                            disabled={!isLoaded}
                                        >
                                            <FaMinus />
                                        </button>
                                        <span className="w-8 text-center font-bold">{quantity}</span>
                                        <button 
                                            aria-label="Adicionar" 
                                            className="w-8 h-8 flex items-center justify-center rounded-full"
                                            onClick={() => {
                                                updateQuantity(ing.id, quantity + 1);
                                                console.log(`Ingresso ${ing.id} adicionado, nova quantidade: ${quantity + 1}`);
                                            }}
                                            disabled={!isLoaded}
                                        >
                                            <FaPlus />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <hr className="my-6 border-gray-700" />
                    <div className="p-4 bg-black/50 rounded-md">
                        <h3 className="text-sm font-bold mb-2">RESUMO DA COMPRA</h3>
                        {cartItems.length > 0 ? (
                            <>
                                {cartItems.map(item => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span>{item.quantity}x {item.title}</span>
                                        <span>R$ {(item.quantity * item.unit_price).toFixed(2)}</span>
                                    </div>
                                ))}
                                <hr className="my-2 border-gray-600" />
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold">TOTAL</span>
                                    <span className="text-xl font-bold">R$ {total.toFixed(2)}</span>
                                </div>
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
                            : 'bg-[#ffdb88] text-black hover:bg-[#ffc75f] transition-colors'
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
                    
                    {/* Botão alternativo removido para simplificar o fluxo */}
                </div>
            </div>
        </div>
    );
}
