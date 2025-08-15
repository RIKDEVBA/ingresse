'use client';

import Link from 'next/link';
import { CogIcon, WrenchIcon, ShieldExclamationIcon, CreditCardIcon } from '@heroicons/react/24/outline';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-5">
        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Configurações
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Configure diferentes aspectos do sistema
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card para Manutenção */}
        <Link 
          href="/admin/configuracoes/manutencao"
          className="block p-6 bg-white shadow rounded-lg hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center mb-4">
            <ShieldExclamationIcon className="h-8 w-8 text-orange-500 mr-3" />
            <h3 className="text-lg font-medium text-gray-900">Modo de Manutenção</h3>
          </div>
          <p className="text-gray-600">
            Configure o modo de manutenção do site com mensagens personalizadas e contagem regressiva.
          </p>
        </Link>

        {/* Card para Mercado Pago */}
        <Link 
          href="/admin/configuracoes/mercadopago"
          className="block p-6 bg-white shadow rounded-lg hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center mb-4">
            <CreditCardIcon className="h-8 w-8 text-green-500 mr-3" />
            <h3 className="text-lg font-medium text-gray-900">Mercado Pago</h3>
          </div>
          <p className="text-gray-600">
            Configure as chaves de API e integrações do Mercado Pago para processamento de pagamentos.
          </p>
        </Link>

        {/* Adicione outros cards de configuração conforme necessário */}
      </div>
    </div>
  );
}
