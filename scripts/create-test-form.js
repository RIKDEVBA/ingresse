const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkForms() {
  try {
    const forms = await prisma.dynamicForm.findMany();
    
    console.log('Formulários encontrados:');
    forms.forEach(form => {
      console.log(`- ${form.title} (${form.slug}): ${form.isActive ? 'Ativo' : 'Inativo'}`);
    });
    
    if (forms.length === 0) {
      console.log('Nenhum formulário encontrado.');
      
      // Criar um formulário de teste
      const testForm = await prisma.dynamicForm.create({
        data: {
          title: 'Cadastro para Excursões',
          description: 'Preencha para se cadastrar em nossas excursões',
          slug: 'cadastro-excurses',
          isActive: true,
          fields: {
            create: [
              {
                label: 'Nome Completo',
                fieldType: 'TEXT',
                placeholder: 'Digite seu nome completo',
                helpText: 'Digite seu nome completo como consta no documento',
                isRequired: true,
                order: 1
              },
              {
                label: 'Email',
                fieldType: 'EMAIL',
                placeholder: 'Digite seu email',
                helpText: 'Informe um email válido para contato',
                isRequired: true,
                order: 2
              },
              {
                label: 'Telefone',
                fieldType: 'PHONE',
                placeholder: '(99) 99999-9999',
                helpText: 'Informe seu telefone com DDD',
                isRequired: true,
                order: 3
              },
              {
                label: 'Excursão',
                fieldType: 'SELECT',
                placeholder: 'Selecione a excursão',
                options: 'Canion do Xingó,Praia do Gunga,Maragogi,Pia do Carro',
                isRequired: true,
                order: 4
              },
              {
                label: 'Data de Nascimento',
                fieldType: 'DATE',
                isRequired: true,
                order: 5
              },
              {
                label: 'Observações',
                fieldType: 'TEXTAREA',
                placeholder: 'Observações adicionais',
                isRequired: false,
                order: 6
              }
            ]
          }
        }
      });
      
      console.log('Formulário de teste criado:');
      console.log(`- ${testForm.title} (${testForm.slug}): ${testForm.isActive ? 'Ativo' : 'Inativo'}`);
    }

  } catch (error) {
    console.error('Erro:', error);
  } finally {
    await prisma.$disconnect();
    console.log('Desconectado do banco de dados.');
  }
}

checkForms();
