'use client';

import { useEffect, useState } from 'react';

interface RedirectHandlerProps {
  url: string;
}

export default function RedirectHandler({ url }: RedirectHandlerProps) {
  const [redirectStatus, setRedirectStatus] = useState('preparando');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [deviceInfo, setDeviceInfo] = useState({
    isMobile: false,
    isIOS: false,
    isAndroid: false,
    userAgent: ''
  });

  useEffect(() => {
    if (!url) return;
    
    // Coletar informações do dispositivo
    const ua = navigator.userAgent;
    const isMobile = /Mobile|Android|iPhone|iPad|iPod/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    
    setDeviceInfo({
      isMobile,
      isIOS,
      isAndroid,
      userAgent: ua
    });
    
    // Função para tentar redirecionamento
    const attemptRedirect = () => {
      try {
        setRedirectStatus('redirecionando');
        console.log(`Tentativa ${attempts + 1} de redirecionamento para: ${url}`);
        
        if (isMobile) {
          if (isIOS) {
            // iOS - usar window.open com _self
            console.log('Usando window.open para iOS');
            window.open(url, '_self');
          } else if (isAndroid) {
            // Android - usar location.replace
            console.log('Usando location.replace para Android');
            window.location.replace(url);
          } else {
            // Outros dispositivos móveis - tentar todas as abordagens
            console.log('Dispositivo móvel não identificado, tentando métodos alternativos');
            
            // Primeira tentativa: location.href
            if (attempts === 0) {
              window.location.href = url;
            } 
            // Segunda tentativa: location.assign
            else if (attempts === 1) {
              window.location.assign(url);
            }
            // Terceira tentativa: form submit
            else if (attempts === 2) {
              const form = document.createElement('form');
              form.method = 'GET';
              form.action = url;
              form.target = '_self';
              document.body.appendChild(form);
              form.submit();
            }
            // Quarta tentativa: iframe + window.open
            else if (attempts === 3) {
              const iframe = document.createElement('iframe');
              iframe.style.display = 'none';
              iframe.src = 'about:blank';
              document.body.appendChild(iframe);
              if (iframe.contentWindow) {
                iframe.contentWindow.location.href = url;
              }
            }
          }
        } else {
          // Desktop - usar o método padrão
          console.log('Usando location.href para desktop');
          window.location.href = url;
        }
        
        // Incrementar tentativas
        setAttempts(prev => prev + 1);
        
        // Se após 3 segundos ainda estivermos na mesma página, tentar novamente com outra abordagem
        const timeoutId = setTimeout(() => {
          if (document.visibilityState === 'visible' && attempts < 4) {
            console.log('Redirecionamento não concluído, tentando novamente...');
            setRedirectStatus('nova tentativa');
            attemptRedirect();
          } else if (attempts >= 4) {
            setRedirectStatus('falha');
            setErrorMessage('Não foi possível redirecionar automaticamente. Clique no botão abaixo para tentar manualmente.');
          }
        }, 3000);
        
        return () => clearTimeout(timeoutId);
      } catch (error) {
        console.error('Erro ao redirecionar:', error);
        setRedirectStatus('erro');
        setErrorMessage(`Erro ao redirecionar: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    };
    
    // Iniciar redirecionamento após um pequeno delay
    const initTimeout = setTimeout(() => {
      attemptRedirect();
    }, 500);
    
    return () => clearTimeout(initTimeout);
  }, [url, attempts]);

  // Renderizar mensagem e botão de redirecionamento manual
  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 p-6 rounded-lg max-w-md w-full text-center">
        <div className="mb-4">
          {redirectStatus === 'preparando' && (
            <div className="animate-pulse text-yellow-400 text-xl font-bold">
              Preparando redirecionamento...
            </div>
          )}
          
          {redirectStatus === 'redirecionando' && (
            <>
              <div className="animate-spin h-12 w-12 border-4 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
              <div className="text-yellow-400 text-xl font-bold">
                Redirecionando para o pagamento...
              </div>
            </>
          )}
          
          {redirectStatus === 'nova tentativa' && (
            <>
              <div className="animate-spin h-12 w-12 border-4 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
              <div className="text-yellow-400 text-xl font-bold">
                Nova tentativa de redirecionamento...
              </div>
              <div className="text-gray-400 mt-2">
                Tentativa {attempts} de 5
              </div>
            </>
          )}
          
          {(redirectStatus === 'falha' || redirectStatus === 'erro') && (
            <>
              <div className="text-red-500 text-xl font-bold mb-2">
                Falha no redirecionamento
              </div>
              {errorMessage && <p className="text-gray-300 mb-4">{errorMessage}</p>}
              
              <div className="mt-4">
                <a 
                  href={url} 
                  className="bg-yellow-600 text-white px-6 py-3 rounded-md font-bold inline-block hover:bg-yellow-700"
                  target="_self"
                >
                  Ir para pagamento manualmente
                </a>
              </div>
              
              <div className="mt-6 text-left text-xs text-gray-500 bg-gray-900 p-3 rounded-md">
                <p className="font-semibold mb-1">Informações do dispositivo:</p>
                <p>Dispositivo móvel: {deviceInfo.isMobile ? 'Sim' : 'Não'}</p>
                <p>iOS: {deviceInfo.isIOS ? 'Sim' : 'Não'}</p>
                <p>Android: {deviceInfo.isAndroid ? 'Sim' : 'Não'}</p>
                <p className="truncate">User Agent: {deviceInfo.userAgent}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
