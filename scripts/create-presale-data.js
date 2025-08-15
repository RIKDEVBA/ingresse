const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createPreSaleData() {
  try {
    console.log('🚀 Criando dados de exemplo para pré-venda...');

    // 1. Buscar lotes existentes
    const existingLots = await prisma.ticketLot.findMany({
      select: { id: true, name: true, requiresVerification: true }
    });

    console.log('📦 Lotes existentes:', existingLots);

    // 2. Se não houver lotes de pré-venda, criar um
    let preSaleLot = existingLots.find(lot => lot.requiresVerification);
    
    if (!preSaleLot) {
      console.log('🎯 Criando lote de pré-venda...');
      preSaleLot = await prisma.ticketLot.create({
        data: {
          name: 'Pré-Venda Exclusiva',
          status: 'active',
          requiresVerification: true,
          feeType: 'PERCENTAGE',
          feeValue: 8.0
        }
      });
      console.log('✅ Lote de pré-venda criado:', preSaleLot);

      // Criar alguns tipos de ingresso para este lote
      await prisma.ticketType.createMany({
        data: [
          {
            name: 'Pista Antecipada',
            basePrice: 120.00,
            quantityAvailable: 500,
            maxInstallments: 3,
            lotId: preSaleLot.id
          },
          {
            name: 'VIP Antecipado',
            basePrice: 200.00,
            quantityAvailable: 100,
            maxInstallments: 6,
            lotId: preSaleLot.id
          }
        ]
      });
      console.log('✅ Tipos de ingresso criados para pré-venda');
    } else {
      console.log('✅ Usando lote de pré-venda existente:', preSaleLot);
    }

    // 3. Criar alguns inscritos de exemplo
    const sampleSignups = [
      {
        fullName: 'João Silva',
        email: 'joao.silva@email.com',
        documentId: '12345678901',
        phone: '11999887766',
        lotId: preSaleLot.id,
        purchaseStatus: 'PENDING'
      },
      {
        fullName: 'Maria Santos',
        email: 'maria.santos@email.com',
        documentId: '98765432100',
        phone: '11888776655',
        lotId: preSaleLot.id,
        purchaseStatus: 'PENDING'
      },
      {
        fullName: 'Carlos Oliveira',
        email: 'carlos.oliveira@email.com',
        documentId: '45678912345',
        phone: '11777665544',
        lotId: preSaleLot.id,
        purchaseStatus: 'COMPLETED' // Este já comprou
      },
      {
        fullName: 'Ana Costa',
        email: 'ana.costa@email.com',
        documentId: '78912345678',
        phone: '11666554433',
        lotId: preSaleLot.id,
        purchaseStatus: 'PENDING'
      },
      {
        fullName: 'Roberto Lima',
        email: 'roberto.lima@email.com',
        documentId: '32165498700',
        phone: '11555443322',
        lotId: preSaleLot.id,
        purchaseStatus: 'COMPLETED' // Este também já comprou
      }
    ];

    console.log('👥 Criando inscritos de exemplo...');
    
    for (const signup of sampleSignups) {
      try {
        // Verificar se já existe
        const existing = await prisma.preSaleSignup.findUnique({
          where: { documentId: signup.documentId }
        });

        if (!existing) {
          await prisma.preSaleSignup.create({ data: signup });
          console.log(`✅ Inscrito criado: ${signup.fullName}`);
        } else {
          console.log(`⚠️  Inscrito já existe: ${signup.fullName}`);
        }
      } catch (error) {
        console.log(`❌ Erro ao criar inscrito ${signup.fullName}:`, error.message);
      }
    }

    // 4. Mostrar estatísticas
    const stats = await prisma.preSaleSignup.groupBy({
      by: ['purchaseStatus'],
      _count: true,
      where: {
        lotId: preSaleLot.id
      }
    });

    console.log('\n📊 Estatísticas da pré-venda:');
    stats.forEach(stat => {
      console.log(`   ${stat.purchaseStatus}: ${stat._count} inscritos`);
    });

    const total = await prisma.preSaleSignup.count({
      where: { lotId: preSaleLot.id }
    });

    console.log(`   TOTAL: ${total} inscritos`);

    console.log('\n🎉 Dados de exemplo criados com sucesso!');
    console.log(`\n🔗 Acesse: http://localhost:3000/admin/presale para ver a página`);

  } catch (error) {
    console.error('❌ Erro ao criar dados de exemplo:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createPreSaleData();
