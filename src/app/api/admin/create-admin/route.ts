import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação do administrador atual
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Não autorizado' }, 
        { status: 401 }
      );
    }

    // Extrair e validar token (esta parte depende da sua implementação de autenticação)
    const token = authHeader.split(' ')[1];
    
    // Aqui você deve validar o token e garantir que o usuário tem permissão para criar admins
    // Esse é um exemplo simplificado que verifica se o token existe
    // Em uma implementação real, você deve validar o token apropriadamente
    
    // Processar os dados do formulário
    const { name, email, username, password } = await request.json();

    // Validação básica
    if (!name || !email || !username || !password) {
      return NextResponse.json(
        { message: 'Todos os campos são obrigatórios' }, 
        { status: 400 }
      );
    }

    // Verificar se o e-mail já está em uso
    const existingUserByEmail = await prisma.admin.findFirst({
      where: { email }
    });

    if (existingUserByEmail) {
      return NextResponse.json(
        { message: 'Este e-mail já está em uso' }, 
        { status: 400 }
      );
    }

    // Como o campo usuario pode ser null, precisamos verificar de forma diferente
    const existingUserByUsername = await prisma.admin.findFirst({
      where: {
        usuario: {
          equals: username
        }
      }
    });

    if (existingUserByUsername) {
      return NextResponse.json(
        { message: 'Este nome de usuário já está em uso' }, 
        { status: 400 }
      );
    }

    // Gerar hash da senha
    const hashedPassword = await hashPassword(password);

    // Criar o administrador no banco de dados
    const newAdmin = await prisma.admin.create({
      data: {
        name,
        email,
        usuario: username,
        passwordHash: hashedPassword,
        role: 'admin',
        isActive: true
      }
    });

    // Remover a senha da resposta
    const { passwordHash: _, ...adminData } = newAdmin;

    return NextResponse.json({
      message: 'Administrador criado com sucesso',
      admin: adminData
    }, { status: 201 });
  } catch (error: any) {
    console.error('Erro ao criar administrador:', error);
    
    return NextResponse.json(
      { message: `Erro ao criar administrador: ${error.message}` }, 
      { status: 500 }
    );
  }
}
