/**
 * Script para criar um usuário administrador no sistema
 * 
 * Uso: node create-admin.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

// Configuração do usuário admin a ser criado
const adminUser = {
  name: 'Administrador',
  email: 'admin@localhost.com',  
  usuario: 'admin',  // Usando "admin" como nome de usuário
  password: 'admin123', // Senha inicial
  role: 'admin'
};

const prisma = new PrismaClient();

async function main() {
  try {
    // Verificar se já existe um admin com este email ou usuario
    const existingAdmin = await prisma.admin.findFirst({
      where: { 
        OR: [
          { email: adminUser.email },
          { usuario: adminUser.usuario }
        ]
      }
    });

    if (existingAdmin) {
      console.log(`Administrador com o email "${adminUser.email}" ou usuário "${adminUser.usuario}" já existe!`);
      return;
    }

    // Gerar hash da senha
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminUser.password, salt);

    // Criar o usuário admin
    const newAdmin = await prisma.admin.create({
      data: {
        name: adminUser.name,
        email: adminUser.email,
        usuario: adminUser.usuario,
        passwordHash,
        role: adminUser.role,
        isActive: true
      }
    });

    console.log('✅ Usuário administrador criado com sucesso!');
    console.log('-------------------------------------');
    console.log('Nome: ', newAdmin.name);
    console.log('Email: ', newAdmin.email);
    console.log('Usuário: ', newAdmin.usuario);
    console.log('Senha: ', adminUser.password); 
    console.log('-------------------------------------');
    console.log('ID: ', newAdmin.id);
    console.log('Criado em: ', newAdmin.createdAt);

  } catch (error) {
    console.error('❌ Erro ao criar usuário administrador:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
