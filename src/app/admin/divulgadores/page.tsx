'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  PlusIcon, 
  UserGroupIcon, 
  LinkIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import PromoterDetailsModal from '@/components/PromoterDetailsModal';

interface Promoter {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  documentId: string;
  referralCode: string;
  commissionRate: number;
  status: string;
  createdAt: string;
  _count: {
    orders: number;
  };
}

export default function PromotersManagement() {
  const [promoters, setPromoters] = useState<Promoter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPromoter, setEditingPromoter] = useState<Promoter | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedPromoterId, setSelectedPromoterId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  
  // Form data
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    documentId: '',
    commissionRate: '5.0'
  });

  const router = useRouter();

  // Auto-hide toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  const fetchPromoters = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/promoters');
      
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error('Erro ao buscar divulgadores');
      }
      
      const data = await response.json();
      setPromoters(data);
    } catch (error) {
      console.error('Erro:', error);
      showToast('Erro ao buscar divulgadores', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPromoters();
  }, []);

  // Efeito para verificação do estado de cópia
  useEffect(() => {
    if (copiedLinkId) {
      console.log('Estado copiedLinkId atualizado:', copiedLinkId);
    }
  }, [copiedLinkId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const method = editingPromoter ? 'PUT' : 'POST';
      const body = editingPromoter 
        ? { id: editingPromoter.id, ...formData }
        : formData;

      const response = await fetch('/api/admin/promoters', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao salvar divulgador');
      }

      showToast(
        editingPromoter ? 'Divulgador atualizado com sucesso!' : 'Divulgador criado com sucesso!', 
        'success'
      );
      
      // Reset form and close
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        documentId: '',
        commissionRate: '5.0'
      });
      setShowForm(false);
      setEditingPromoter(null);
      
      // Refresh list
      fetchPromoters();
    } catch (error: any) {
      showToast(error.message, 'error');
    }
  };

  const handleEdit = (promoter: Promoter) => {
    setFormData({
      fullName: promoter.fullName,
      email: promoter.email,
      phone: promoter.phone || '',
      documentId: promoter.documentId,
      commissionRate: promoter.commissionRate.toString()
    });
    setEditingPromoter(promoter);
    setShowForm(true);
  };

  const handleDelete = async (promoter: Promoter) => {
    if (!confirm(`Tem certeza que deseja desativar o divulgador ${promoter.fullName}?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/promoters?id=${promoter.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao desativar divulgador');
      }

      showToast('Divulgador desativado com sucesso!', 'success');
      fetchPromoters();
    } catch (error: any) {
      showToast(error.message, 'error');
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    try {
      // Método 1: Usando a API Clipboard moderna
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
          .then(() => {
            setCopiedLinkId(id);
            console.log('Link copiado com sucesso (API Clipboard)');
            // Limpar o estado após 2 segundos
            setTimeout(() => setCopiedLinkId(null), 2000);
          })
          .catch(err => {
            console.error('Erro ao copiar com API Clipboard: ', err);
            // Se falhar, tenta o método alternativo
            copyWithFallback(id, text);
          });
      } else {
        // Se a API Clipboard não estiver disponível, usa o método alternativo
        copyWithFallback(id, text);
      }
    } catch (err) {
      console.error('Erro ao copiar: ', err);
      copyWithFallback(id, text);
    }
  };

  // Método alternativo para copiar
  const copyWithFallback = (id: string, text: string) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      // Torna o textarea invisível mas funcional
      textArea.style.position = 'fixed';
      textArea.style.top = '0';
      textArea.style.left = '0';
      textArea.style.opacity = '0';
      textArea.style.pointerEvents = 'none';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        setCopiedLinkId(id);
        console.log('Link copiado com sucesso (método fallback)');
        // Limpar o estado após 2 segundos
        setTimeout(() => setCopiedLinkId(null), 2000);
      } else {
        console.error('Falha ao copiar com método fallback');
        showToast('Não foi possível copiar o link. Tente novamente.', 'error');
      }
    } catch (error) {
      console.error('Erro no método fallback:', error);
      showToast('Erro ao copiar link', 'error');
    }
  };

  const generateReferralLink = (code: string) => {
    return `${window.location.origin}/tickets?ref=${code}`;
  };

  const handleViewDetails = (promoterId: string) => {
    setSelectedPromoterId(promoterId);
    setShowDetailsModal(true);
  };

  const handleCloseDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedPromoterId(null);
  };

  return (
      <div className="space-y-8">
        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            toast.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <UserGroupIcon className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Gestão de Divulgadores</h1>
          </div>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingPromoter(null);
              setFormData({
                fullName: '',
                email: '',
                phone: '',
                documentId: '',
                commissionRate: '5.0'
              });
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center space-x-2"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Novo Divulgador</span>
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-lg font-semibold mb-4">
                {editingPromoter ? 'Editar Divulgador' : 'Novo Divulgador'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CPF/CNPJ</label>
                  <input
                    type="text"
                    value={formData.documentId}
                    onChange={(e) => setFormData({ ...formData, documentId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comissão (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.commissionRate}
                    onChange={(e) => setFormData({ ...formData, commissionRate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                    required
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    {editingPromoter ? 'Atualizar' : 'Criar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Promoters List */}
        <div className="bg-white rounded-lg shadow border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Divulgadores Cadastrados</h2>
          </div>
          
          {isLoading ? (
            <div className="p-6 text-center text-gray-500">Carregando...</div>
          ) : promoters.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Nenhum divulgador cadastrado ainda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100">Divulgador</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100">Código</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100">Comissão</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100">Vendas</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {promoters.map((promoter) => (
                    <tr key={promoter.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{promoter.fullName}</div>
                          <div className="text-sm text-gray-700">{promoter.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-gray-900">
                            {promoter.referralCode}
                          </span>
                          <div className="flex items-center">
                            <button
                              onClick={() => copyToClipboard(promoter.id, generateReferralLink(promoter.referralCode))}
                              className="bg-indigo-100 rounded-md text-indigo-700 hover:bg-indigo-200 px-3 py-1.5 flex items-center transition-colors duration-200 shadow-sm hover:shadow"
                              title="Copiar link de referência"
                            >
                              <LinkIcon className="w-4 h-4 mr-1" />
                              <span className="text-xs font-medium">Copiar Link</span>
                            </button>
                            {copiedLinkId === promoter.id && (
                              <span className="ml-2 text-sm bg-green-100 text-green-700 px-2 py-1 rounded font-medium animate-pulse-once">
                                <span className="inline-flex items-center">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                  Copiado!
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {promoter.commissionRate}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <button
                          onClick={() => handleViewDetails(promoter.id)}
                          className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded hover:bg-indigo-200 font-medium"
                        >
                          {promoter._count.orders} pedidos
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          promoter.status === 'ACTIVE' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {promoter.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewDetails(promoter.id)}
                            className="bg-indigo-100 p-1.5 rounded-full text-indigo-700 hover:bg-indigo-200"
                            title="Ver Detalhes de Performance"
                          >
                            <ChartBarIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEdit(promoter)}
                            className="bg-gray-100 p-1.5 rounded-full text-gray-700 hover:bg-gray-200"
                            title="Editar"
                          >
                            <PencilIcon className="w-5 h-5" />
                          </button>
                          {promoter.status === 'ACTIVE' && (
                            <button
                              onClick={() => handleDelete(promoter)}
                              className="bg-red-100 p-1.5 rounded-full text-red-700 hover:bg-red-200"
                              title="Desativar"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal de Detalhes do Divulgador */}
        {showDetailsModal && selectedPromoterId && (
          <PromoterDetailsModal
            promoterId={selectedPromoterId}
            isOpen={showDetailsModal}
            onClose={handleCloseDetailsModal}
          />
        )}
      </div>
  );
}
