import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function cleanupExpiredReservations() {
  try {
    console.log('Iniciando limpeza de reservas expiradas...');
    
    // Buscar todas as reservas expiradas
    const now = new Date();
    const expiredReservations = await prisma.ticketReservation.findMany({
      where: {
        expiresAt: {
          lt: now
        }
      },
      select: {
        id: true,
        reservationId: true,
        ticketTypeId: true,
        quantity: true
      }
    });
    
    if (expiredReservations.length === 0) {
      console.log('Nenhuma reserva expirada encontrada');
      return {
        success: true,
        message: 'Nenhuma reserva expirada encontrada',
        cleaned: 0
      };
    }
    
    console.log(`Encontradas ${expiredReservations.length} reservas expiradas`);
    
    // Agrupar reservas pelo mesmo ID para processamento em lote
    const reservationGroups = expiredReservations.reduce((groups, reservation) => {
      const key = reservation.reservationId;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(reservation);
      return groups;
    }, {} as Record<string, typeof expiredReservations>);
    
    let totalCleaned = 0;
    
    // Processar cada grupo de reservas em uma transação
    for (const [reservationId, reservations] of Object.entries(reservationGroups)) {
      await prisma.$transaction(async (tx) => {
        for (const reservation of reservations) {
          // Devolver a quantidade ao estoque
          await tx.ticketType.update({
            where: { id: reservation.ticketTypeId },
            data: {
              quantityAvailable: {
                increment: reservation.quantity
              }
            }
          });
          
          // Excluir a reserva
          await tx.ticketReservation.delete({
            where: { id: reservation.id }
          });
          
          totalCleaned++;
        }
      });
      
      console.log(`Processadas ${reservations.length} reservas para o ID ${reservationId}`);
    }
    
    return {
      success: true,
      message: `Limpeza concluída. ${totalCleaned} reservas processadas.`,
      cleaned: totalCleaned
    };
  } catch (error) {
    console.error('Erro ao limpar reservas expiradas:', error);
    return {
      success: false,
      message: `Erro ao limpar reservas: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
      cleaned: 0
    };
  } finally {
    await prisma.$disconnect();
  }
}
