import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  
  console.log('Modelos disponíveis:', Object.keys(prisma));
  
  try {
    // Teste de acesso ao modelo ticketReservation
    const reservations = await prisma.ticketReservation.findMany({
      take: 1
    });
    console.log('Reservas encontradas:', reservations.length);
    
    // Teste de transação
    await prisma.$transaction(async (tx) => {
      try {
        // Acesse ticketType dentro da transação
        const ticketTypes = await tx.ticketType.findMany({
          take: 1
        });
        console.log('Tipos de ingresso encontrados:', ticketTypes.length);
        
        // Tente acessar ticketReservation dentro da transação
        // Isto deve mostrar o nome correto se houver erro
        const txReservations = await tx.ticketReservation.findMany({
          take: 1
        });
        console.log('Reservas encontradas na transação:', txReservations.length);
      } catch (error) {
        console.error('Erro na transação:', error);
      }
    });
  } catch (error) {
    console.error('Erro ao acessar reservas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
