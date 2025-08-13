import { PrismaClient } from '@prisma/client';

/**
 * Script para testar a conexão com o banco de dados
 * Execute com: npx tsx scripts/test-db-connection.js
 */

async function testDatabaseConnection() {
  console.log('🔍 Iniciando teste de conexão com o banco de dados...');
  
  const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
  });
  
  try {
    // Tentar se conectar ao banco de dados
    console.log('📡 Tentando conectar ao banco de dados...');
    await prisma.$connect();
    console.log('✅ Conexão estabelecida com sucesso!');
    
    // Testar uma consulta simples para verificar se o banco está respondendo
    console.log('🔄 Executando consulta de teste...');
    
    // Verificando eventos
    const eventCount = await prisma.evento.count();
    console.log(`📊 Número de eventos encontrados: ${eventCount}`);
    
    if (eventCount > 0) {
      const events = await prisma.evento.findMany({
        take: 3, // Limitar a 3 registros para não sobrecarregar o console
        select: {
          id: true,
          nome: true,
          data: true,
        }
      });
      
      console.log('📝 Primeiros eventos encontrados:');
      events.forEach(event => {
        console.log(` - ID: ${event.id}, Nome: ${event.nome}, Data: ${event.data}`);
      });
    }
    
    // Verificar tabela de administradores
    const adminCount = await prisma.administrador.count();
    console.log(`👤 Número de administradores encontrados: ${adminCount}`);
    
    // Verificar informações de schema
    console.log('\n📋 Informações de schema:');
    const tableNames = [
      'Administrador',
      'Evento',
      'Ingresso',
      'TipoIngresso',
      'Pedido',
      'Cliente',
      'Pagamento',
    ];
    
    for (const table of tableNames) {
      try {
        // @ts-ignore - utilizando dql raw para verificar existência das tabelas
        const result = await prisma.$queryRawUnsafe(`SELECT COUNT(*) FROM "${table}"`);
        console.log(` - Tabela ${table}: ${result[0].count} registros`);
      } catch (err) {
        console.log(` - Tabela ${table}: ❌ Não encontrada ou erro de acesso`);
      }
    }
    
    console.log('\n📌 Status geral do banco de dados: ✅ FUNCIONAL');
    
  } catch (error) {
    console.error('❌ Erro na conexão com o banco de dados:');
    console.error(error);
    
    // Informações adicionais para ajudar na depuração
    console.log('\n🔍 Detalhes adicionais:');
    
    if (error.code === 'P1001') {
      console.log(' - Erro de conexão: o servidor de banco de dados não pode ser acessado');
      console.log(' - Verifique se o servidor está rodando e a URL de conexão está correta');
    } else if (error.code === 'P1003') {
      console.log(' - Erro de banco de dados: banco de dados não existe');
      console.log(' - Verifique se o banco de dados foi criado e as migrações foram aplicadas');
    } else if (error.code === 'P1017') {
      console.log(' - Erro de conexão: servidor exige SSL/TLS');
      console.log(' - Verifique as configurações de SSL na string de conexão');
    }
    
    console.log('\n⚠️ Recomendações:');
    console.log(' 1. Verifique a variável DATABASE_URL no seu arquivo .env');
    console.log(' 2. Certifique-se que o banco de dados está em execução');
    console.log(' 3. Execute "npx prisma migrate deploy" para aplicar migrações pendentes');
    console.log(' 4. Execute "npx prisma generate" para gerar o cliente novamente');
  } finally {
    // Desconectar do banco de dados para encerrar o script
    await prisma.$disconnect();
  }
}

// Executar o teste
testDatabaseConnection()
  .catch((e) => {
    console.error('Erro fatal na execução do script:', e);
    process.exit(1);
  });
