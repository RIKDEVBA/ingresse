const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Tentando conectar ao banco de dados...');
    
    // Testa a conexão com uma consulta simples
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    
    console.log('Conexão bem-sucedida!');
    console.log('Resultado do teste:', result);
    
    // Tenta buscar formulários dinâmicos
    try {
      console.log('\nTentando buscar formulários...');
      const forms = await prisma.dynamicForm.findMany({ take: 1 });
      console.log('Formulários encontrados:', forms);
    } catch (formsError) {
      console.error('Erro ao buscar formulários:', formsError);
    }
    
    // Tentar buscar site_settings
    try {
      console.log('\nTentando buscar configurações do site...');
      const settings = await prisma.siteSettings.findFirst();
      console.log('Configurações encontradas:', settings);
    } catch (settingsError) {
      console.error('Erro ao buscar configurações do site:', settingsError);
    }
    
  } catch (error) {
    console.error('Erro ao conectar ao banco de dados:');
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
