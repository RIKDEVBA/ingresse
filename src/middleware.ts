import { NextResponse, NextRequest } from 'next/server';

// Caminhos que devem ser sempre acessíveis, mesmo em modo de manutenção
const ALLOWED_PATHS = [
  '/api/settings/validate-pin',
  '/api/settings/status',
  '/api/auth/signin',
  '/api/auth/callback',
  '/api/auth/session',
  '/api/auth/providers',
  '/api/auth/csrf',
  '/api/admin/login',
  '/api/admin/settings/maintenance',
  '/admin/login',
  '/admin/configuracoes/manutencao',
  '/admin/settings/maintenance',
  '/manutencao',
  // Adicionar outros caminhos do admin necessários para login e gestão
];

// Caminhos de recursos estáticos que devem ser sempre acessíveis
const STATIC_PATHS = [
  '/_next/',
  '/images/',
  '/logos/',
  '/favicon.ico',
];

/**
 * Middleware de autenticação e proteção de rotas
 * Com suporte ao modo de manutenção
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Permitir sempre acesso a recursos estáticos
  if (STATIC_PATHS.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Permitir sempre acesso a rotas de autenticação e específicas
  if (ALLOWED_PATHS.includes(pathname) || pathname.includes('/api/auth/')) {
    return NextResponse.next();
  }

  // Verificar o modo de manutenção (exceto para rotas permitidas)
  if (!pathname.startsWith('/admin')) {
    try {
      // Verificar o cookie de bypass de manutenção
      const bypassCookie = request.cookies.get('maintenance-bypass');
      const bypassJsCookie = request.cookies.get('maintenance-bypass-js');
      const maintenanceModeCookie = request.cookies.get('maintenance-mode-active');
      
      // Log para depuração
      console.log('Middleware - Cookies:', { 
        bypassCookie: bypassCookie?.value, 
        bypassJsCookie: bypassJsCookie?.value,
        maintenanceModeCookie: maintenanceModeCookie?.value,
        path: pathname
      });
      
      if (maintenanceModeCookie?.value === 'true') {
        // Se tiver qualquer um dos cookies de bypass válido, permite o acesso
        if (bypassCookie?.value === 'true' || bypassJsCookie?.value === 'true') {
          console.log('Bypass de manutenção ativo para:', pathname);
          return NextResponse.next();
        }
        
        // Caso contrário, redireciona para a página de manutenção
        // Mas não redireciona se já estiver na página de manutenção
        if (pathname !== '/manutencao') {
          console.log('Redirecionando para manutenção:', pathname);
          const maintenanceUrl = new URL('/manutencao', request.url);
          return NextResponse.redirect(maintenanceUrl);
        }
      }
    } catch (error) {
      console.error('Erro no middleware de manutenção:', error);
      // Em caso de erro, permitir o acesso para evitar bloquear o site
    }
  }

  // Para as outras rotas do site normal
  if (pathname.startsWith('/checkout') || pathname.startsWith('/order') || pathname.startsWith('/payment')) {
    // Aqui pode ficar a lógica para verificar carrinho ou outras verificações do fluxo de compra
    // Por enquanto, vamos permitir acesso livre
  }

  return NextResponse.next();
}

// Configurar o matcher para aplicar em todas as rotas relevantes
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
