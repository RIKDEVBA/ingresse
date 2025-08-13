// scripts/test-checkout-flow.js
console.log('=== Teste do Fluxo de Checkout ===\n');

// Simulando o localStorage e outras APIs de navegador
const mockLocalStorage = {};
global.localStorage = {
  getItem: key => mockLocalStorage[key],
  setItem: (key, value) => { mockLocalStorage[key] = value; },
  removeItem: key => { delete mockLocalStorage[key]; },
  clear: () => { Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]); }
};

// Lista de passos do fluxo de compra
const checkoutSteps = [
  {
    name: 'Inicialização',
    action: () => {
      console.log('Limpando dados anteriores...');
      localStorage.clear();
      return true;
    }
  },
  {
    name: 'Seleção de Ingressos',
    action: () => {
      console.log('Simulando página de seleção de ingressos...');
      
      // Adicionar ingressos ao carrinho
      const cart = { 1: 2, 2: 1 }; // 2 ingressos pista, 1 VIP
      localStorage.setItem('pirataFestivalCart', JSON.stringify(cart));
      
      // Verificar se foi salvo
      const savedCart = localStorage.getItem('pirataFestivalCart');
      console.log('Carrinho após seleção:', savedCart);
      
      return savedCart !== null;
    }
  },
  {
    name: 'Página de Checkout',
    action: () => {
      console.log('Simulando página de checkout...');
      
      // Verificar se o carrinho está disponível
      const cart = localStorage.getItem('pirataFestivalCart');
      if (!cart) {
        console.error('Carrinho não encontrado!');
        return false;
      }
      
      // Adicionar informações do cliente
      const customerInfo = {
        nomeCompleto: 'Cliente Teste',
        email: 'cliente@teste.com',
        cpf: '12345678900'
      };
      
      localStorage.setItem('pirataFestivalCustomer', JSON.stringify(customerInfo));
      console.log('Informações do cliente adicionadas.');
      
      return true;
    }
  },
  {
    name: 'Finalização da Compra',
    action: () => {
      console.log('Simulando finalização da compra...');
      
      // Criar dados para API
      const cart = JSON.parse(localStorage.getItem('pirataFestivalCart') || '{}');
      const customerInfo = JSON.parse(localStorage.getItem('pirataFestivalCustomer') || '{}');
      
      if (Object.keys(cart).length === 0) {
        console.error('Carrinho vazio na finalização!');
        return false;
      }
      
      if (Object.keys(customerInfo).length < 3) {
        console.error('Dados do cliente incompletos!');
        return false;
      }
      
      // Simular envio para API
      console.log('Dados a serem enviados para API:');
      console.log('- Itens:', cart);
      console.log('- Cliente:', customerInfo);
      
      // Simular limpeza do carrinho após compra
      localStorage.clear();
      console.log('Carrinho limpo após finalização.');
      
      return true;
    }
  }
];

// Executar o teste do fluxo
async function runCheckoutFlowTest() {
  let allPassed = true;
  
  for (const [index, step] of checkoutSteps.entries()) {
    const stepNumber = index + 1;
    console.log(`\n--- Passo ${stepNumber}: ${step.name} ---`);
    
    try {
      const result = await step.action();
      if (result) {
        console.log(`✅ Passo ${stepNumber} concluído com sucesso!`);
      } else {
        console.error(`❌ Passo ${stepNumber} falhou.`);
        allPassed = false;
        break;
      }
    } catch (error) {
      console.error(`❌ Erro no passo ${stepNumber}:`, error);
      allPassed = false;
      break;
    }
  }
  
  console.log('\n=== Resultado do Teste ===');
  if (allPassed) {
    console.log('✅ TESTE DO FLUXO COMPLETO PASSOU COM SUCESSO!');
  } else {
    console.log('❌ TESTE FALHOU. Verifique os erros acima.');
  }
}

runCheckoutFlowTest();
