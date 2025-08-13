'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DiagnosticoCarrinhoPage() {
  const router = useRouter();
  const [cartData, setCartData] = useState<any>(null);
  const [customerData, setCustomerData] = useState<any>(null);
  const [diagnosticResults, setDiagnosticResults] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const runDiagnostic = async () => {
      setLoading(true);
      
      try {
        // Recuperar dados do carrinho
        const cart = localStorage.getItem('pirataFestivalCart');
        const customer = localStorage.getItem('pirataFestivalCustomer');
        
        const parsedCart = cart ? JSON.parse(cart) : null;
        const parsedCustomer = customer ? JSON.parse(customer) : null;
        
        setCartData(parsedCart);
        setCustomerData(parsedCustomer);
        
        // Executar diagnóstico
        const results: Record<string, boolean> = {
          localStorageAvailable: testLocalStorage(),
          cartExists: !!parsedCart,
          cartHasItems: !!parsedCart && Array.isArray(parsedCart.items) && parsedCart.items.length > 0,
          customerExists: !!parsedCustomer,
          customerComplete: !!parsedCustomer && 
            !!parsedCustomer.name && 
            !!parsedCustomer.email && 
            !!parsedCustomer.phone,
          sessionActive: checkSession()
        };
        
        setDiagnosticResults(results);
      } catch (error) {
        console.error("Erro ao executar diagnóstico:", error);
      } finally {
        setLoading(false);
      }
    };
    
    runDiagnostic();
  }, []);
  
  // Testes de diagnóstico
  const testLocalStorage = (): boolean => {
    try {
      const testKey = '_test_ls_';
      localStorage.setItem(testKey, 'teste');
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      return retrieved === 'teste';
    } catch {
      return false;
    }
  };
  
  const checkSession = (): boolean => {
    try {
      // Verificar se existe algum cookie de sessão
      return document.cookie.indexOf('next-auth.session-token') > -1 || 
             document.cookie.indexOf('__Secure-next-auth.session-token') > -1;
    } catch {
      return false;
    }
  };
  
  // Ações de correção
  const repairCart = () => {
    try {
      localStorage.removeItem('pirataFestivalCart');
      localStorage.setItem('pirataFestivalCart', JSON.stringify({
        items: [],
        total: 0
      }));
      
      alert('Carrinho reparado! Recarregando a página...');
      window.location.reload();
    } catch (error) {
      alert(`Erro ao reparar o carrinho: ${error}`);
    }
  };
  
  const clearCart = () => {
    try {
      localStorage.removeItem('pirataFestivalCart');
      localStorage.removeItem('pirataFestivalCustomer');
      
      alert('Dados do carrinho removidos! Redirecionando para a página de ingressos...');
      router.push('/tickets');
    } catch (error) {
      alert(`Erro ao limpar o carrinho: ${error}`);
    }
  };
  
  const goToCheckout = () => {
    router.push('/checkout');
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-amber-500 mb-6 text-center">Diagnóstico do Carrinho</h1>
        
        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
          </div>
        ) : (
          <>
            {/* Resultados do Diagnóstico */}
            <div className="mb-8 bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-4">Resultados do Diagnóstico</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">LocalStorage:</span>
                    <span className={diagnosticResults.localStorageAvailable ? "text-green-500" : "text-red-500"}>
                      {diagnosticResults.localStorageAvailable ? "Funcionando ✓" : "Indisponível ✗"}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-800 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Dados do Carrinho:</span>
                    <span className={diagnosticResults.cartExists ? "text-green-500" : "text-red-500"}>
                      {diagnosticResults.cartExists ? "Existe ✓" : "Não existe ✗"}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-800 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Itens no Carrinho:</span>
                    <span className={diagnosticResults.cartHasItems ? "text-green-500" : "text-red-500"}>
                      {diagnosticResults.cartHasItems ? "Existe ✓" : "Não existe ✗"}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-800 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Dados do Cliente:</span>
                    <span className={diagnosticResults.customerExists ? "text-green-500" : "text-red-500"}>
                      {diagnosticResults.customerExists ? "Existe ✓" : "Não existe ✗"}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-800 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Dados Completos:</span>
                    <span className={diagnosticResults.customerComplete ? "text-green-500" : "text-red-500"}>
                      {diagnosticResults.customerComplete ? "Completos ✓" : "Incompletos ✗"}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-800 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Sessão Ativa:</span>
                    <span className={diagnosticResults.sessionActive ? "text-green-500" : "text-yellow-500"}>
                      {diagnosticResults.sessionActive ? "Ativa ✓" : "Inativa (opcional)"}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Resumo do diagnóstico */}
              <div className="mt-6 p-4 rounded-md border border-gray-700 bg-black/30">
                <h3 className="font-bold text-amber-400 mb-2">Resumo do Diagnóstico:</h3>
                {!diagnosticResults.localStorageAvailable && (
                  <p className="text-red-400 text-sm mb-2">
                    ⚠️ Seu navegador não suporta ou tem o LocalStorage desativado. 
                    Isso impede o funcionamento do carrinho de compras.
                  </p>
                )}
                
                {diagnosticResults.localStorageAvailable && !diagnosticResults.cartExists && (
                  <p className="text-red-400 text-sm mb-2">
                    ⚠️ Não foram encontrados dados de carrinho. 
                    Você precisa adicionar itens ao carrinho antes de prosseguir.
                  </p>
                )}
                
                {diagnosticResults.cartExists && !diagnosticResults.cartHasItems && (
                  <p className="text-yellow-400 text-sm mb-2">
                    ⚠️ Seu carrinho está vazio. 
                    Adicione ingressos para continuar com a compra.
                  </p>
                )}
                
                {diagnosticResults.cartHasItems && !diagnosticResults.customerExists && (
                  <p className="text-yellow-400 text-sm mb-2">
                    ⚠️ Você tem itens no carrinho, mas os dados do cliente não foram encontrados.
                  </p>
                )}
                
                {diagnosticResults.customerExists && !diagnosticResults.customerComplete && (
                  <p className="text-yellow-400 text-sm mb-2">
                    ⚠️ Os dados do cliente estão incompletos. 
                    Preencha todos os campos obrigatórios para continuar.
                  </p>
                )}
                
                {diagnosticResults.localStorageAvailable && 
                 diagnosticResults.cartExists && 
                 diagnosticResults.cartHasItems && 
                 diagnosticResults.customerExists && 
                 diagnosticResults.customerComplete && (
                  <p className="text-green-400 text-sm mb-2">
                    ✓ Seu carrinho parece estar em bom estado! 
                    Você pode prosseguir com o checkout.
                  </p>
                )}
              </div>
            </div>
            
            {/* Detalhes do Carrinho */}
            {cartData && (
              <div className="mb-8 bg-gray-900 rounded-lg p-6 border border-gray-800">
                <h2 className="text-xl font-bold text-white mb-4">Detalhes do Carrinho</h2>
                
                {cartData.items && cartData.items.length > 0 ? (
                  <div className="space-y-3">
                    {cartData.items.map((item: any, index: number) => (
                      <div key={index} className="bg-gray-800 rounded-md p-3 flex justify-between">
                        <div>
                          <span className="text-amber-400 font-medium">{item.name || "Ingresso"}</span>
                          <p className="text-sm text-gray-400">Quantidade: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-white font-medium">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    <div className="pt-4 border-t border-gray-700 flex justify-between">
                      <span className="font-bold text-white">Total:</span>
                      <span className="font-bold text-amber-500">
                        R$ {cartData.total ? cartData.total.toFixed(2) : '0.00'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-400">O carrinho está vazio</p>
                  </div>
                )}
              </div>
            )}
            
            {/* Dados do Cliente */}
            {customerData && (
              <div className="mb-8 bg-gray-900 rounded-lg p-6 border border-gray-800">
                <h2 className="text-xl font-bold text-white mb-4">Dados do Cliente</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-800 p-3 rounded-md">
                    <span className="text-gray-400 text-sm">Nome:</span>
                    <p className="text-white">{customerData.name || "Não informado"}</p>
                  </div>
                  
                  <div className="bg-gray-800 p-3 rounded-md">
                    <span className="text-gray-400 text-sm">Email:</span>
                    <p className="text-white">{customerData.email || "Não informado"}</p>
                  </div>
                  
                  <div className="bg-gray-800 p-3 rounded-md">
                    <span className="text-gray-400 text-sm">Telefone:</span>
                    <p className="text-white">{customerData.phone || "Não informado"}</p>
                  </div>
                  
                  <div className="bg-gray-800 p-3 rounded-md">
                    <span className="text-gray-400 text-sm">CPF:</span>
                    <p className="text-white">{customerData.cpf || "Não informado"}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Ações */}
            <div className="mb-8 bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-4">Ações Disponíveis</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={repairCart}
                  className="py-3 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-md"
                >
                  Reparar Estrutura do Carrinho
                </button>
                
                <button
                  onClick={clearCart}
                  className="py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md"
                >
                  Limpar Carrinho e Reiniciar
                </button>
                
                {diagnosticResults.cartHasItems && (
                  <button
                    onClick={goToCheckout}
                    className="py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md md:col-span-2"
                  >
                    Ir para Checkout
                  </button>
                )}
              </div>
            </div>
            
            {/* Links úteis */}
            <div className="text-center">
              <h3 className="font-medium text-white mb-3">Links Úteis</h3>
              
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/tickets" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
                  Comprar Ingressos
                </Link>
                
                <Link href="/corrigir-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
                  Corrigir Carrinho
                </Link>
                
                <Link href="/debug-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
                  Debug Avançado
                </Link>
                
                <Link href="/test-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
                  Teste de Carrinho
                </Link>
                
                <a href="/limpar-cache-avancado.html" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
                  Limpar Cache (HTML)
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
