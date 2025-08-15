'use client';

import { ClockIcon } from '@heroicons/react/24/outline';

interface RecentOrdersProps {
  orders: Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    totalAmount: number;
    createdAt: string;
    items: Array<{
      quantity: number;
      price: number;
      ticketName: string;
    }>;
    promoterName: string | null;
  }>;
  formatCurrency: (value: number) => string;
}

export default function RecentOrders({ orders, formatCurrency }: RecentOrdersProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-6">
        <div className="flex items-center space-x-2">
          <ClockIcon className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Atividades Recentes</h3>
        </div>
        <p className="text-sm text-gray-700">Últimos pedidos aprovados</p>
      </div>
      
      {!orders || orders.length === 0 ? (
        <div className="text-center py-8 text-gray-700">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma atividade recente</h3>
            <p className="mt-1 text-sm text-gray-700">Os pedidos aprovados aparecerão aqui.</p>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Ingressos
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Divulgador
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">
                            {order.customerName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {order.customerName}
                        </div>
                        <div className="text-xs text-gray-700">
                          {order.customerEmail}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <ul className="text-sm text-gray-800">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="truncate max-w-xs">
                          {item.quantity}x {item.ticketName}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm font-bold text-green-600">
                      {formatCurrency(order.totalAmount)}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {order.promoterName || '-'}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {orders.length === 5 && (
            <div className="text-center py-3 border-t border-gray-200">
              <span className="text-xs text-gray-700 font-medium">
                Mostrando os 5 pedidos mais recentes
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
