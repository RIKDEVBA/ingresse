const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  
  console.log('Modelos disponíveis:', Object.keys(prisma));
  
  try {
    // Listar todas as propriedades disponíveis
    for (const key of Object.keys(prisma)) {
      console.log(`Propriedade: ${key}, Tipo: ${typeof prisma[key]}`);
    }
    
    // Verificar propriedades com nomes semelhantes para ticketReservation
    const props = Object.keys(prisma).filter(p => 
      p.toLowerCase().includes('ticket') || 
      p.toLowerCase().includes('reservation')
    );
    console.log('Propriedades relacionadas a tickets ou reservas:', props);
    
  } catch (error) {
    console.error('Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
