'use client';

import { useState, useEffect } from 'react';

export default function RedirectDebugger() {
  const [debugInfo, setDebugInfo] = useState({
    userAgent: '',
    isMobile: false,
    isIOS: false,
    isAndroid: false,
    screenWidth: 0,
    screenHeight: 0,
    viewportWidth: 0,
    viewportHeight: 0
  });

  useEffect(() => {
    const ua = navigator.userAgent;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    setDebugInfo({
      userAgent: ua,
      isMobile: /Mobile|Android|iPhone|iPad|iPod/i.test(ua),
      isIOS: /iPhone|iPad|iPod/i.test(ua),
      isAndroid: /Android/i.test(ua),
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      viewportWidth: width,
      viewportHeight: height
    });
  }, []);

  // Função para simular o redirecionamento
  const testRedirect = () => {
    const testUrl = 'https://www.mercadopago.com.br';
    console.log(`Testando redirecionamento para: ${testUrl}`);
    
    // Usar setTimeout para garantir que o console.log seja executado antes do redirecionamento
    setTimeout(() => {
      window.location.href = testUrl;
    }, 500);
  };

  return (
    <div className="bg-gray-800 p-4 my-4 rounded-lg text-sm">
      <h3 className="font-bold text-yellow-400 mb-2">🔍 Depurador de Redirecionamento</h3>
      <div className="space-y-1 text-gray-300">
        <p><strong>User Agent:</strong> {debugInfo.userAgent}</p>
        <p><strong>É dispositivo móvel?</strong> {debugInfo.isMobile ? 'Sim' : 'Não'}</p>
        <p><strong>Sistema:</strong> {debugInfo.isIOS ? 'iOS' : debugInfo.isAndroid ? 'Android' : 'Outro'}</p>
        <p><strong>Tela:</strong> {debugInfo.screenWidth}x{debugInfo.screenHeight}</p>
        <p><strong>Viewport:</strong> {debugInfo.viewportWidth}x{debugInfo.viewportHeight}</p>
      </div>
      <div className="mt-3">
        <button 
          onClick={testRedirect}
          className="bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700"
        >
          Testar Redirecionamento
        </button>
      </div>
    </div>
  );
}
