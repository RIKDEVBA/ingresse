'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  PlusIcon, 
  DocumentArrowUpIcon, 
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  DocumentArrowDownIcon
} from '@heroicons/react/24/outline';

interface TicketLot {
  id: string;
  name: string;
  status: string;
  requiresVerification: boolean;
}

interface PreSaleSignup {
  id: string;
  fullName: string;
  documentId: string;
  email: string;
  phone: string;
  purchaseStatus: string;
  lotId: string;
  lot: {
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function PreSaleManagement() {
  // Estados principais
  const [lots, setLots] = useState<TicketLot[]>([]);
  const [signups, setSignups] = useState<PreSaleSignup[]>([]);
  const [filteredSignups, setFilteredSignups] = useState<PreSaleSignup[]>([]);
  
  // Estados de carregamento e erro
  const [isLoading, setIsLoading] = useState(false);
  const [isSignupsLoading, setIsSignupsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Estados dos modais
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSignup, setEditingSignup] = useState<PreSaleSignup | null>(null);
  
  // Estados dos filtros e busca
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Estado do formulário de adicionar/editar
  const [signupForm, setSignupForm] = useState({
    fullName: '',
    email: '',
    documentId: '',
    phone: '',
    lotId: ''
  });
  
  // Estado do toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const router = useRouter();

  // Efeitos
  useEffect(() => {
    fetchLots();
    fetchSignups();
  }, []);

  useEffect(() => {
    filterSignups();
  }, [signups, searchTerm, statusFilter]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Funções utilitárias
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  const resetForm = () => {
    setSignupForm({
      fullName: '',
      email: '',
      documentId: '',
      phone: '',
      lotId: ''
    });
  };

  // Funções de API
  const fetchLots = async () => {
    try {
      const response = await fetch('/api/admin/ticket-lots');
      if (!response.ok) throw new Error('Erro ao carregar lotes');
      
      const data = await response.json();
      // Filtrar apenas lotes que requerem verificação (pré-venda)
      const preSaleLots = data.filter((lot: TicketLot) => lot.requiresVerification);
      setLots(preSaleLots);
    } catch (err) {
      console.error('Erro ao carregar lotes:', err);
      setError('Erro ao carregar lotes');
    }
  };

  const fetchSignups = async () => {
    try {
      setIsSignupsLoading(true);
      const response = await fetch('/api/admin/presale-signups');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error('Erro ao carregar inscrições');
      }
      
      const data = await response.json();
      setSignups(data);
    } catch (err) {
      console.error('Erro ao carregar inscrições:', err);
      showToast('Erro ao carregar inscrições', 'error');
    } finally {
      setIsSignupsLoading(false);
    }
  };

  // Função de filtragem
  const filterSignups = () => {
    let filtered = [...signups];

    // Filtro por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(signup => {
        switch (statusFilter) {
          case 'pending':
            return signup.purchaseStatus === 'PENDING';
          case 'purchased':
            return signup.purchaseStatus === 'COMPLETED';
          default:
            return true;
        }
      });
    }

