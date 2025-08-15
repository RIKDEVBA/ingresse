'use client';

import DashboardStats from '@/components/dashboard/DashboardStats';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Visão geral das vendas e estatísticas
        </p>
      </div>

      {/* Dashboard estatísticas */}
      <DashboardStats />
    </div>
  );
}
