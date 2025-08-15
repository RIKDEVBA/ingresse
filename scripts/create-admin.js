// create-admin.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@pistapirata.com.br';
  const name = 'Administrador';
  const password = 'admin123'; // Você deve alterar isso para uma senha segura!
  
  // Verificar se o usuário já existe
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    console.log(`Usuário com email ${email} já existe. Atualizando senha...`);
    
    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Atualizar o usuário
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        role: 'admin',
      },
    });
    
    console.log(`Senha atualizada para o usuário ${updatedUser.email}`);
    return;
  }

  // Hash da senha
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Criar o usuário administrador
  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role: 'admin',
    },
  });

  console.log(`Usuário administrador criado com sucesso: ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