    // Filtro por busca
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(signup => 
        signup.fullName.toLowerCase().includes(search) ||
        signup.email.toLowerCase().includes(search) ||
        signup.documentId.includes(search.replace(/\D/g, '')) ||
        (signup.phone && signup.phone.includes(search.replace(/\D/g, '')))
      );
    }

    setFilteredSignups(filtered);
  };

  // Função para adicionar inscrito
  const handleAddSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/admin/presale-signups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupForm)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao adicionar inscrito');
      }

      showToast('Inscrito adicionado com sucesso!', 'success');
      setShowAddModal(false);
      resetForm();
      fetchSignups();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Função para editar inscrito
  const handleEditSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingSignup) return;
    
    try {
      setIsLoading(true);
      
      const response = await fetch(`/api/admin/presale-signups/${editingSignup.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupForm)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao editar inscrito');
      }

      showToast('Inscrito atualizado com sucesso!', 'success');
      setShowEditModal(false);
      setEditingSignup(null);
      resetForm();
      fetchSignups();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Função para excluir inscrito
  const handleDeleteSignup = async (signupId: string) => {
    if (!confirm('Tem certeza que deseja remover este inscrito da pré-venda?')) return;
    
    try {
      const response = await fetch(`/api/admin/presale-signups/${signupId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao excluir inscrito');
      }

      showToast('Inscrito removido com sucesso!', 'success');
      fetchSignups();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Função para importar CSV
  const handleCSVImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsLoading(true);
      
      const response = await fetch('/api/admin/presale-signups/import', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao importar CSV');
      }

      const result = await response.json();
      showToast(
        `Importação concluída! ${result.imported} inscritos adicionados, ${result.duplicates} duplicados ignorados.`,
        'success'
      );
      fetchSignups();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
      // Limpar o input
      event.target.value = '';
    }
  };

  // Função para exportar CSV
  const handleExportCSV = () => {
    const csvContent = [
      // Cabeçalho
      ['Nome Completo', 'E-mail', 'Documento', 'Telefone', 'Lote', 'Status', 'Data de Inscrição'].join(','),
      // Dados
      ...filteredSignups.map(signup => [
        `"${signup.fullName}"`,
        `"${signup.email}"`,
        signup.documentId,
        `"${signup.phone || ''}"`,
        `"${signup.lot.name}"`,
        signup.purchaseStatus === 'COMPLETED' ? 'COMPROU' : 'AGUARDANDO',
        new Date(signup.createdAt).toLocaleDateString('pt-BR')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `inscritos-pre-venda-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Funções de modal
  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (signup: PreSaleSignup) => {
    setEditingSignup(signup);
    setSignupForm({
      fullName: signup.fullName,
      email: signup.email,
      documentId: signup.documentId,
      phone: signup.phone || '',
      lotId: signup.lotId
    });
    setShowEditModal(true);
  };

  // Funções utilitárias de formatação
  const formatDocument = (doc: string) => {
    const cleaned = doc.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    return doc;
  };

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (cleaned.length === 10) {
      return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ClockIcon className="w-3 h-3 mr-1" />
            AGUARDANDO
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            COMPROU
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const getStats = () => {
    const total = signups.length;
    const purchased = signups.filter(s => s.purchaseStatus === 'COMPLETED').length;
    const pending = signups.filter(s => s.purchaseStatus === 'PENDING').length;
    const conversionRate = total > 0 ? ((purchased / total) * 100).toFixed(1) : '0';
    
    return { total, purchased, pending, conversionRate };
  };

  const stats = getStats();

  return (
    <div className="space-y-6" key="presale-management">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-md shadow-lg ${
          toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Cabeçalho com estatísticas */}
      <div className="bg-white rounded-lg shadow border p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inscritos Pré-Venda</h1>
            <p className="text-gray-600">Gerencie a lista de pessoas autorizadas a comprar ingressos em lotes de pré-venda</p>
          </div>
          
          {/* Estatísticas */}
          <div className="grid grid-cols-4 gap-4 text-center">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-blue-600">Total</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-yellow-600">Aguardando</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-green-600">{stats.purchased}</div>
              <div className="text-sm text-green-600">Compraram</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-purple-600">{stats.conversionRate}%</div>
              <div className="text-sm text-purple-600">Conversão</div>
            </div>
          </div>
        </div>

        {/* Ações Principais */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={openAddModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Adicionar Inscrito</span>
          </button>
          
          <label className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center space-x-2 cursor-pointer">
            <DocumentArrowUpIcon className="h-4 w-4" />
            <span>Importar Lista (.csv)</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVImport}
              className="hidden"
              disabled={isLoading}
            />
          </label>
          
          <button
            onClick={handleExportCSV}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center space-x-2"
          >
            <DocumentArrowDownIcon className="h-4 w-4" />
            <span>Exportar Lista</span>
          </button>
          
          <a
            href="/modelo-pre-venda.csv"
            download
            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center space-x-2"
          >
            <DocumentArrowDownIcon className="h-4 w-4" />
            <span>Baixar Modelo .csv</span>
          </a>
        </div>
      </div>

      {/* Ferramentas de Busca e Filtro */}
      <div className="bg-white rounded-lg shadow border p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Campo de busca */}
          <div className="flex-1 min-w-72">
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome, e-mail ou documento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              />
            </div>
          </div>
          
          {/* Filtro por status */}
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            >
              <option value="all">Todos</option>
              <option value="pending">Aguardando Compra</option>
              <option value="purchased">Compraram</option>
            </select>
          </div>
          
          {/* Botão atualizar */}
          <button
            onClick={fetchSignups}
            disabled={isSignupsLoading}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
          >
            {isSignupsLoading ? 'Atualizando...' : 'Atualizar'}
          </button>
        </div>
      </div>

      {/* Tabela de Inscritos */}
      <div className="bg-white rounded-lg shadow border">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Lista de Inscritos ({filteredSignups.length} de {signups.length})
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nome Completo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  E-mail
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Documento (CPF/RG)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Telefone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lote
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status da Compra
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data de Inscrição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isSignupsLoading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex justify-center items-center space-x-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span>Carregando inscritos...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredSignups.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || statusFilter !== 'all' ? 
                      'Nenhum inscrito encontrado com os filtros aplicados.' : 
                      'Nenhum inscrito cadastrado ainda.'
                    }
                  </td>
                </tr>
              ) : (
                filteredSignups.map((signup) => (
                  <tr key={signup.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {signup.fullName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {signup.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {formatDocument(signup.documentId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {signup.phone ? formatPhone(signup.phone) : '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {signup.lot.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(signup.purchaseStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(signup.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openEditModal(signup)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Editar inscrito"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSignup(signup.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Remover inscrito"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Adicionar Inscrito */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Adicionar Novo Inscrito à Pré-Venda</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleAddSignup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo *</label>
                  <input
                    type="text"
                    value={signupForm.fullName}
                    onChange={(e) => setSignupForm({ ...signupForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">E-mail *</label>
                  <input
                    type="email"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Documento (CPF/RG) *</label>
                  <input
                    type="text"
                    value={signupForm.documentId}
                    onChange={(e) => setSignupForm({ ...signupForm, documentId: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Apenas números, sem pontos ou traços"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                  <input
                    type="tel"
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Apenas números"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Lote de Pré-Venda *</label>
                  <select
                    value={signupForm.lotId}
                    onChange={(e) => setSignupForm({ ...signupForm, lotId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  >
                    <option value="">Selecione o lote</option>
                    {lots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.name} ({lot.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isLoading ? 'Salvando...' : 'Salvar Inscrito'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Inscrito */}
      {showEditModal && editingSignup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Editar Inscrito</h2>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleEditSignup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo *</label>
                  <input
                    type="text"
                    value={signupForm.fullName}
                    onChange={(e) => setSignupForm({ ...signupForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">E-mail *</label>
                  <input
                    type="email"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Documento (CPF/RG) *</label>
                  <input
                    type="text"
                    value={signupForm.documentId}
                    onChange={(e) => setSignupForm({ ...signupForm, documentId: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Apenas números, sem pontos ou traços"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                  <input
                    type="tel"
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Apenas números"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Lote de Pré-Venda *</label>
                  <select
                    value={signupForm.lotId}
                    onChange={(e) => setSignupForm({ ...signupForm, lotId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  >
                    <option value="">Selecione o lote</option>
                    {lots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.name} ({lot.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isLoading ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
