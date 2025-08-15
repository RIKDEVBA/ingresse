// Script para testar a refatoração da interface
// Este script simula diferentes cenários de compra para validar a nova UX

console.log('🧪 Testando Refatoração da Interface');
console.log('=====================================\n');

// Simulação de tickets disponíveis
const tickets = [
    {
        id: 1,
        title: 'PISTA PREMIUM',
        lotName: 'LOTE 1',
        basePrice: 50.00,
        feeAmount: 4.00,
        finalPrice: 54.00
    },
    {
        id: 2,
        title: 'VIP AREA',
        lotName: 'LOTE 1',
        basePrice: 100.00,
        feeAmount: 4.00,
        finalPrice: 104.00
    }
];

// Configurações de taxa
const feeConfig = {
    pixFee: 1.00,  // R$ 1 por ingresso
    creditCardFee: 4.00,  // R$ 4 fixo ou por ingresso
    feeApplication: 'FIXED'  // ou 'PER_TICKET'
};

console.log('📋 CENÁRIO 1: Interface de Seleção (Simplificada)');
console.log('================================================');
tickets.forEach(ticket => {
    console.log(`${ticket.title} (${ticket.lotName})`);
    console.log(`R$ ${ticket.basePrice.toFixed(2)} (+ R$ ${ticket.feeAmount.toFixed(2)} de taxa)`);
    console.log('---');
});

console.log('\n🛒 CENÁRIO 2: Resumo de Compra (Detalhado)');
console.log('==========================================');

// Simular carrinho com 2 ingressos PISTA e 1 VIP
const cart = [
    { ...tickets[0], quantity: 2 },
    { ...tickets[1], quantity: 1 }
];

console.log('Itens no carrinho:');
cart.forEach(item => {
    console.log(`${item.quantity}x ${item.title} - R$ ${(item.quantity * item.basePrice).toFixed(2)}`);
});

const subtotal = cart.reduce((acc, item) => acc + (item.basePrice * item.quantity), 0);
const taxasServico = cart.reduce((acc, item) => acc + (item.feeAmount * item.quantity), 0);
const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

console.log('\nResumo:');
console.log(`Subtotal ingressos: R$ ${subtotal.toFixed(2)}`);
console.log(`Taxas de Serviço: + R$ ${taxasServico.toFixed(2)}`);
console.log(`Total no Cartão: R$ ${(subtotal + taxasServico).toFixed(2)}`);

// Cálculo PIX (proporcional)
const pixFeeTotal = feeConfig.pixFee * totalQuantity;
const totalPix = subtotal + pixFeeTotal;
console.log(`Total no PIX: R$ ${totalPix.toFixed(2)} (${totalQuantity} ingressos × R$ ${feeConfig.pixFee.toFixed(2)})`);

console.log('\n✅ VANTAGENS DA REFATORAÇÃO:');
console.log('============================');
console.log('1. ✅ Interface de seleção mais limpa');
console.log('2. ✅ Preço base destacado com taxa informativa');
console.log('3. ✅ Resumo detalhado no carrinho');
console.log('4. ✅ Comparação clara entre PIX e Cartão');
console.log('5. ✅ PIX com taxa proporcional à quantidade');

console.log('\n🎯 RESULTADO ESPERADO:');
console.log('======================');
console.log('• Cliente vê preços limpos na seleção');
console.log('• Resumo transparente ajuda na decisão');
console.log('• Vantagem do PIX fica clara');
console.log('• Interface profissional e confiável');
