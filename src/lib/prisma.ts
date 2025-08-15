import { PrismaClient } from '@prisma/client';

// Evitar múltiplas instâncias durante o hot reload no desenvolvimento
declare global {
  var prisma: PrismaClient | undefined;
}

// Função para criar uma nova instância do PrismaClient
function createPrismaClient() {
  const client = new PrismaClient({
    log: ['error', 'warn'],
  });
  
  return client;
}

// Reutilizar a instância do PrismaClient se já existir
export const prisma = global.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export default prisma;
