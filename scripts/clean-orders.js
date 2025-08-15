// Script para limpar todas as orders da database
// Usado para testar se o sistema está criando apenas uma ordem por vez

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function cleanOrders() {
  try {
    console.log('🧹 Iniciando limpeza das orders...');
    
    // Primeiro, vamos contar quantas orders existem
    const orderCount = await prisma.order.count();
    console.log(`📊 Total de orders encontradas: ${orderCount}`);
    
    if (orderCount === 0) {
      console.log('✅ Nenhuma order para limpar!');
      return;
    }
    
    // Deletar todos os orderItems primeiro (devido à foreign key)
    console.log('🗑️ Deletando order items...');
    const deletedItems = await prisma.orderItem.deleteMany();
    console.log(`✅ ${deletedItems.count} order items deletados`);
    
    // Agora deletar as orders
    console.log('🗑️ Deletando orders...');
    const deletedOrders = await prisma.order.deleteMany();
    console.log(`✅ ${deletedOrders.count} orders deletadas`);
    
    console.log('🎉 Limpeza concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao limpar orders:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
cleanOrders();
