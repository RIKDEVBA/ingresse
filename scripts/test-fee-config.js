// Script temporário para testar configurações de taxa
// Para usar: node scripts/test-fee-config.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setFeeConfiguration(application) {
  try {
    // Atualizar lote ativo
    const result = await prisma.ticketLot.updateMany({
      where: {
        status: 'active'
      },
      data: {
        feeApplication: application
      }
    });

    console.log(`✅ Configuração atualizada para: ${application}`);
    console.log(`   Lotes atualizados: ${result.count}`);
    
    if (application === 'FIXED') {
      console.log('   🏦 PIX: R$ 1,00 (sempre)');
      console.log('   💳 Cartão: R$ 4,00 (sempre)');
    } else {
      console.log('   🏦 PIX: R$ 1,00 (sempre)');
      console.log('   💳 Cartão: R$ 4,00 × quantidade');
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Verificar argumento da linha de comando
const arg = process.argv[2];
if (!arg || !['FIXED', 'PER_TICKET'].includes(arg)) {
  console.log('❌ Uso: node scripts/test-fee-config.js [FIXED|PER_TICKET]');
  console.log('');
  console.log('  FIXED      - Taxa fixa (R$ 4 para qualquer quantidade)');
  console.log('  PER_TICKET - Taxa por ingresso (R$ 4 × quantidade)');
  process.exit(1);
}

setFeeConfiguration(arg);
