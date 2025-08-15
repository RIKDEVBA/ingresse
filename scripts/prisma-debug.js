const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
  });
  
  try {
    // Conectar explicitamente
    await prisma.$connect();
    console.log('Prisma conectado com sucesso');
    
    // Verificar todos os modelos disponíveis
    console.log('\nTodos os modelos disponíveis:');
    for (const key in prisma) {
      if (!key.startsWith('_') && !key.startsWith('$') && typeof prisma[key] === 'object') {
        console.log(`- ${key}`);
      }
    }
    
    // Testar acesso aos métodos do modelo TicketReservation
    console.log('\nTestando acesso a TicketReservation:');
    const reservation = prisma['ticketReservation'];
    
    if (reservation) {
      console.log('Métodos disponíveis:');
      const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(reservation));
      methods.forEach(m => console.log(`  - ${m}`));
    } else {
      console.log('Modelo não encontrado');
    }
    
    // Verificar diretamente com consulta
    try {
      console.log('\nTentando consulta direta:');
      const result = await prisma.$queryRaw`SELECT * FROM "ticket_reservations" LIMIT 1`;
      console.log(`Consulta bem-sucedida: ${result.length} resultados`);
    } catch (e) {
      console.error('Erro na consulta direta:', e);
    }
    
    // Testar transação
    try {
      console.log('\nTestando transação:');
      await prisma.$transaction(async (tx) => {
        // Tentar acessar todos os métodos possíveis para o modelo
        console.log('Métodos da transação:');
        for (const key in tx) {
          if (!key.startsWith('_') && !key.startsWith('$') && typeof tx[key] === 'object') {
            console.log(`- ${key}`);
          }
        }
      });
    } catch (e) {
      console.error('Erro na transação:', e);
    }
    
  } catch (error) {
    console.error('Erro geral:', error);
  } finally {
    // Desconectar explicitamente
    await prisma.$disconnect();
    console.log('Prisma desconectado');
  }
}

main()
  .then(() => console.log('Teste concluído com sucesso'))
  .catch(e => {
    console.error('Erro fatal:', e);
    process.exit(1);
  });
