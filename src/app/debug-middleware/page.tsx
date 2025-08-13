'use client';

import { useState } from 'react';

export default function MiddlewarePage() {
  const [showCode, setShowCode] = useState(true);
  
  const middlewareCode = `import { NextResponse, NextRequest } from 'next/server';
 
// Rotas que requerem um carrinho não-vazio
const PROTECTED_ROUTES = ['/checkout', '/order/feedback', '/payment'];

// Rotas que devem ser excluídas da verificação para evitar loops infinitos
const EXCLUDED_ROUTES = [
  '/verificar-carrinho', 
  '/carrinho-vazio', 
  '/api/', 
  '/tickets', 
  '/_next', 
  '/favicon.ico',
  '/images/',
  '/logos/',
  '/public/',
  '/static/'
];

/**
 * Middleware para verificar se o usuário tem itens no carrinho antes de acessar rotas protegidas
 */
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const timestamp = new Date().toISOString();
  
  // Para depuração: logar o caminho atual no console do servidor
  console.log(\`[Middleware \${timestamp}] Verificando rota: \${path}\`);
  
  // Verificar se a rota atual deve ser excluída da verificação
  const isExcluded = EXCLUDED_ROUTES.some(route => path.startsWith(route));
  if (isExcluded) {
    console.log(\`[Middleware \${timestamp}] Rota excluída: \${path}\`);
    return NextResponse.next();
  }
  
  // Verificar se a rota atual está protegida
  const isProtectedRoute = PROTECTED_ROUTES.some(route => path.startsWith(route));
  
  if (isProtectedRoute) {
    // Obter a URL de retorno após a verificação do carrinho
    const returnUrl = encodeURIComponent(path);
    const redirectUrl = \`/verificar-carrinho?returnUrl=\${returnUrl}&t=\${Date.now()}\`;
    
    console.log(\`[Middleware \${timestamp}] Redirecionando para: \${redirectUrl}\`);
    
    // Redirecionar para página de verificação de carrinho com URL de retorno
    // Adicionamos um timestamp para evitar problemas de cache
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }
 
  return NextResponse.next();
}

// Configurar o matcher para aplicar apenas nas rotas específicas
export const config = {
  matcher: [
    '/checkout/:path*',
    '/order/:path*', 
    '/payment/:path*'
  ]
};`;

  // Adicionar uma nova rota ao middleware
  const [newRoute, setNewRoute] = useState('');
  const [newExcludedRoute, setNewExcludedRoute] = useState('');
  const [testUrl, setTestUrl] = useState('/checkout');
  const [testResult, setTestResult] = useState<string | null>(null);
  
  const addProtectedRoute = () => {
    // Esta função apenas simula a adição (o código real precisaria ser editado manualmente)
    if (!newRoute) return;
    
    alert(`Para adicionar a rota protegida "${newRoute}", edite o arquivo src/middleware.ts e adicione "${newRoute}" ao array PROTECTED_ROUTES.`);
    setNewRoute('');
  };
  
  const addExcludedRoute = () => {
    // Esta função apenas simula a adição (o código real precisaria ser editado manualmente)
    if (!newExcludedRoute) return;
    
    alert(`Para excluir a rota "${newExcludedRoute}" da verificação, edite o arquivo src/middleware.ts e adicione "${newExcludedRoute}" ao array EXCLUDED_ROUTES.`);
    setNewExcludedRoute('');
  };
  
  const testMiddleware = () => {
    // Verificar se a URL seria redirecionada pelo middleware
    const url = testUrl.trim();
    
    // Simular a lógica do middleware
    const isExcluded = [
      '/verificar-carrinho', 
      '/carrinho-vazio', 
      '/api/', 
      '/tickets', 
      '/_next', 
      '/favicon.ico',
      '/images/',
      '/logos/',
      '/public/',
      '/static/'
    ].some(route => url.startsWith(route));
    
    if (isExcluded) {
      setTestResult(`A URL ${url} seria EXCLUÍDA da verificação e continuaria normalmente.`);
      return;
    }
    
    const isProtected = ['/checkout', '/order/feedback', '/payment'].some(
      route => url.startsWith(route)
    );
    
    if (isProtected) {
      const returnUrl = encodeURIComponent(url);
      const redirectUrl = `/verificar-carrinho?returnUrl=${returnUrl}`;
      setTestResult(`A URL ${url} seria REDIRECIONADA para ${redirectUrl}`);
    } else {
      setTestResult(`A URL ${url} NÃO seria afetada pelo middleware e continuaria normalmente.`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-amber-500 mb-6 text-center">Middleware Debugger</h1>
        
        {/* Controles */}
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={() => setShowCode(!showCode)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 rounded-md text-white"
          >
            {showCode ? 'Ocultar Código' : 'Mostrar Código'}
          </button>
          
          <div className="space-x-3">
            <a 
              href="/diagnostico-carrinho"
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white inline-block"
            >
              Diagnóstico
            </a>
            
            <a 
              href="/debug-carrinho"
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white inline-block"
            >
              Debug Carrinho
            </a>
          </div>
        </div>
        
        {/* Código do Middleware */}
        {showCode && (
          <div className="mb-8 bg-gray-900 rounded-lg p-6 border border-gray-800 overflow-hidden">
            <h2 className="text-xl font-bold text-white mb-4">Código do Middleware</h2>
            <pre className="overflow-auto text-gray-300 text-sm bg-black/50 p-4 rounded-md" style={{maxHeight: '400px'}}>
              {middlewareCode}
            </pre>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Teste de URL */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">Testar URL</h2>
            
            <div className="mb-4">
              <label className="block text-gray-400 mb-2">Digite uma URL para testar:</label>
              <input 
                type="text" 
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
                placeholder="/checkout"
              />
            </div>
            
            <button 
              onClick={testMiddleware}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-md text-white"
            >
              Testar URL
            </button>
            
            {testResult && (
              <div className="mt-4 p-3 bg-black/30 rounded-md border border-gray-700">
                <span className="text-amber-400 font-medium">Resultado:</span>
                <p className="text-gray-300 mt-1">{testResult}</p>
              </div>
            )}
          </div>
          
          {/* Configuração */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">Configuração (Simulação)</h2>
            
            <div className="mb-6">
              <h3 className="font-medium text-amber-400 mb-2">Adicionar Rota Protegida:</h3>
              <div className="flex">
                <input 
                  type="text" 
                  value={newRoute}
                  onChange={(e) => setNewRoute(e.target.value)}
                  className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-l-md text-white"
                  placeholder="/nova-rota"
                />
                <button 
                  onClick={addProtectedRoute}
                  className="px-4 py-2 bg-green-700 hover:bg-green-800 rounded-r-md text-white"
                >
                  Adicionar
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Exemplo: /minha-rota-protegida
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-amber-400 mb-2">Adicionar Rota Excluída:</h3>
              <div className="flex">
                <input 
                  type="text" 
                  value={newExcludedRoute}
                  onChange={(e) => setNewExcludedRoute(e.target.value)}
                  className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-l-md text-white"
                  placeholder="/rota-excluida"
                />
                <button 
                  onClick={addExcludedRoute}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 rounded-r-md text-white"
                >
                  Excluir
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Exemplo: /minha-rota-excluida
              </p>
            </div>
          </div>
        </div>
        
        {/* Informações */}
        <div className="bg-black/50 backdrop-blur-md p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-bold text-amber-400 mb-4">Informações</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-white">Como funciona o middleware?</h3>
              <p className="text-gray-400 text-sm">
                O middleware é executado antes de cada solicitação para as rotas especificadas no matcher.
                Ele verifica se a URL corresponde a uma rota protegida e, se for o caso, redireciona para
                a página de verificação do carrinho.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-white">Rotas Protegidas</h3>
              <p className="text-gray-400 text-sm mb-2">
                Estas rotas exigem um carrinho não-vazio:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm">
                <li>/checkout</li>
                <li>/order/feedback</li>
                <li>/payment</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-white">Rotas Excluídas</h3>
              <p className="text-gray-400 text-sm mb-2">
                Estas rotas são excluídas da verificação para evitar loops infinitos:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm">
                <li>/verificar-carrinho</li>
                <li>/carrinho-vazio</li>
                <li>/api/</li>
                <li>/tickets</li>
                <li>/_next</li>
                <li>Arquivos estáticos (favicon.ico, imagens, etc)</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-white">Matcher do Middleware</h3>
              <p className="text-gray-400 text-sm mb-2">
                O middleware é aplicado apenas nestas rotas:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm">
                <li>/checkout/:path*</li>
                <li>/order/:path*</li>
                <li>/payment/:path*</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Links para Navegação */}
        <div className="mt-8 text-center">
          <p className="text-gray-400 mb-3">Links Úteis</p>
          
          <div className="flex flex-wrap justify-center gap-3">
            <a href="/tickets" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
              Tickets
            </a>
            <a href="/verificar-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
              Verificar Carrinho
            </a>
            <a href="/diagnostico-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
              Diagnóstico
            </a>
            <a href="/corrigir-carrinho" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
              Corrigir Carrinho
            </a>
            <a href="/" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm">
              Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
