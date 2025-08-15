'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function MaintenanceCheck() {
  const router = useRouter();
  const [bypassActive, setBypassActive] = useState(false);

  useEffect(() => {
    // Verificar se o bypass está ativo pelos cookies
    const checkBypassCookies = () => {
      const hasBypassCookie = document.cookie.includes('maintenance-bypass=true');
      const hasBypassJsCookie = document.cookie.includes('maintenance-bypass-js=true');
      return hasBypassCookie || hasBypassJsCookie;
    };
    
    // Se o bypass já estiver ativo, não precisamos verificar o status de manutenção
    if (checkBypassCookies()) {
      console.log('MaintenanceCheck: Bypass ativo detectado via cookies');
      setBypassActive(true);
      return;
    }

    // Verificar o status de manutenção periodicamente
    const checkMaintenanceStatus = async () => {
      try {
        console.log('MaintenanceCheck: Verificando status de manutenção');
        const response = await fetch('/api/settings/status', {
          cache: 'no-store',
          next: { revalidate: 0 },
          credentials: 'include' // Importante: enviar cookies com a requisição
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('MaintenanceCheck: Status recebido', data);
          
          // Se o bypass estiver ativo, registrar isso
          if (data.bypassActive) {
            console.log('MaintenanceCheck: Bypass ativo detectado via API');
            setBypassActive(true);
            return;
          }
          
          // Se o site estiver em modo de manutenção e não estivermos na página de manutenção
          if (data.maintenanceMode && window.location.pathname !== '/manutencao') {
            console.log('MaintenanceCheck: Redirecionando para manutenção');
            // Redirecionar para a página de manutenção
            router.push('/manutencao');
          }
        }
      } catch (error) {
        console.error('Erro ao verificar status de manutenção:', error);
      }
    };

    // Verificar imediatamente
    checkMaintenanceStatus();
    
    // Apenas configurar o intervalo se o bypass não estiver ativo
    if (!bypassActive) {
      // Verificar a cada 60 segundos
      const interval = setInterval(checkMaintenanceStatus, 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [router, bypassActive]);

  // Este componente não renderiza nada visualmente
  return null;
}
