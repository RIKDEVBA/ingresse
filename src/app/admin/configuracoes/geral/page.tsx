'use client';

import { useState, useEffect } from 'react';
import { CogIcon } from '@heroicons/react/24/outline';

export default function ConfiguracoesGerais() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="border-b border-gray-200 pb-5">
        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Configurações Gerais
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Gerencie configurações gerais do sistema
        </p>
      </div>

      {/* Conteúdo em construção */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-8 text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
            <CogIcon className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Configurações em Desenvolvimento</h3>
          <p className="mt-2 text-sm text-gray-500">
            Esta seção está em desenvolvimento. Em breve você poderá configurar mais opções do sistema por aqui.
          </p>
        </div>
      </div>

      {/* Sugestões futuras */}
      <div className="bg-blue-50 p-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Configurações Futuras
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Personalização de cores e aparência do site</li>
                <li>Configurações de e-mail para notificações</li>
                <li>Opções de redes sociais e compartilhamento</li>
                <li>Regras de comissão para divulgadores</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
