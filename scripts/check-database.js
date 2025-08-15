// Script para verificar o estado atual da database
// Usado para monitorar se apenas uma order está sendo criada

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabaseState() {
  try {
    console.log('📊 Verificando estado atual da database...\n');
    
    // Contar orders
    const orderCount = await prisma.order.count();
    console.log(`🛒 Orders: ${orderCount}`);
    
    // Contar order items
    const orderItemCount = await prisma.orderItem.count();
    console.log(`📝 Order Items: ${orderItemCount}`);
    
    // Contar reservas
    const reservationCount = await prisma.ticketReservation.count();
    console.log(`⏰ Reservas ativas: ${reservationCount}`);
    
    if (orderCount > 0) {
      console.log('\n📋 Últimas orders criadas:');
      const recentOrders = await prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          customerName: true,
          totalAmount: true,
          paymentStatus: true,
          createdAt: true
        }
      });
      
      recentOrders.forEach((order, index) => {
        console.log(`${index + 1}. ID: ${order.id} | ${order.customerName} | R$ ${order.totalAmount} | ${order.paymentStatus} | ${order.createdAt.toLocaleString()}`);
      });
    }
    
    console.log('\n✅ Verificação concluída!');
    
  } catch (error) {
    console.error('❌ Erro ao verificar database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
checkDatabaseState();
