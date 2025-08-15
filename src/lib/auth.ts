import { compare, hash } from 'bcrypt';
import * as crypto from 'crypto';
import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from './prisma';

// Função para gerar um hash de senha seguro
export async function hashPassword(password: string): Promise<string> {
  return await hash(password, 10);
}

// Função para verificar uma senha contra um hash
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await compare(password, hashedPassword);
}

// Gerar um token de autenticação
export function generateAuthToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Gerar token de 6 dígitos para recuperação de senha
export function generateRecoveryToken(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Verificar se um usuário é administrador pelo token JWT
export async function verifyAdmin(request: NextRequest) {
  try {
    // Extrair token do cabeçalho Authorization
    const authHeader = request.headers.get('Authorization');
    console.log('Auth Header:', authHeader);
    
    // Também verificar se o token está sendo passado pelo cabeçalho admin-token
    const adminToken = request.headers.get('admin-token');
    console.log('Admin Token Header:', adminToken);
    
    // Testar cookies também
    const cookies = request.cookies;
    console.log('Cookies:', JSON.stringify(cookies.getAll()));
    
    // Verificar primeiro o Authorization
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7); // Remove 'Bearer ' do token
      console.log('Usando token do Authorization header');
      return await verifyJwtToken(token);
    }
    
    // Se não tiver Authorization, tentar usar admin-token
    if (adminToken) {
      console.log('Usando token do admin-token header');
      return await verifyJwtToken(adminToken);
    }
    
    console.log('Nenhum token válido encontrado');
    return null;
  } catch (error) {
    console.error('Erro na verificação do administrador:', error);
    return null;
  }
}

// Função auxiliar para verificar o token JWT
async function verifyJwtToken(token: string) {
  try {
    // Verificar e decodificar o token
    const secretKey = process.env.JWT_SECRET || 'default_jwt_secret';
    console.log('JWT Secret usado:', secretKey.substring(0, 5) + '...');
    console.log('Token a ser verificado:', token.substring(0, 15) + '...');
    
    const decoded = jwt.verify(token, secretKey) as { id: string, email: string };
    console.log('Token decodificado:', decoded);

    if (!decoded || !decoded.id) {
      console.log('Token inválido: payload não contém ID');
      return null;
    }

    // Buscar administrador no banco
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true
      }
    });

    // Verificar se o admin existe e está ativo
    if (!admin) {
      console.log('Admin não encontrado no banco de dados');
      return null;
    }
    
    if (!admin.isActive) {
      console.log('Admin está inativo');
      return null;
    }
    
    console.log('Admin verificado com sucesso:', admin.email);
    return admin;
  } catch (error) {
    console.error('Erro na verificação do token JWT:', error);
    return null;
  }
}
