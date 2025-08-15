const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  
  try {
    await prisma.$connect();
    
    // Obter todos os modelos disponíveis
    console.log("Modelos disponíveis:");
    Object.keys(prisma).filter(key => !key.startsWith('_') && !key.startsWith('$')).forEach(key => {
      console.log(`- ${key}`);
    });
    
    // Verificar especificamente os modelos relacionados a formulários
    console.log("\nVerificando acesso direto aos modelos de formulários:");
    
    try {
      console.log("- dynamicForm:", typeof prisma.dynamicForm);
      const forms = await prisma.dynamicForm.findMany({ take: 1 });
      console.log("  - Resultado:", forms.length > 0 ? "Encontrado" : "Nenhum dado");
    } catch (e) {
      console.error("  - Erro:", e.message);
    }
    
    try {
      console.log("- formField:", typeof prisma.formField);
      const fields = await prisma.formField.findMany({ take: 1 });
      console.log("  - Resultado:", fields.length > 0 ? "Encontrado" : "Nenhum dado");
    } catch (e) {
      console.error("  - Erro:", e.message);
    }
    
    try {
      console.log("- formSubmission:", typeof prisma.formSubmission);
      const submissions = await prisma.formSubmission.findMany({ take: 1 });
      console.log("  - Resultado:", submissions.length > 0 ? "Encontrado" : "Nenhum dado");
    } catch (e) {
      console.error("  - Erro:", e.message);
    }
  } catch (error) {
    console.error('Erro geral:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => console.log('Finalizado com sucesso'))
  .catch(e => console.error('Erro:', e));
