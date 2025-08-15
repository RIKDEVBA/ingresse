const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testPrisma() {
  try {
    console.log('Available methods:', Object.keys(prisma));
    const result = await prisma.paymentFee.findFirst();
    console.log('PaymentFee found:', result);
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testPrisma();
