const { PrismaClient } = require('../src/generated/prisma');
const bcrypt = require('bcryptjs');

// Função auto-executável para garantir que possamos usar async/await
(async () => {
  try {
    console.log('Iniciando script de criação de administrador...');
    
    const prisma = new PrismaClient();
    console.log('Cliente Prisma inicializado.');
    
    // Hash da senha
    console.log('Gerando hash da senha...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    console.log('Hash gerado com sucesso.');
    
    // Verificar se o admin já existe
    const existingAdmin = await prisma.admin.findUnique({
      where: { email: 'admin@pistapirata.com' }
    });
    
    if (existingAdmin) {
      console.log('⚠️  Usuário administrador já existe!');
      console.log('📧 Email: admin@pistapirata.com');
      console.log('🔑 Senha: admin123');
      console.log(`🆔 ID: ${existingAdmin.id}`);
    } else {
      // Criar o usuário admin
      console.log('Criando usuário administrador no banco de dados...');
      const admin = await prisma.admin.create({
        data: {
          email: 'admin@pistapirata.com',
          passwordHash: hashedPassword,
          name: 'Administrador'
        }
      });
      
      console.log('✅ Usuário administrador criado com sucesso!');
      console.log('📧 Email: admin@pistapirata.com');
      console.log('🔑 Senha: admin123');
      console.log(`🆔 ID: ${admin.id}`);
    }
    
    await prisma.$disconnect();
    console.log('Conexão com banco de dados encerrada.');
  } catch (error) {
    console.error('❌ Erro ao criar usuário administrador:');
    console.error(error);
    
    if (error.code) {
      console.error(`Código do erro: ${error.code}`);
    }
    
    if (error.meta) {
      console.error('Metadata do erro:', error.meta);
    }
    
    process.exit(1);
  }
})();
