const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSubmissions() {
  try {
    const submissions = await prisma.formSubmission.findMany({
      include: {
        form: true
      }
    });

    console.log('Total de submissões:', submissions.length);
    
    if (submissions.length > 0) {
      console.log('\nDetalhes das submissões:');
      submissions.forEach((submission, index) => {
        console.log(`\nSubmissão #${index + 1}:`);
        console.log(`ID: ${submission.id}`);
        console.log(`Formulário: ${submission.form.title} (${submission.formId})`);
        console.log(`Data: ${submission.submittedAt}`);
        console.log(`Dados:`, JSON.stringify(submission.data, null, 2));
      });
    } else {
      console.log('Nenhuma submissão encontrada.');
    }
    
  } catch (error) {
    console.error('Erro ao buscar submissões:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSubmissions();
