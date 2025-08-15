// Script para limpar todas as reservas de ingressos
// Usado junto com clean-orders.js para ter um teste completo

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function cleanReservations() {
  try {
    console.log('🧹 Iniciando limpeza das reservas de ingressos...');
    
    // Primeiro, vamos contar quantas reservas existem
    const reservationCount = await prisma.ticketReservation.count();
    console.log(`📊 Total de reservas encontradas: ${reservationCount}`);
    
    if (reservationCount === 0) {
      console.log('✅ Nenhuma reserva para limpar!');
      return;
    }
    
    // Deletar todas as reservas
    console.log('🗑️ Deletando reservas...');
    const deletedReservations = await prisma.ticketReservation.deleteMany();
    console.log(`✅ ${deletedReservations.count} reservas deletadas`);
    
    console.log('🎉 Limpeza das reservas concluída!');
    
    // Opcional: resetar os estoques dos tickets (caso necessário)
    console.log('🔄 Verificando se precisamos resetar estoques...');
    
    // Aqui você pode adicionar lógica para resetar os estoques se necessário
    // Por exemplo, se você souber os valores originais dos tickets
    
    console.log('✅ Processo completo!');
    
  } catch (error) {
    console.error('❌ Erro ao limpar reservas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
cleanReservations();
