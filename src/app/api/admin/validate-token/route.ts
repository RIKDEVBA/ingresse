import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminJWT } from '@/lib/adminAuth';

export async function GET(request: NextRequest) {
  try {
    console.log('API validate-token chamada');
    
    // Obter token do cabeçalho Authorization
    const authHeader = request.headers.get('Authorization');
    console.log('Authorization header:', authHeader ? `${authHeader.substring(0, 15)}...` : 'não presente');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('Token não fornecido no cabeçalho');
      return NextResponse.json(
        { error: 'Token não fornecido' },
        { status: 401 }
      );
    }
    
    const token = authHeader.substring(7);
    console.log('Token extraído:', token.substring(0, 15) + '...');
    
    // Verificar validade do token
    console.log('Verificando token JWT...');
    const payload = await verifyAdminJWT(token);
    console.log('Resultado da verificação:', payload ? 'válido' : 'inválido');
    
    if (!payload) {
      console.log('Token inválido');
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 401 }
      );
    }
    
    // Token válido
    console.log('Token válido, respondendo com sucesso');
    return NextResponse.json({
      valid: true,
      user: {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role
      }
    });
  } catch (error) {
    console.error('Erro ao validar token:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
