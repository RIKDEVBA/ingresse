const { PrismaClient } = require('@prisma/client');

async function checkPrismaModels() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Conectando ao Prisma...');
    
    // Verificar quais modelos estão disponíveis
    console.log('Modelos disponíveis no cliente Prisma:');
    console.log(Object.keys(prisma));
    
    // Verificar se o modelo TicketReservation existe
    if (prisma.ticketReservation) {
      console.log('O modelo ticketReservation existe!');
      
      // Tentar buscar um registro
      const count = await prisma.ticketReservation.count();
      console.log(`Número de reservas: ${count}`);
    } else {
      console.log('O modelo ticketReservation NÃO existe no cliente Prisma!');
    }
    
    // Explorar o cliente para debug
    console.log('\nInformações detalhadas do cliente Prisma:');
    console.log('Modelos disponíveis com seus métodos:');
    
    for (const key of Object.keys(prisma)) {
      if (typeof prisma[key] === 'object' && prisma[key] !== null && !key.startsWith('$')) {
        console.log(`- ${key}:`);
        const methods = Object.keys(prisma[key]).filter(m => !m.startsWith('$'));
        console.log(`  Métodos: ${methods.join(', ')}`);
      }
    }
    
  } catch (error) {
    console.error('Erro ao verificar modelos Prisma:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPrismaModels();
