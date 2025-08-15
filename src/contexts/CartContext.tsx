// src/contexts/CartContext.tsx
import { createContext, useState, useContext, ReactNode, useMemo, useEffect } from 'react';
import { trackMetaEvent, trackGtagEvent } from '@/lib/tracking-events';

// Definição de Tipos
interface IngressoDisponivel { 
  id: string; 
  title: string; 
  unit_price: number; 
  basePrice?: number;
  feeAmount?: number;
  finalPrice?: number;
  quantityAvailable?: number;
  maxInstallments?: number;
  ticketTypeName?: string;
  lotName?: string;
  lotId?: string;
  ticketTypeId?: string;
}
interface CartItem extends IngressoDisponivel { quantity: number; }
interface CustomerInfo { nomeCompleto: string; email: string; cpf: string; celular: string; }
interface CartContextType {
  cartItems: CartItem[];
  customerInfo: CustomerInfo;
  total: number;
  updateQuantity: (ingressoId: string, newQuantity: number) => void;
  setCustomerInfo: (info: CustomerInfo) => void;
  getCartForApi: (paymentMethod?: 'pix' | 'credit', fees?: { pixFixed: number; creditCardFixed: number; feeApplication?: 'FIXED' | 'PER_TICKET'; totalQuantity?: number }) => { items: any[], payerData: CustomerInfo, totalAmount: number };
  clearCart: () => void;
  isLoaded: boolean;
  addToCart: (ingressoId: string, quantity: number) => void;
  setAvailableTickets: (tickets: IngressoDisponivel[]) => void;
}

// Criação do Contexto
const CartContext = createContext<CartContextType | undefined>(undefined);

// Função para garantir a persistência do carrinho
const saveToStorage = (key: string, data: any): void => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data));
    }
  } catch (error) {
    console.error(`Erro ao salvar no localStorage (${key}):`, error);
  }
};

// Função para recuperar dados do localStorage
const getFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    if (typeof window === 'undefined') return defaultValue;
    const saved = localStorage.getItem(key);
    if (!saved) return defaultValue;
    
    // Parse e validação adicional para garantir que o objeto está na estrutura esperada
    const parsed = JSON.parse(saved);
    
    // Para o caso específico do customerInfo, garantimos que todas as propriedades existam
    if (key === 'pirataFestivalCustomer') {
      const customer = parsed as CustomerInfo;
      return {
        nomeCompleto: customer?.nomeCompleto || '',
        email: customer?.email || '',
        cpf: customer?.cpf || '',
        celular: customer?.celular || '',
      } as unknown as T;
    }
    
    return parsed as T;
  } catch (error) {
    console.error(`Erro ao ler do localStorage (${key}):`, error);
    return defaultValue;
  }
};

