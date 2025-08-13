'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import MercadoPagoDebug from '@/components/MercadoPagoDebug';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, total, customerInfo, setCustomerInfo, getCartForApi, clearCart, isLoaded } = useCart();
  
  const [formErrors, setFormErrors] = useState({ nomeCompleto: '', email: '', cpf: '' });
  const [isLoading, setIsLoading] = useState(false);

  // Efeito simplificado - apenas verifica se o carrinho está vazio e redireciona para a página de tickets se necessário
  useEffect(() => {
    // Verificar se o contexto foi carregado
    if (!isLoaded) return;
    
    // Se o carrinho estiver vazio, redirecionar para a página de tickets
    if (cartItems.length === 0) {
      console.log('[Checkout] Carrinho vazio, redirecionando para seleção de ingressos');
      router.replace('/tickets');
    } else {
      console.log('[Checkout] Carrinho tem itens:', cartItems);
    }
  }, [cartItems, router, isLoaded]);

  // Se o carrinho estiver vazio, não renderize nada
  // Isso evita que a página de checkout apareça brevemente antes do redirecionamento
  if (cartItems.length === 0) {
    return null; 
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerInfo({ ...customerInfo, [e.target.name]: e.target.value });
    if (formErrors[e.target.name as keyof typeof formErrors]) {
      setFormErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors = { nomeCompleto: '', email: '', cpf: '' };
    let isValid = true;
    if (!customerInfo.nomeCompleto.trim() || customerInfo.nomeCompleto.trim().split(' ').length < 2) {
      errors.nomeCompleto = 'Por favor, insira seu nome e sobrenome.'; isValid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerInfo.email)) {
      errors.email = 'Formato de e-mail inválido.'; isValid = false;
    }
    if (!/^\d{11}$/.test(customerInfo.cpf.replace(/\D/g, ''))) {
      errors.cpf = 'CPF deve conter 11 dígitos numéricos.'; isValid = false;
    }
    setFormErrors(errors);
    return isValid;
  };

  async function handlePayment() {
    if (!validateForm()) {
      alert("Por favor, corrija os campos em vermelho antes de continuar.");
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Obter dados do carrinho
      const cartData = getCartForApi();
      
      // Chamar a API para criar preferência no Mercado Pago usando a versão simplificada
      const response = await fetch('/api/checkout/create-preference-simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cartData),
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Falha ao criar pagamento.');
      }
      
      // Limpar o carrinho e redirecionar para o Mercado Pago (usando apenas URL de produção)
      clearCart();
      window.location.href = data.redirectUrl;
      
    } catch (err: any) {
      alert(`Erro ao iniciar pagamento: ${err.message}`);
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <MercadoPagoDebug />
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">Finalizar Compra</h1>
        
        {/* Resumo do pedido */}
        <div className="bg-surface rounded-lg border border-gray-700 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">1. Resumo do seu Pedido</h2>
          
          {cartItems.map(item => (
            <div key={item.id} className="flex justify-between mb-2">
              <span>{item.quantity}x {item.title}</span>
              <span>R$ {(item.quantity * item.unit_price).toFixed(2)}</span>
            </div>
          ))}
          
          <div className="border-t border-gray-700 my-4"></div>
          
          <div className="flex justify-between">
            <span className="text-lg font-bold">TOTAL</span>
            <span className="text-xl font-bold text-[#ffdb88]">R$ {total.toFixed(2)}</span>
          </div>
        </div>
        
        {/* Dados do cliente */}
        <div className="bg-surface rounded-lg border border-gray-700 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">2. Seus Dados (para o voucher)</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome Completo</label>
              <input 
                type="text" 
                name="nomeCompleto"
                value={customerInfo.nomeCompleto}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md"
              />
              {formErrors.nomeCompleto && (
                <p className="mt-1 text-red-500 text-sm">{formErrors.nomeCompleto}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">E-mail</label>
              <input 
                type="email" 
                name="email"
                value={customerInfo.email}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md"
              />
              {formErrors.email && (
                <p className="mt-1 text-red-500 text-sm">{formErrors.email}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">CPF</label>
              <input 
                type="text" 
                name="cpf"
                value={customerInfo.cpf}
                onChange={handleInputChange}
                placeholder="Apenas números"
                className="w-full px-4 py-2 bg-[#1A1A1A] border border-gray-700 rounded-md"
              />
              {formErrors.cpf && (
                <p className="mt-1 text-red-500 text-sm">{formErrors.cpf}</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Botões de ação */}
        <div className="flex flex-col space-y-3">
          <button 
            onClick={handlePayment}
            disabled={isLoading}
            className={`w-full py-3 px-4 flex items-center justify-center rounded-md font-bold ${
              isLoading 
              ? 'bg-gray-600 cursor-not-allowed' 
              : 'bg-[#ffdb88] text-black hover:bg-[#ffc75f] transition-colors'
            }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-black mr-2"></div>
                Processando...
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
