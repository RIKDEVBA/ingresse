'use client';

import { useState, useEffect } from 'react';
import { 
  PlusIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface TicketType {
  id: string;
  name: string;
  basePrice: number;
  quantityAvailable: number;
  maxInstallments: number;
  createdAt: string;
}

interface TicketLot {
  id: string;
  name: string;
  status: string;
  requiresVerification: boolean;
  ticketTypes: TicketType[];
  _count: {
    ticketTypes: number;
    preSaleSignups: number;
  };
  createdAt: string;
}

export default function TicketLotsPage() {
  const [lots, setLots] = useState<TicketLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedLots, setExpandedLots] = useState<Set<string>>(new Set());
  
  // Modais
  const [showLotModal, setShowLotModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [editingLot, setEditingLot] = useState<TicketLot | null>(null);
  const [editingTicket, setEditingTicket] = useState<TicketType | null>(null);
  const [selectedLotId, setSelectedLotId] = useState<string>('');
  
  // Toast
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Estados do formulário de lote
  const [lotForm, setLotForm] = useState({
    name: '',
    status: 'draft',
    requiresVerification: false
  });

  // Estados do formulário de ingresso
  const [ticketForm, setTicketForm] = useState({
    name: '',
    basePrice: 0,
    quantityAvailable: 0,
    maxInstallments: 1
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchLots = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/ticket-lots');
      if (!response.ok) throw new Error('Erro ao carregar lotes');
      
      const data = await response.json();
      setLots(data);
    } catch (err) {
      setError('Erro ao carregar lotes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLots();
  }, []);

  const toggleLotExpansion = (lotId: string) => {
    const newExpanded = new Set(expandedLots);
    if (newExpanded.has(lotId)) {
      newExpanded.delete(lotId);
    } else {
      newExpanded.add(lotId);
    }
    setExpandedLots(newExpanded);
  };

  const handleCreateLot = () => {
    setEditingLot(null);
    setLotForm({
      name: '',
      status: 'draft',
      requiresVerification: false
    });
    setShowLotModal(true);
  };

  const handleEditLot = (lot: TicketLot) => {
    setEditingLot(lot);
    setLotForm({
      name: lot.name,
      status: lot.status,
      requiresVerification: lot.requiresVerification
    });
    setShowLotModal(true);
  };

  const handleSaveLot = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = '/api/admin/ticket-lots';
      const method = editingLot ? 'PUT' : 'POST';
      const body = editingLot 
        ? { id: editingLot.id, ...lotForm }
        : lotForm;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao salvar lote');
      }

      showToast(
        editingLot ? 'Lote atualizado com sucesso!' : 'Lote criado com sucesso!',
        'success'
      );
      
      setShowLotModal(false);
      fetchLots();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateTicket = (lotId: string) => {
    setSelectedLotId(lotId);
    setEditingTicket(null);
    setTicketForm({
      name: '',
      basePrice: 0,
      quantityAvailable: 0,
      maxInstallments: 1
    });
    setShowTicketModal(true);
  };

  const handleEditTicket = (ticket: TicketType) => {
    setEditingTicket(ticket);
    setTicketForm({
      name: ticket.name,
      basePrice: Number(ticket.basePrice),
      quantityAvailable: ticket.quantityAvailable,
      maxInstallments: ticket.maxInstallments
    });
    setShowTicketModal(true);
  };

  const handleSaveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = '/api/admin/ticket-types';
      const method = editingTicket ? 'PUT' : 'POST';
      const body = editingTicket 
        ? { id: editingTicket.id, ...ticketForm }
        : { ...ticketForm, lotId: selectedLotId };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao salvar ingresso');
      }

      showToast(
        editingTicket ? 'Ingresso atualizado com sucesso!' : 'Ingresso criado com sucesso!',
        'success'
      );
      
      setShowTicketModal(false);
      fetchLots();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteLot = async (lotId: string) => {
    if (!confirm('Tem certeza que deseja excluir este lote?')) return;
    
    try {
      const response = await fetch(`/api/admin/ticket-lots?id=${lotId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao excluir lote');
      }

      showToast('Lote excluído com sucesso!', 'success');
      fetchLots();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm('Tem certeza que deseja excluir este tipo de ingresso?')) return;
    
    try {
      const response = await fetch(`/api/admin/ticket-types?id=${ticketId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao excluir ingresso');
      }

      showToast('Ingresso excluído com sucesso!', 'success');
      fetchLots();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { label: 'Rascunho', color: 'bg-gray-100 text-gray-800' },
      active: { label: 'Ativo', color: 'bg-green-100 text-green-800' },
      sold_out: { label: 'Esgotado', color: 'bg-red-100 text-red-800' },
      closed: { label: 'Fechado', color: 'bg-yellow-100 text-yellow-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { label: status, color: 'bg-gray-100 text-gray-800' };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Carregando lotes...</div>
      </div>
    );
  }

  return (
      <div className="space-y-6">
        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-md shadow-lg ${
            toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {toast.message}
          </div>
        )}

        {/* Cabeçalho */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestão de Lotes</h1>
            <p className="text-gray-600">Gerencie lotes e tipos de ingressos</p>
          </div>
          <button
            onClick={handleCreateLot}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Novo Lote</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Lista de Lotes */}
        <div className="space-y-4">
          {lots.map((lot) => (
            <div key={lot.id} className="bg-white rounded-lg shadow border">
              {/* Cabeçalho do Lote */}
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => toggleLotExpansion(lot.id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {expandedLots.has(lot.id) ? (
                        <ChevronDownIcon className="h-5 w-5" />
                      ) : (
                        <ChevronRightIcon className="h-5 w-5" />
                      )}
                    </button>
                    
                    <div>
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-gray-900">{lot.name}</h3>
                        {getStatusBadge(lot.status)}
                        {lot.requiresVerification && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800">
                            Pré-venda
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {lot._count.ticketTypes} tipos de ingresso
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right text-sm text-gray-600">
                      <div>Criado em: {formatDate(lot.createdAt)}</div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditLot(lot)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar Lote"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteLot(lot.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Excluir Lote"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Conteúdo Expansível */}
              {expandedLots.has(lot.id) && (
                <div className="p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-md font-semibold text-gray-900">Tipos de Ingresso</h4>
                    <button
                      onClick={() => handleCreateTicket(lot.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center space-x-1 text-sm"
                    >
                      <PlusIcon className="h-3 w-3" />
                      <span>Novo Ingresso</span>
                    </button>
                  </div>

                  {lot.ticketTypes.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      Nenhum tipo de ingresso cadastrado neste lote
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Preço Base</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantidade</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Parcelas</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {lot.ticketTypes.map((ticket) => (
                            <tr key={ticket.id}>
                              <td className="px-4 py-2 text-sm font-medium text-gray-900">{ticket.name}</td>
                              <td className="px-4 py-2 text-sm text-gray-900">{formatCurrency(Number(ticket.basePrice))}</td>
                              <td className="px-4 py-2 text-sm text-gray-900">{ticket.quantityAvailable}</td>
                              <td className="px-4 py-2 text-sm text-gray-900">{ticket.maxInstallments}x</td>
                              <td className="px-4 py-2 text-sm font-medium">
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleEditTicket(ticket)}
                                    className="text-blue-600 hover:text-blue-800"
                                    title="Editar Ingresso"
                                  >
                                    <PencilIcon className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTicket(ticket.id)}
                                    className="text-red-600 hover:text-red-800"
                                    title="Excluir Ingresso"
                                  >
                                    <TrashIcon className="h-3 w-3" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {lots.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow border">
              <div className="text-gray-500">Nenhum lote cadastrado</div>
            </div>
          )}
        </div>

        {/* Modal de Lote */}
        {showLotModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingLot ? `Editando Lote: ${editingLot.name}` : 'Criar Novo Lote'}
                  </h2>
                  <button
                    onClick={() => setShowLotModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleSaveLot} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Lote</label>
                    <input
                      type="text"
                      value={lotForm.name}
                      onChange={(e) => setLotForm({ ...lotForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-500"
                      placeholder="Ex: Lote 1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={lotForm.status}
                      onChange={(e) => setLotForm({ ...lotForm, status: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    >
                      <option value="draft">Rascunho</option>
                      <option value="active">Ativo</option>
                      <option value="sold_out">Esgotado</option>
                      <option value="closed">Fechado</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={lotForm.requiresVerification}
                        onChange={(e) => setLotForm({ ...lotForm, requiresVerification: e.target.checked })}
                        className="rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">Requer Verificação de Pré-venda</span>
                    </label>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowLotModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Salvar Lote
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Ingresso */}
        {showTicketModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingTicket ? `Editando: ${editingTicket.name}` : 'Adicionar Ingresso'}
                  </h2>
                  <button
                    onClick={() => setShowTicketModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleSaveTicket} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Ingresso</label>
                    <input
                      type="text"
                      value={ticketForm.name}
                      onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-500"
                      placeholder="Ex: Pista"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preço Base (R$)</label>
                    <input
                      type="number"
                      value={ticketForm.basePrice}
                      onChange={(e) => setTicketForm({ ...ticketForm, basePrice: Number(e.target.value) })}
                      step="0.01"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Apenas o valor puro do ingresso, sem taxas</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade Disponível</label>
                    <input
                      type="number"
                      value={ticketForm.quantityAvailable}
                      onChange={(e) => setTicketForm({ ...ticketForm, quantityAvailable: Number(e.target.value) })}
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Máximo de Parcelas</label>
                    <input
                      type="number"
                      value={ticketForm.maxInstallments}
                      onChange={(e) => setTicketForm({ ...ticketForm, maxInstallments: Number(e.target.value) })}
                      min="1"
                      max="12"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      required
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowTicketModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      Salvar Ingresso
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
