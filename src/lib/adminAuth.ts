import { jwtVerify, SignJWT } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key_change_in_production';

export async function signAdminJWT(payload: any) {
  const secret = new TextEncoder().encode(JWT_SECRET);
  
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .setIssuedAt(Date.now())
    .sign(secret);
  
  return token;
}

export async function verifyAdminJWT(token: string) {
  try {
    console.log('Verificando token JWT:', token.substring(0, 15) + '...');
    console.log('JWT_SECRET usado:', JWT_SECRET.substring(0, 5) + '...');
    
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    
    console.log('Token JWT válido, payload:', JSON.stringify(payload));
    return payload;
  } catch (error) {
    console.error('Erro ao verificar token JWT:', error);
    return null;
  }
}

// Função para verificar se um usuário está autenticado como admin em rotas de API
export async function requireAdminAuth(request: Request) {
  // Para API routes, o token é fornecido via cabeçalho Authorization
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  
  const token = authHeader.substring(7);
  const payload = await verifyAdminJWT(token);
  
  return payload !== null;
}
