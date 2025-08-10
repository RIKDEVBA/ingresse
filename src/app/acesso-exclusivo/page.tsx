'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AcessoExclusivo() {
  const router = useRouter();
  const [documentId, setDocumentId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!documentId.trim()) {
      setError('Por favor, informe seu CPF ou RG');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/verify-presale', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ document_id: documentId.replace(/[^\d]/g, '') }),
      });

      const data = await response.json();

      if (response.ok) {
        // Salva o token na sessionStorage para usar na página de venda exclusiva
        sessionStorage.setItem('presale_token', data.token);
        router.push('/venda-exclusiva');
      } else {
        setError(data.message || 'Não foi possível verificar seu acesso');
      }
    } catch (err) {
      setError('Ocorreu um erro. Por favor, tente novamente mais tarde.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-16 container mx-auto px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="heading-lg text-center mb-6">ACESSO EXCLUSIVO</h1>
        <p className="text-text-secondary mb-8 text-center">
          Insira seu CPF ou RG para verificar se você tem acesso à pré-venda exclusiva.
        </p>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="documentId" className="block text-text-primary mb-2">
                CPF ou RG
              </label>
              <input
                id="documentId"
                type="text"
                className="form-input w-full"
                placeholder="Digite seu CPF ou RG"
                value={documentId}
                onChange={(e) => setDocumentId(e.target.value)}
                disabled={isLoading}
              />
              {error && (
                <p className="mt-2 text-red-500 text-sm">{error}</p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Verificando...' : 'Verificar Acesso'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-primary/20 text-center">
            <p className="text-text-secondary">
              Não tem acesso exclusivo?{' '}
              <Link href="/ingressos" className="text-primary hover:underline">
                Compre ingressos para o público geral
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
