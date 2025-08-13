// src/contexts/CartContext.tsx
import { createContext, useState, useContext, ReactNode, useMemo, useEffect } from 'react';

// Definição de Tipos
interface IngressoDisponivel { id: number; title: string; unit_price: number; }
interface CartItem extends IngressoDisponivel { quantity: number; }
interface CustomerInfo { nomeCompleto: string; email: string; cpf: string; }
interface CartContextType {
  cartItems: CartItem[];
  customerInfo: CustomerInfo;
  total: number;
  updateQuantity: (ingressoId: number, newQuantity: number) => void;
  setCustomerInfo: (info: CustomerInfo) => void;
  getCartForApi: () => { items: any[], payerData: CustomerInfo };
  clearCart: () => void;
  isLoaded: boolean; // Nova propriedade para rastrear se o contexto foi carregado
  addToCart: (ingressoId: number, quantity: number) => void; // Nova função para adicionar diretamente
}

// Criação do Contexto
const CartContext = createContext<CartContextType | undefined>(undefined);

// Lista de Ingressos para o Evento Único
const ingressosDisponiveis: IngressoDisponivel[] = [
  { id: 1, title: "INGRESSO PISTA (1º LOTE)", unit_price: 180.00 },
  { id: 2, title: "INGRESSO VIP", unit_price: 250.00 },
  { id: 3, title: "INGRESSO PREMIUM + OPEN BAR", unit_price: 400.00 },
];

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
    return JSON.parse(saved) as T;
  } catch (error) {
    console.error(`Erro ao ler do localStorage (${key}):`, error);
    return defaultValue;
  }
};

// Componente Provider
export const CartProvider = ({ children }: { children: ReactNode }) => {
  // Controle de estado de carregamento
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Inicializa o estado tentando carregar dados do localStorage
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({});
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({ 
    nomeCompleto: '', 
    email: '', 
    cpf: '' 
  });

  // Efeito para carregar dados do localStorage - simplificado
  useEffect(() => {
    const loadData = () => {
      try {
        // Carregar dados diretamente do localStorage
        const savedCart = getFromStorage<{ [key: number]: number }>('pirataFestivalCart', {});
        const savedCustomer = getFromStorage<CustomerInfo>(
          'pirataFestivalCustomer', 
          { nomeCompleto: '', email: '', cpf: '' }
        );
        
        // Atualizar estados
        setQuantities(savedCart);
        setCustomerInfo(savedCustomer);
        console.log('[CartContext] Dados carregados com sucesso:', savedCart);
      } catch (error) {
        console.error('[CartContext] Erro ao carregar dados:', error);
        // Em caso de erro, inicializar com carrinho vazio
        setQuantities({});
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
    setCustomerInfo({ nomeCompleto: '', email: '', cpf: '' });
    localStorage.removeItem('pirataFestivalCart');
    localStorage.removeItem('pirataFestivalCustomer');
  };

  // Função para atualizar a quantidade de um ingresso - simplificada
  const updateQuantity = (ingressoId: number, newQuantity: number) => {
    const updatedQty = Math.max(0, newQuantity);
    
    // Atualizar o estado React
    setQuantities(prev => {
      const updated = { ...prev, [ingressoId]: updatedQty };
      return updated;
    });
  };
  
  // Função para adicionar um ingresso diretamente - simplificada
  const addToCart = (ingressoId: number, quantity: number = 1) => {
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
        const ingresso = ingressosDisponiveis.find(ing => ing.id === Number(id));
        return ingresso ? { ...ingresso, quantity } : null;
      })
      .filter((item): item is CartItem => item !== null && item.quantity > 0)
  , [quantities]);

  const total = useMemo(() => 
    cartItems.reduce((acc, item) => acc + (item.unit_price * item.quantity), 0)
  , [cartItems]);
      
  // Formata os dados para envio à API do backend
  const getCartForApi = () => ({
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
  });

  const value = { 
    cartItems, 
    customerInfo, 
    total, 
    updateQuantity, 
    setCustomerInfo, 
    getCartForApi, 
    clearCart,
    isLoaded,
    addToCart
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
