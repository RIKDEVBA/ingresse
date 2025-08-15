'use client';

import { ReactNode } from 'react';

interface KPICardProps {
  title: string;
  value: string;
  icon: ReactNode;
  description?: string;
}

export default function KPICard({ title, value, icon, description }: KPICardProps) {
  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-gray-800 font-semibold">{title}</h3>
        <div className="text-indigo-600 w-8 h-8">{icon}</div>
      </div>
      <p className="text-2xl font-bold mb-1 text-gray-900">{value}</p>
      {description && <p className="text-gray-700 text-sm">{description}</p>}
    </div>
  );
}
