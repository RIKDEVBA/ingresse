'use client';

import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { 
  CurrencyDollarIcon,
  ShoppingBagIcon,
  TicketIcon
} from '@heroicons/react/24/outline';
import KPICard from './KPICard';
import RecentOrders from './RecentOrders';
import TopPerformers from './TopPerformers';

// Cores para os gráficos
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function DashboardStats() {
  // Estado para armazenar os dados do dashboard
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('7days');

  // Buscar dados do dashboard
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/dashboard/stats?period=${period}`);
        if (!response.ok) throw new Error('Falha ao buscar dados do dashboard');
        const data = await response.json();
        setDashboardData(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Ocorreu um erro ao buscar os dados');
        console.error('Erro ao buscar dados do dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [period]);

  // Função para formatar valores monetários
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Renderização condicional durante o carregamento
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-800">Carregando dados do dashboard...</div>
      </div>
    );
  }

  // Renderização de erro
  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-red-700">Erro: {error}</div>
      </div>
    );
  }

  // Se não houver dados
  if (!dashboardData) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-800">Nenhum dado disponível</div>
      </div>
    );
  }

  const { kpis, salesOverTime, topTickets, topPromoters, recentOrders } = dashboardData;

  return (
    <div className="bg-white shadow rounded-lg p-6">
      {/* Seletor de período */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Dashboard</h2>
        <div className="flex gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="border rounded p-2 text-sm text-gray-800"
          >
            <option value="7days">Últimos 7 dias</option>
            <option value="30days">Últimos 30 dias</option>
            <option value="90days">Últimos 90 dias</option>
          </select>
        </div>
      </div>

      {/* Cards de KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <KPICard 
          title="Receita Total" 
          value={formatCurrency(kpis.totalRevenue)} 
          icon={<CurrencyDollarIcon />}
          description="Receita confirmada"
        />
        <KPICard 
          title="Pedidos" 
          value={kpis.totalOrders.toString()} 
          icon={<ShoppingBagIcon />}
          description={`${kpis.approvedOrders} aprovados, ${kpis.pendingOrders} pendentes`}
        />
        <KPICard 
          title="Ticket Médio" 
          value={formatCurrency(kpis.ticketAverage)} 
          icon={<TicketIcon />}
          description="Valor médio por pedido"
        />
      </div>

      {/* Gráfico de vendas ao longo do tempo */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Vendas ao Longo do Tempo</h3>
        <div className="bg-gray-50 p-4 rounded-lg h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={salesOverTime}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{fill: '#1F2937'}} />
              <YAxis 
                tickFormatter={(value) => new Intl.NumberFormat('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                }).format(value)}
                tick={{fill: '#1F2937'}}
              />
              <Tooltip 
                formatter={(value: any) => [formatCurrency(value), "Receita"]}
                labelFormatter={(label) => `Data: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#8884d8" 
                activeDot={{ r: 8 }}
                name="Receita"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Seção de Top Ingressos e Top Divulgadores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Top Ingressos */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Top Ingressos</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <TopPerformers data={topTickets} valueKey="sold" nameKey="name" label="Vendidos" />
          </div>
        </div>

        {/* Top Divulgadores */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Top Divulgadores</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <TopPerformers 
              data={topPromoters} 
              valueKey="revenue" 
              nameKey="name" 
              label="Receita" 
              formatValue={formatCurrency}
            />
          </div>
        </div>
      </div>

      {/* Pedidos Recentes */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Pedidos Recentes</h3>
        <RecentOrders orders={recentOrders} formatCurrency={formatCurrency} />
      </div>
    </div>
  );
}
