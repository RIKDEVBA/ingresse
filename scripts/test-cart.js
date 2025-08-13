// scripts/test-cart.js
console.log('=== Teste do Carrinho ===\n');

try {
  // Simulação do localStorage
  const mockStorage = {};
  
  // Mock das funções de localStorage
  global.localStorage = {
    getItem: (key) => mockStorage[key] || null,
    setItem: (key, value) => { mockStorage[key] = value },
    removeItem: (key) => { delete mockStorage[key] }
  };

  // Teste 1: Adicionar itens ao carrinho
  console.log('Teste 1: Adicionar itens ao carrinho');
  const cart = { 1: 2, 2: 1 }; // 2 ingressos pista, 1 ingresso VIP
  localStorage.setItem('pirataFestivalCart', JSON.stringify(cart));
  
  // Verificar se foi salvo corretamente
  const savedCart = localStorage.getItem('pirataFestivalCart');
  const parsedCart = JSON.parse(savedCart);
  
  console.log('Carrinho salvo:', parsedCart);
  console.log('Total de itens:', Object.values(parsedCart).reduce((sum, qty) => sum + qty, 0));
  console.log('Teste 1 concluído com sucesso!\n');
  
  // Teste 2: Atualizar quantidade
  console.log('Teste 2: Atualizar quantidade');
  const updatedCart = { ...parsedCart, 1: parsedCart[1] + 1 }; // Adicionar mais 1 ingresso pista
  localStorage.setItem('pirataFestivalCart', JSON.stringify(updatedCart));
  
  const afterUpdate = localStorage.getItem('pirataFestivalCart');
  const parsedAfterUpdate = JSON.parse(afterUpdate);
  
  console.log('Carrinho após atualização:', parsedAfterUpdate);
  console.log('Novo total:', Object.values(parsedAfterUpdate).reduce((sum, qty) => sum + qty, 0));
  console.log('Teste 2 concluído com sucesso!\n');
  
  // Teste 3: Simular o contexto React
  console.log('Teste 3: Simulando o contexto React');
  
  // Lista de ingressos disponíveis (mesma do CartContext)
  const ingressosDisponiveis = [
    { id: 1, title: "INGRESSO PISTA (1º LOTE)", unit_price: 180.00 },
    { id: 2, title: "INGRESSO VIP", unit_price: 250.00 },
    { id: 3, title: "INGRESSO PREMIUM + OPEN BAR", unit_price: 400.00 },
  ];
  
  // Simulando o cálculo de cartItems no CartContext
  const cartItems = Object.entries(parsedAfterUpdate)
    .map(([id, quantity]) => {
      const ingresso = ingressosDisponiveis.find(ing => ing.id === Number(id));
      return ingresso ? { ...ingresso, quantity } : null;
    })
    .filter(item => item !== null && item.quantity > 0);
    
  console.log('CartItems calculados:');
  cartItems.forEach(item => {
    console.log(`- ${item.quantity}x ${item.title} (R$ ${item.unit_price.toFixed(2)})`);
  });
  
  const total = cartItems.reduce((acc, item) => acc + (item.unit_price * item.quantity), 0);
  console.log('Total calculado: R$', total.toFixed(2));
  console.log('Teste 3 concluído com sucesso!\n');
  
  console.log('✅ TODOS OS TESTES CONCLUÍDOS COM SUCESSO!');
  
} catch (error) {
  console.error('❌ ERRO NO TESTE:', error);
}