// Componente Provider
export const CartProvider = ({ children }: { children: ReactNode }) => {
  // Controle de estado de carregamento
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Lista dinâmica de ingressos disponíveis
  const [availableTickets, setAvailableTickets] = useState<IngressoDisponivel[]>([]);
  
  // Inicializa o estado tentando carregar dados do localStorage
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({ 
    nomeCompleto: '', 
    email: '', 
    cpf: '',
    celular: ''
  });

  // Efeito para carregar dados do localStorage - simplificado
  useEffect(() => {
    const loadData = () => {
      try {
        // Carregar dados diretamente do localStorage
        const savedCart = getFromStorage<{ [key: string]: number }>('pirataFestivalCart', {});
        const savedCustomer = getFromStorage<CustomerInfo>(
          'pirataFestivalCustomer', 
          { nomeCompleto: '', email: '', cpf: '', celular: '' }
        );
        
        // Garantir que o objeto customerInfo tenha todas as propriedades necessárias
        const validCustomer: CustomerInfo = {
          nomeCompleto: savedCustomer?.nomeCompleto || '',
          email: savedCustomer?.email || '',
          cpf: savedCustomer?.cpf || '',
          celular: savedCustomer?.celular || '',
        };
        
        // Atualizar estados
        setQuantities(savedCart);
        setCustomerInfo(validCustomer);
        console.log('[CartContext] Dados carregados com sucesso:', savedCart);
      } catch (error) {
        console.error('[CartContext] Erro ao carregar dados:', error);
        // Em caso de erro, inicializar com carrinho vazio e customer info padrão
        setQuantities({});
        setCustomerInfo({ nomeCompleto: '', email: '', cpf: '', celular: '' });
      } finally {
        // Marcar o contexto como carregado mesmo em caso de erro
        setIsLoaded(true);
      }
    };
    
    // Carregar dados logo que o componente for montado
    loadData();
  }, []); // Executar apenas uma vez na montagem

  // Efeitos para salvar dados no localStorage a cada mudança
  useEffect(() => {
    // Não salvar até que o estado inicial tenha sido carregado
    if (!isLoaded) return;
    saveToStorage('pirataFestivalCart', quantities);
  }, [quantities, isLoaded]);

  useEffect(() => {
    // Não salvar até que o estado inicial tenha sido carregado
    if (!isLoaded) return;
    saveToStorage('pirataFestivalCustomer', customerInfo);
  }, [customerInfo, isLoaded]);

  // Função para limpar tudo após a compra
  const clearCart = () => {
    setQuantities({});
    setCustomerInfo({ nomeCompleto: '', email: '', cpf: '', celular: '' });
    localStorage.removeItem('pirataFestivalCart');
    localStorage.removeItem('pirataFestivalCustomer');
  };

  // Função para atualizar a quantidade de um ingresso - com rastreamento
  const updateQuantity = (ingressoId: string, newQuantity: number) => {
    const updatedQty = Math.max(0, newQuantity);
    const currentQty = quantities[ingressoId] || 0;
    
    // Se a quantidade aumentou, disparar evento AddToCart
    if (updatedQty > currentQty) {
      const ticket = availableTickets.find(t => t.id === ingressoId);
      if (ticket) {
        const addedQuantity = updatedQty - currentQty;
        
        // Disparar eventos de rastreamento
        const addToCartData = {
          content_name: ticket.title,
          content_ids: [ingressoId],
          content_type: 'product',
          value: ticket.unit_price * addedQuantity,
          currency: 'BRL',
          num_items: addedQuantity
        };
        
        trackMetaEvent('AddToCart', addToCartData);
        trackGtagEvent('add_to_cart', {
          item_name: ticket.title,
          item_id: ingressoId,
          price: ticket.unit_price,
          quantity: addedQuantity,
          value: ticket.unit_price * addedQuantity,
          currency: 'BRL',
          items: [{
            item_id: ingressoId,
            item_name: ticket.title,
            price: ticket.unit_price,
            quantity: addedQuantity
          }]
        });
        
        console.log(`🛒 Evento AddToCart disparado: ${ticket.title} (${addedQuantity}x)`);
      }
    }
    
    // Atualizar o estado React
    setQuantities(prev => {
      const updated = { ...prev, [ingressoId]: updatedQty };
      return updated;
    });
  };
  
  // Função para adicionar um ingresso diretamente - com rastreamento
  const addToCart = (ingressoId: string, quantity: number = 1) => {
    const ticket = availableTickets.find(t => t.id === ingressoId);
    
    if (ticket) {
      // Disparar eventos de rastreamento
      const addToCartData = {
        content_name: ticket.title,
        content_ids: [ingressoId],
        content_type: 'product',
        value: ticket.unit_price * quantity,
        currency: 'BRL',
        num_items: quantity
      };
      
      trackMetaEvent('AddToCart', addToCartData);
      trackGtagEvent('add_to_cart', {
        item_name: ticket.title,
        item_id: ingressoId,
        price: ticket.unit_price,
        quantity: quantity,
        value: ticket.unit_price * quantity,
        currency: 'BRL',
        items: [{
          item_id: ingressoId,
          item_name: ticket.title,
          price: ticket.unit_price,
          quantity: quantity
        }]
      });
      
      console.log(`🛒 Evento AddToCart disparado: ${ticket.title} (${quantity}x)`);
    }
    
    setQuantities(prev => {
      const currentQty = prev[ingressoId] || 0;
      const newQty = currentQty + quantity;
      return { ...prev, [ingressoId]: newQty };
    });
  };

  // Calcula a lista de itens e o total de forma memoizada para performance
  const cartItems = useMemo<CartItem[]>(() => 
    Object.entries(quantities)
      .map(([id, quantity]) => {
        const ingresso = availableTickets.find(ing => ing.id === id);
        return ingresso ? { ...ingresso, quantity } : null;
      })
      .filter((item): item is CartItem => item !== null && item.quantity > 0)
  , [quantities, availableTickets]);

  const total = useMemo(() => 
    cartItems.reduce((acc, item) => acc + (item.unit_price * item.quantity), 0)
  , [cartItems]);
      
  // Formata os dados para envio à API do backend
  const getCartForApi = (paymentMethod?: 'pix' | 'credit', fees?: { pixFixed: number; creditCardFixed: number; feeApplication?: 'FIXED' | 'PER_TICKET'; totalQuantity?: number }) => {
    // Calcular valor base total
    const baseTotal = cartItems.reduce((sum, item) => {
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

    // Calcular taxa baseada no método de pagamento
    let paymentFee = 0;
    const totalQuantity = fees?.totalQuantity || cartItems.reduce((sum, item) => sum + item.quantity, 0);
    
    if (paymentMethod === 'pix') {
      // PIX: taxa proporcional à quantidade de ingressos
      const pixFeePerTicket = fees?.pixFixed || 1.00;
      paymentFee = pixFeePerTicket * totalQuantity;
    } else if (paymentMethod === 'credit') {
      const creditFee = fees?.creditCardFixed || 4.00;
      
      if (fees?.feeApplication === 'PER_TICKET') {
        // Taxa por ingresso: multiplica pela quantidade
        paymentFee = creditFee * totalQuantity;
      } else {
        // Taxa fixa: sempre o mesmo valor
        paymentFee = creditFee;
      }
    }

    const finalTotal = baseTotal + paymentFee;

    return {
      items: cartItems.map(item => ({
        title: item.title,
        unit_price: item.unit_price, 
        quantity: item.quantity,
        currency_id: 'BRL',
        id: `ticket-${item.id}`,
        description: `Ingresso para o evento: ${item.title}`,
        category_id: 'tickets',
        picture_url: 'https://via.placeholder.com/150'
      })),
      payerData: customerInfo,
      totalAmount: finalTotal
    };
  };

  const value = { 
    cartItems, 
    customerInfo, 
    total, 
    updateQuantity, 
    setCustomerInfo, 
    getCartForApi, 
    clearCart,
    isLoaded,
    addToCart,
    setAvailableTickets
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Hook customizado para consumir o contexto
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart deve ser usado dentro de um CartProvider');
  }
  return context;
};
