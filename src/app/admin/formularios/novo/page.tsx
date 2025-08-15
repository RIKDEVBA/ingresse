'use client';

import { useRouter } from 'next/navigation';
import { DocumentTextIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function NovoFormulario() {
  const router = useRouter();

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-3">
        <DocumentTextIcon className="h-8 w-8 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">
          Novo Formulário
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <p className="text-gray-700 mb-6">
          Clique no botão abaixo para começar a criar seu novo formulário personalizado.
        </p>
        <button
          onClick={() => router.push('/admin/formularios/criar')}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          Criar Novo Formulário
        </button>
      </div>
    </div>
  );
}
