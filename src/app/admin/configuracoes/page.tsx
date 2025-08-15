import Link from 'next/link';
import { CogIcon, CreditCardIcon, ShieldExclamationIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-5">
        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Configurações do Sistema
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Gerencie as configurações gerais do sistema
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card de Configurações de Manutenção */}
        <Link href="/admin/configuracoes/manutencao">
          <div className="bg-white shadow rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                  <ShieldExclamationIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Modo de Manutenção</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Ative ou desative o modo de manutenção do site
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3">
              <div className="text-sm">
                <span className="font-medium text-blue-600 hover:text-blue-500">
                  Configurar modo de manutenção &rarr;
                </span>
              </div>
            </div>
          </div>
        </Link>

        {/* Card de Configurações do Mercado Pago */}
        <Link href="/admin/configuracoes/mercadopago">
          <div className="bg-white shadow rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                  <CreditCardIcon className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Mercado Pago</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Configure as chaves de API e integrações do Mercado Pago
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3">
              <div className="text-sm">
                <span className="font-medium text-green-600 hover:text-green-500">
                  Configurar Mercado Pago &rarr;
                </span>
              </div>
            </div>
          </div>
        </Link>

        {/* Card de Configuração de Pixels & Rastreamento */}
        <Link href="/admin/configuracoes/pixels">
          <div className="bg-white shadow rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-orange-100 rounded-md p-3">
                  <ChartBarIcon className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Pixels & Rastreamento</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Configure pixels do Meta, Google Ads e scripts customizados
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3">
              <div className="text-sm">
                <span className="font-medium text-orange-600 hover:text-orange-500">
                  Configurar rastreamento &rarr;
                </span>
              </div>
            </div>
          </div>
        </Link>

        {/* Card de Configurações Gerais (para futura expansão) */}
        <Link href="/admin/configuracoes/geral">
          <div className="bg-white shadow rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                  <CogIcon className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Configurações Gerais</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Outras configurações e parâmetros do sistema
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3">
              <div className="text-sm">
                <span className="font-medium text-purple-600 hover:text-purple-500">
                  Acessar configurações gerais &rarr;
                </span>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
