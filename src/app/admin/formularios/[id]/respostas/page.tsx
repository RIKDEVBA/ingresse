'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  DocumentTextIcon, 
  ArrowDownTrayIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface FormSubmission {
  id: string;
  data: any;
  submittedAt: string;
  ipAddress?: string;
  userAgent?: string;
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function FormularioRespostas({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [formTitle, setFormTitle] = useState<string>('');
  const [formFields, setFormFields] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmission | null>(null);

  // Carregar respostas do formulário
  const loadSubmissions = async (page = 1) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('admin-token');
      
      if (!token) {
        setError('Autenticação necessária');
        setIsLoading(false);
        return;
      }
      
      const response = await fetch(`/api/admin/forms/${params.id}/submissions?page=${page}&limit=${pagination.limit}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'admin-token': token
        }
      });
      
      if (!response.ok) {
        throw new Error('Erro ao carregar respostas');
      }
      
      const data = await response.json();
      setFormTitle(data.formTitle);
      setFormFields(data.formFields);
      setSubmissions(data.submissions);
      setPagination(data.pagination);
    } catch (error: any) {
      console.error('Erro ao carregar respostas:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar dados na inicialização
  useEffect(() => {
    loadSubmissions();
  }, [params.id]);

  // Função para formatar data
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Função para exportar para CSV
  const handleExportCSV = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('admin-token');
      
      if (!token) {
        setError('Autenticação necessária');
        setIsLoading(false);
        return;
      }
      
      const response = await fetch(`/api/admin/forms/${params.id}/submissions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'admin-token': token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: 'export_csv' })
      });
      
      if (!response.ok) {
        throw new Error('Erro ao exportar respostas');
      }
      
      // Obter o blob do CSV
      const blob = await response.blob();
      
      // Criar URL para download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `respostas-formulario-${params.id}-${new Date().toISOString().slice(0, 10)}.csv`;
      
      // Adicionar link ao DOM e clicar para iniciar download
      document.body.appendChild(a);
      a.click();
      
      // Limpar
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error: any) {
      console.error('Erro ao exportar respostas:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Função para mudar de página
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      loadSubmissions(newPage);
    }
  };

  // Função para exibir detalhes de uma submissão
  const handleViewSubmission = (submission: FormSubmission) => {
    setSelectedSubmission(submission);
  };

  // Função para fechar modal de detalhes
  const handleCloseModal = () => {
    setSelectedSubmission(null);
  };

  if (isLoading && submissions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm text-gray-500">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Carregando respostas...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <DocumentTextIcon className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Respostas do Formulário
            </h1>
            <p className="text-gray-600 text-sm">{formTitle}</p>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={handleExportCSV}
            disabled={isLoading || submissions.length === 0}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <ArrowDownTrayIcon className="-ml-0.5 mr-2 h-4 w-4" />
            Exportar CSV
          </button>
          
          <button
            onClick={() => router.push('/admin/formularios')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <ChevronLeftIcon className="-ml-0.5 mr-2 h-4 w-4" />
            Voltar
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {submissions.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 text-center">
          <DocumentTextIcon className="h-12 w-12 text-gray-300 mx-auto" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma resposta encontrada</h3>
          <p className="mt-1 text-sm text-gray-500">
            Este formulário ainda não recebeu nenhuma resposta.
          </p>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data de Envio
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    IP
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {submissions.map(submission => (
                  <tr key={submission.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {submission.id.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(submission.submittedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {submission.ipAddress || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleViewSubmission(submission)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Ver Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Paginação */}
          {pagination.totalPages > 1 && (
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6 flex items-center justify-between">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Anterior
                </button>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Próximo
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Mostrando <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> a{' '}
                    <span className="font-medium">
                      {Math.min(pagination.page * pagination.limit, pagination.total)}
                    </span>{' '}
                    de <span className="font-medium">{pagination.total}</span> resultados
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <span className="sr-only">Anterior</span>
                      <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                    
                    {[...Array(pagination.totalPages)].map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => handlePageChange(i + 1)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pagination.page === i + 1
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    
                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <span className="sr-only">Próximo</span>
                      <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal para visualizar detalhes da submissão */}
      {selectedSubmission && (
        <div className="fixed inset-0 overflow-y-auto z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={handleCloseModal}></div>
          
          <div className="relative bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-xl transform transition-all">
            <div className="px-4 py-3 bg-gray-100 flex justify-between items-center border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Detalhes da Resposta
              </h3>
              <button
                onClick={handleCloseModal}
                className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <span className="sr-only">Fechar</span>
                <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              <div className="mb-4 pb-4 border-b border-gray-200">
                <p className="text-sm text-gray-500">
                  <span className="font-medium">ID:</span> {selectedSubmission.id}
                </p>
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Data de Envio:</span> {formatDate(selectedSubmission.submittedAt)}
                </p>
                <p className="text-sm text-gray-500">
                  <span className="font-medium">IP:</span> {selectedSubmission.ipAddress || 'N/A'}
                </p>
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Navegador:</span> {selectedSubmission.userAgent || 'N/A'}
                </p>
              </div>
              
              <h4 className="text-md font-medium text-gray-900 mb-4">Dados do Formulário</h4>
              
              <div className="space-y-4">
                {formFields?.map((field) => {
                  const value = selectedSubmission.data[field.id];
                  return (
                    <div key={field.id} className="bg-gray-50 p-3 rounded-md">
                      <p className="text-sm font-semibold text-gray-900">{field.label}</p>
                      <p className="text-base text-gray-900 mt-1 break-words">
                        {Array.isArray(value) 
                          ? value.join(', ') 
                          : String(value || '') || <span className="text-gray-500">(Não preenchido)</span>}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="px-4 py-3 bg-gray-50 flex justify-end border-t border-gray-200">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
