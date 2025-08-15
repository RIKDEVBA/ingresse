// scripts/seed-payment-fees.js
// Script para criar o registro inicial de configurações de taxas de pagamento

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🎯 Criando configuração inicial de taxas de pagamento...');

  // Verificar se já existe uma configuração
  const existingConfig = await prisma.paymentFee.findFirst();
  
  if (existingConfig) {
    console.log('✅ Configuração de taxas já existe:', {
      id: existingConfig.id,
      creditCardPercentage: existingConfig.creditCardPercentage,
      creditCardFixed: existingConfig.creditCardFixed,
      pixFixed: existingConfig.pixFixed,
      feeApplication: existingConfig.feeApplication
    });
    return;
  }

  // Criar a configuração inicial com os valores padrão do sistema
  const paymentFeeConfig = await prisma.paymentFee.create({
    data: {
      creditCardPercentage: 0, // 0% - sem taxa percentual por padrão
      creditCardFixed: 4.00, // R$ 4,00 por ingresso (valor atual do sistema)
      pixFixed: 1.00, // R$ 1,00 por ingresso (valor atual do sistema)
      feeApplication: 'PER_TICKET' // Por ingresso (valor atual do sistema)
    }
  });

  console.log('🎉 Configuração de taxas criada com sucesso:', {
    id: paymentFeeConfig.id,
    creditCardPercentage: `${paymentFeeConfig.creditCardPercentage}%`,
    creditCardFixed: `R$ ${paymentFeeConfig.creditCardFixed}`,
    pixFixed: `R$ ${paymentFeeConfig.pixFixed}`,
    feeApplication: paymentFeeConfig.feeApplication
  });

  console.log('\n📋 RESUMO:');
  console.log(`• Cartão de Crédito: ${paymentFeeConfig.creditCardPercentage}% + R$ ${paymentFeeConfig.creditCardFixed} por ingresso`);
  console.log(`• PIX: R$ ${paymentFeeConfig.pixFixed} por ingresso`);
  console.log(`• Aplicação: ${paymentFeeConfig.feeApplication === 'PER_TICKET' ? 'Por ingresso' : 'Por pedido'}`);
  console.log('\n✅ Sistema pronto para usar as configurações do banco de dados!');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao criar configuração de taxas:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
