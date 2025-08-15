'use client';

import { useState, useEffect } from 'react';
import {
  XMarkIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  TicketIcon,
  ShoppingCartIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

interface PromoterDetailsModalProps {
  promoterId: string;
  isOpen: boolean;
  onClose: () => void;
}

interface PromoterDetails {
  promoterName: string;
  promoterEmail: string;
  commissionRate: number;
  referralCode: string;
  status: string;
  metrics: {
    totalOrders: number;
    grossRevenue: number;
    ticketsSold: number;
    commissionPayable: number;
  };
  sales: Array<{
    orderId: string;
    customerName: string;
    customerEmail: string;
    purchaseDate: string;
    itemsSummary: string;
    orderValue: number;
    paymentStatus: string;
    paymentMethodId?: string;
    paymentTypeId?: string;
    installments?: number;
  }>;
}

export default function PromoterDetailsModal({
  promoterId,
  isOpen,
  onClose,
}: PromoterDetailsModalProps) {
  const [details, setDetails] = useState<PromoterDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && promoterId) {
      fetchPromoterDetails();
    }
  }, [isOpen, promoterId]);

  const fetchPromoterDetails = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/admin/promoters/${promoterId}/details`);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao buscar detalhes');
      }
      
      setDetails(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  const getPaymentStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <ClockIcon className="w-4 h-4 text-yellow-500" />;
      case 'cancelled':
      case 'rejected':
        return <XCircleIcon className="w-4 h-4 text-red-500" />;
      default:
        return <ClockIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  const getPaymentStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      approved: 'Aprovado',
      pending: 'Pendente',
      cancelled: 'Cancelado',
      rejected: 'Rejeitado',
      in_process: 'Processando',
    };
    return statusMap[status.toLowerCase()] || status;
  };

  const getPaymentMethodLabel = (methodId?: string, typeId?: string) => {
    if (!methodId && !typeId) return 'N/A';
    
    const methodMap: Record<string, string> = {
      pix: 'PIX',
      visa: 'Visa',
      master: 'Mastercard',
      amex: 'American Express',
      elo: 'Elo',
      boleto: 'Boleto',
    };
    
    return methodMap[methodId || ''] || methodId || typeId || 'N/A';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <ChartBarIcon className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              {loading ? 'Carregando...' : `Detalhes de Performance: ${details?.promoterName}`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {loading && (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {details && (
            <div className="space-y-6">
              {/* Informações Básicas */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Informações do Divulgador</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Email:</span>
                    <div className="text-gray-900">{details.promoterEmail}</div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Código de Referência:</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">{details.referralCode}</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Taxa de Comissão:</span>
                    <div className="text-gray-900">{details.commissionRate}%</div>
                  </div>
                </div>
              </div>

              {/* Métricas KPI */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border rounded-lg p-4 shadow-sm">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <ShoppingCartIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">Vendas Totais</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {details.metrics.totalOrders}
                      </p>
                      <p className="text-xs text-gray-700">Pedidos</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border rounded-lg p-4 shadow-sm">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">Receita Bruta Gerada</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(details.metrics.grossRevenue)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border rounded-lg p-4 shadow-sm">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <TicketIcon className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">Ingressos Vendidos</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {details.metrics.ticketsSold}
                      </p>
                      <p className="text-xs text-gray-700">Unidades</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border rounded-lg p-4 shadow-sm">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                      <ChartBarIcon className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">Comissão a Pagar</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(details.metrics.commissionPayable)}
                      </p>
                      <p className="text-xs text-gray-700">({details.commissionRate}%)</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lista de Vendas */}
              <div className="bg-white border rounded-lg">
                <div className="px-6 py-4 border-b">
                  <h3 className="text-lg font-medium text-gray-900">Vendas Realizadas</h3>
                  <p className="text-sm text-gray-500">
                    Histórico detalhado de todas as vendas do divulgador
                  </p>
                </div>
                
                {details.sales.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    Nenhuma venda realizada ainda.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            ID do Pedido
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Cliente
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Data da Compra
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Itens
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Valor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Pagamento
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {details.sales.map((sale) => (
                          <tr key={sale.orderId} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                              #{sale.orderId.slice(-8)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{sale.customerName}</div>
                              <div className="text-sm text-gray-500">{sale.customerEmail}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDate(sale.purchaseDate)}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                              {sale.itemsSummary}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatCurrency(sale.orderValue)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <div>{getPaymentMethodLabel(sale.paymentMethodId, sale.paymentTypeId)}</div>
                              {sale.installments && sale.installments > 1 && (
                                <div className="text-xs text-gray-500">
                                  {sale.installments}x
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-2">
                                {getPaymentStatusIcon(sale.paymentStatus)}
                                <span className="text-sm text-gray-900">
                                  {getPaymentStatusLabel(sale.paymentStatus)}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
