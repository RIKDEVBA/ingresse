const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  try {
    console.log('🔍 Verificando lotes de pré-venda...');
    const lots = await prisma.ticketLot.findMany({
      where: { requiresVerification: true },
      include: { ticketTypes: true }
    });
    
    console.log('📦 Lotes encontrados:', lots.length);
    lots.forEach(lot => {
      console.log(`- ${lot.name} (ID: ${lot.id})`);
      console.log(`  Status: ${lot.status}`);
      console.log(`  Tipos de ingresso: ${lot.ticketTypes.length}`);
      lot.ticketTypes.forEach(type => {
        console.log(`    - ${type.name}: R$ ${type.basePrice} (Qty: ${type.quantityAvailable})`);
      });
      console.log('');
    });
    
    if (lots.length > 0 && lots[0].ticketTypes.length === 0) {
      console.log('⚠️  Lote existe mas não tem tipos de ingresso. Criando...');
      const lot = lots[0];
      await prisma.ticketType.createMany({
        data: [
          {
            name: 'Pista Pré-Venda',
            basePrice: 120.00,
            quantityAvailable: 100,
            maxInstallments: 3,
            lotId: lot.id
          },
          {
            name: 'VIP Pré-Venda',
            basePrice: 200.00,
            quantityAvailable: 50,
            maxInstallments: 6,
            lotId: lot.id
          }
        ]
      });
      console.log('✅ Tipos de ingresso criados!');
    }
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
