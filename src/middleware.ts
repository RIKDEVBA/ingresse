import { NextResponse, NextRequest } from 'next/server';

/**
 * Middleware desativado - permite acesso livre a todas as rotas
 * Não há mais verificações ou redirecionamentos
 */
export function middleware(request: NextRequest) {
  // Apenas retorna next(), sem nenhum processamento ou redirecionamento
  return NextResponse.next();
}

// Configurar o matcher para aplicar apenas nas rotas específicas
export const config = {
  matcher: [
    '/checkout/:path*',
    '/order/:path*', 
    '/payment/:path*'
  ]
};
