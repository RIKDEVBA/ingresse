'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Página de redirecionamento para o caminho correto das configurações de manutenção
export default function MaintenanceSettingsRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirecionando para o caminho correto
    router.replace('/admin/configuracoes/manutencao');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">Redirecionando...</h2>
        <p className="text-gray-600">Você está sendo redirecionado para a página de configurações de manutenção.</p>
      </div>
    </div>
  );
}
