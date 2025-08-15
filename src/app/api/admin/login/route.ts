import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { signAdminJWT } from '@/lib/adminAuth';

// Usando o cliente Prisma gerado no caminho específico
const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  console.log("API de login chamada");
  try {
    const body = await request.json();
    console.log("Corpo da requisição:", { ...body, password: '***' });
    
    const { usuario, password } = body;

    // Validação dos campos
    if (!usuario || !password) {
      console.log("Validação falhou: campos em falta");
      return NextResponse.json(
        { error: "Usuário e senha são obrigatórios" },
        { status: 400 }
      );
    }

    // Buscar usuário no banco de dados
    console.log("Buscando usuário:", usuario);
    let admin = await prisma.admin.findUnique({
      where: { email: usuario }
    });

    // Se não encontrar pelo email, tentar pelo campo usuario
    if (!admin) {
      admin = await prisma.admin.findUnique({
        where: { usuario: usuario }
      });
    }
    
    console.log("Resultado da busca:", admin ? "Usuário encontrado" : "Usuário não encontrado");

    // Verificar se usuário existe
    if (!admin) {
      console.log("Autenticação falhou: usuário não encontrado");
      return NextResponse.json(
        { error: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    // Verificar senha usando o campo passwordHash do schema
    console.log("Verificando senha...");
    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    console.log("Senha válida:", isPasswordValid);
    
    if (!isPasswordValid) {
      console.log("Autenticação falhou: senha incorreta");
      return NextResponse.json(
        { error: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    // Gerar token JWT
    console.log("Gerando token JWT...");
    const token = await signAdminJWT({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: "admin"
    });

    // Atualizar lastLogin
    await prisma.admin.update({
      where: { id: admin.id },
      data: { 
        lastLogin: new Date() 
      }
    });

    // Registrar atividade de login
    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'LOGIN',
        details: 'Login bem-sucedido',
        ipAddress,
        userAgent
      }
    });

    // Retornar resposta com token
    return NextResponse.json({
      success: true,
      token,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name
      }
    });
  } catch (error) {
    console.error("Erro no login de admin:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
