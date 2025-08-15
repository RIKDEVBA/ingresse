'use client';

import { useState, useEffect } from 'react';
import { 
  MagnifyingGlassIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardDocumentIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  XMarkIcon,
  CalendarIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  ticketType: {
    id: string;
    name: string;
    lot: {
      name: string;
    };
  };
}

interface Promoter {
  id: string;
  fullName: string;
  referralCode: string;
  commissionRate: number;
}

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerDocument: string;
  customerPhone: string;
  totalAmount: number;
  paymentStatus: string;
  voucherStatus: string;
  voucherSentAt: string | null;
  voucherSentBy: string | null;
  mercadoPagoPaymentId: string | null;
  paymentMethodId: string | null;
  paymentTypeId: string | null;
  issuerId: string | null;
  installments: number | null;
  promoter: Promoter | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

interface OrdersResponse {
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [voucherStatusFilter, setVoucherStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });

  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error';
  }>({ show: false, message: '', type: 'success' });

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(paymentStatusFilter !== 'all' && { paymentStatus: paymentStatusFilter }),
        ...(voucherStatusFilter !== 'all' && { voucherStatus: voucherStatusFilter }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate })
      });

      const response = await fetch(`/api/admin/orders?${params}`);
      const data: OrdersResponse = await response.json();
      
      if (response.ok) {
        setOrders(data.orders);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentPage, paymentStatusFilter, voucherStatusFilter]);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchOrders();
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleUpdateVoucherStatus = async (orderId: string, action: string) => {
    try {
      const response = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          action
        })
      });

      const data = await response.json();

      if (response.ok) {
        setOrders(prev => prev.map(order => 
          order.id === orderId 
            ? { ...order, voucherStatus: data.order.voucherStatus }
            : order
        ));

        if (selectedOrder?.id === orderId) {
          setSelectedOrder(data.order);
        }

        const actionText = action === 'mark_voucher_sent' ? 'enviado' : 'pendente';
        showToast(`Voucher marcado como ${actionText} com sucesso!`, 'success');
      } else {
        showToast('Erro ao atualizar status do voucher', 'error');
      }
    } catch (error) {
      console.error('Erro ao atualizar voucher:', error);
      showToast('Erro ao atualizar status do voucher', 'error');
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('ID copiado para a área de transferência!', 'success');
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800 border border-yellow-200' },
      approved: { label: 'Aprovado', color: 'bg-green-100 text-green-800 border border-green-200' },
      rejected: { label: 'Rejeitado', color: 'bg-red-100 text-red-800 border border-red-200' },
      refunded: { label: 'Reembolsado', color: 'bg-purple-100 text-purple-800 border border-purple-200' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { label: status, color: 'bg-gray-100 text-gray-800 border border-gray-200' };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getVoucherStatusBadge = (status: string, voucherSentAt: string | null) => {
    const statusConfig = {
      pending: { label: 'Pendente', color: 'bg-gray-100 text-gray-800 border border-gray-200' },
      sent: { 
        label: voucherSentAt ? `Enviado (${formatShortDate(voucherSentAt)})` : 'Enviado', 
        color: 'bg-blue-100 text-blue-800 border border-blue-200' 
      }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { label: status, color: 'bg-gray-100 text-gray-800 border border-gray-200' };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getVoucherColumn = (order: Order) => {
    if (order.paymentStatus !== 'approved') {
      return (
        <div className="flex flex-col items-center justify-center space-y-1 min-h-[60px]">
          <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-500">
            Aguardando Pagamento
          </span>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center space-y-2 min-h-[60px]">
        {getVoucherStatusBadge(order.voucherStatus, order.voucherSentAt)}
        <div className="flex items-center justify-center space-x-1">
          {order.voucherStatus === 'pending' && (
            <button
              onClick={() => handleUpdateVoucherStatus(order.id, 'mark_voucher_sent')}
              className="text-green-600 hover:text-green-900 flex items-center justify-center p-1 rounded hover:bg-green-50"
              title="Marcar como Enviado"
            >
              <CheckCircleIcon className="h-3 w-3" />
            </button>
          )}
          
          {order.voucherStatus === 'sent' && (
            <button
              onClick={() => handleUpdateVoucherStatus(order.id, 'mark_voucher_pending')}
              className="text-orange-600 hover:text-orange-900 flex items-center justify-center p-1 rounded hover:bg-orange-50"
              title="Marcar como Pendente"
            >
              <XCircleIcon className="h-3 w-3" />
            </button>
          )}
          
          <button
            className="text-purple-600 hover:text-purple-900 flex items-center justify-center p-1 rounded hover:bg-purple-50"
            title="Reenviar E-mail"
          >
            <EnvelopeIcon className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getPaymentMethodDisplay = (order: Order) => {
    if (!order.mercadoPagoPaymentId) {
      return 'Não informado';
    }

    // Se temos informações detalhadas do meio de pagamento
    if (order.paymentMethodId) {
      const paymentMethods: { [key: string]: string } = {
        'pix': 'PIX',
        'visa': 'Visa',
        'master': 'Mastercard',
        'amex': 'American Express',
        'elo': 'Elo',
        'hipercard': 'Hipercard',
        'boleto': 'Boleto',
        'debmaster': 'Mastercard Débito',
        'debvisa': 'Visa Débito',
        'account_money': 'Saldo Mercado Pago'
      };

      const methodName = paymentMethods[order.paymentMethodId] || order.paymentMethodId;
      
      // Adiciona informação de parcelas se for cartão de crédito
      if (order.paymentTypeId === 'credit_card' && order.installments && order.installments > 1) {
        return `${methodName} (${order.installments}x)`;
      }
      
      return methodName;
    }

    // Fallback para quando não temos detalhes
    return 'MercadoPago';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-md shadow-lg ${
          toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="text-gray-600">Gerencie todos os pedidos do sistema</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome, email, documento ou ID do pedido..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              />
            </div>
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            Buscar
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status do Pagamento
            </label>
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            >
              <option value="all">Todos os Status</option>
              <option value="pending">Pendente</option>
              <option value="approved">Aprovado</option>
              <option value="rejected">Rejeitado</option>
              <option value="refunded">Reembolsado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status do Voucher
            </label>
            <select
              value={voucherStatusFilter}
              onChange={(e) => setVoucherStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
            >
              <option value="all">Todos os Status</option>
              <option value="pending">Pendente</option>
              <option value="sent">Enviado</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Inicial
            </label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Final
            </label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabela de Pedidos */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pagamento
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Voucher
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button
                      onClick={() => copyToClipboard(order.id)}
                      className="flex items-center space-x-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                      title="Clique para copiar ID completo"
                    >
                      <span>#{order.id.slice(-6)}</span>
                      <ClipboardDocumentIcon className="h-3 w-3" />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-gray-900 max-w-32 truncate">
                        {order.customerName}
                      </div>
                      <div className="text-xs text-gray-500 max-w-32 truncate">
                        {order.customerEmail}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                    {formatShortDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {getPaymentStatusBadge(order.paymentStatus)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {getVoucherColumn(order)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleViewOrder(order)}
                        className="text-blue-600 hover:text-blue-900 flex items-center p-1 rounded hover:bg-blue-50"
                        title="Ver Detalhes"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="text-gray-500">Carregando pedidos...</div>
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-500">Nenhum pedido encontrado</div>
          </div>
        )}
      </div>

      {/* Paginação */}
      {pagination.totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={!pagination.hasPrev}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
              disabled={!pagination.hasNext}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Próximo
            </button>
          </div>
          
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Mostrando{' '}
                <span className="font-medium">
                  {(pagination.page - 1) * pagination.limit + 1}
                </span>{' '}
                a{' '}
                <span className="font-medium">
                  {Math.min(pagination.page * pagination.limit, pagination.total)}
                </span>{' '}
                de{' '}
                <span className="font-medium">{pagination.total}</span> pedidos
              </p>
            </div>
            
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={!pagination.hasPrev}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                
                {[...Array(pagination.totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                      currentPage === i + 1
                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
                  disabled={!pagination.hasNext}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalhes do Pedido */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 lg:w-3/4 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Detalhes do Pedido #{selectedOrder.id.slice(-8)}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Informações do Cliente */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Informações do Cliente</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-medium text-gray-500">Nome:</span>
                      <p className="text-gray-900">{selectedOrder.customerName}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Email:</span>
                      <p className="text-gray-900">{selectedOrder.customerEmail}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Documento:</span>
                      <p className="text-gray-900">{selectedOrder.customerDocument}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Telefone:</span>
                      <p className="text-gray-900">{selectedOrder.customerPhone}</p>
                    </div>
                  </div>
                </div>

                {/* Informações do Pagamento */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Pagamento & Voucher</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-medium text-gray-500">Valor Total:</span>
                      <p className="text-gray-900 font-semibold text-lg">{formatCurrency(selectedOrder.totalAmount)}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Status do Pagamento:</span>
                      <div className="mt-1">{getPaymentStatusBadge(selectedOrder.paymentStatus)}</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Meio de Pagamento:</span>
                      <p className="text-gray-900">
                        {getPaymentMethodDisplay(selectedOrder)}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Status do Voucher:</span>
                      <div className="mt-1">{getVoucherStatusBadge(selectedOrder.voucherStatus, selectedOrder.voucherSentAt)}</div>
                    </div>
                    {selectedOrder.mercadoPagoPaymentId && (
                      <div>
                        <span className="font-medium text-gray-500">ID MercadoPago:</span>
                        <p className="text-gray-900 font-mono text-xs">{selectedOrder.mercadoPagoPaymentId}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Informações do Divulgador */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações de Venda</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-500">Divulgador:</span>
                    <div className="mt-2">
                      {selectedOrder.promoter ? (
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-gray-900 font-medium">{selectedOrder.promoter.fullName}</p>
                          <p className="text-sm text-blue-600 font-mono">Código: {selectedOrder.promoter.referralCode}</p>
                          <p className="text-xs text-gray-500">Comissão: {selectedOrder.promoter.commissionRate}%</p>
                        </div>
                      ) : (
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <span className="text-gray-500 italic">Venda Direta</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-medium text-gray-500">Data do Pedido:</span>
                      <p className="text-gray-900">{formatDate(selectedOrder.createdAt)}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Última Atualização:</span>
                      <p className="text-gray-900">{formatDate(selectedOrder.updatedAt)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Itens do Pedido */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Itens do Pedido</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lote</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo de Ingresso</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantidade</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preço Unitário</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.ticketType.lot.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.ticketType.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-center">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{formatCurrency(item.price)}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                            {formatCurrency(item.price * item.quantity)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50">
                        <td colSpan={4} className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                          Total do Pedido:
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-gray-900">
                          {formatCurrency(selectedOrder.totalAmount)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="flex justify-end space-x-3">
                {selectedOrder.paymentStatus === 'approved' && selectedOrder.voucherStatus === 'pending' && (
                  <button
                    onClick={() => {
                      handleUpdateVoucherStatus(selectedOrder.id, 'mark_voucher_sent');
                    }}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    Marcar Voucher como Enviado
                  </button>
                )}
                
                {selectedOrder.paymentStatus === 'approved' && selectedOrder.voucherStatus === 'sent' && (
                  <button
                    onClick={() => {
                      handleUpdateVoucherStatus(selectedOrder.id, 'mark_voucher_pending');
                    }}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700"
                  >
                    <XCircleIcon className="h-4 w-4 mr-2" />
                    Marcar Voucher como Pendente
                  </button>
                )}
                
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
