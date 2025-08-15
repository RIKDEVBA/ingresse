const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkForms() {
  try {
    // Verificar formulários
    const forms = await prisma.dynamicForm.findMany({
      include: {
        fields: true,
        _count: {
          select: {
            submissions: true
          }
        }
      }
    });

    console.log('Total de formulários:', forms.length);
    console.log('Detalhes dos formulários:');
    
    forms.forEach(form => {
      console.log(`\nFormulário: ${form.title} (${form.slug})`);
      console.log(`ID: ${form.id}`);
      console.log(`Status: ${form.isActive ? 'Ativo' : 'Inativo'}`);
      console.log(`Campos: ${form.fields.length}`);
      console.log(`Submissões: ${form._count.submissions}`);
      
      if (form.fields.length > 0) {
        console.log('Campos:');
        form.fields.forEach(field => {
          console.log(`  - ${field.label} (${field.fieldType})`);
        });
      }
    });

  } catch (error) {
    console.error('Erro ao verificar formulários:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkForms();
