// Testando a conexão e o modelo TicketReservation
const { PrismaClient } = require('@prisma/client');

async function testPrismaConnection() {
  const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
  });
  
  try {
    console.log('Conectando ao Prisma...');
    
    // Verificar conexão
    await prisma.$connect();
    console.log('Prisma conectado com sucesso!');
    
    // Tenta acessar o modelo TicketReservation
    console.log('Modelos disponíveis:');
    // Listar todos os modelos disponíveis no cliente
    for (const modelName of Object.keys(prisma)) {
      if (!modelName.startsWith('$') && !modelName.startsWith('_')) {
        console.log(`- ${modelName}`);
      }
    }
    
    // Testar uma consulta simples no modelo TicketReservation
    try {
      const reservationCount = await prisma.ticketReservation.count();
      console.log(`Número de reservas: ${reservationCount}`);
    } catch (err) {
      console.error('Erro ao acessar o modelo ticketReservation:', err);
    }
    
    // Testar uma transação simples
    try {
      console.log('Testando transação...');
      const result = await prisma.$transaction(async (tx) => {
        const modelKeys = Object.keys(tx).filter(k => !k.startsWith('$') && !k.startsWith('_'));
        console.log('Modelos disponíveis na transação:', modelKeys);
        
        // Tentar acessar o modelo na transação
        if (tx.ticketReservation) {
          console.log('ticketReservation está disponível na transação!');
        } else {
          console.log('ticketReservation NÃO está disponível na transação!');
        }
        
        return 'Transação concluída';
      });
      
      console.log('Resultado da transação:', result);
    } catch (err) {
      console.error('Erro na transação:', err);
    }
    
  } catch (error) {
    console.error('Erro ao conectar com o Prisma:', error);
  } finally {
    await prisma.$disconnect();
    console.log('Prisma desconectado');
  }
}

testPrismaConnection();
