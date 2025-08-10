import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../../src/generated/prisma';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

// Usando o cliente Prisma gerado no caminho específico
const prisma = new PrismaClient();

// Função para gerar token JWT
async function generateToken(payload: any) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default_secret_key_change_in_production');
  
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .setIssuedAt(Date.now())
    .sign(secret);
  
  return token;
}

export async function POST(request: NextRequest) {
  try {
    const { usuario, password } = await request.json();

    // Validação dos campos
    if (!usuario || !password) {
      return NextResponse.json(
        { error: "Usuário e senha são obrigatórios" },
        { status: 400 }
      );
    }

    // Buscar usuário no banco de dados
    const admin = await prisma.admin.findUnique({
      where: { email: usuario }
    });

    // Verificar se usuário existe
    if (!admin) {
      return NextResponse.json(
        { error: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    // Verificar senha usando o campo passwordHash do schema
    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Credenciais inválidas" },
        { status: 401 }
      );
    }

    // Gerar token JWT
    const token = await generateToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: "admin"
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
