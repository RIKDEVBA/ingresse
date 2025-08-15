'use client';

import { TrophyIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

interface TopPromotersProps {
  data: Array<{
    name: string;
    revenue: number;
  }>;
}

export default function TopPromoters({ data }: TopPromotersProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getMedalIcon = (index: number) => {
    const medals = ['🥇', '🥈', '🥉'];
    return medals[index] || '🏅';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-6">
        <div className="flex items-center space-x-2">
          <TrophyIcon className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-medium text-gray-900">Top Divulgadores</h3>
        </div>
        <p className="text-sm text-gray-600">Ranking por receita gerada</p>
      </div>
      
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-500">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum divulgador ativo</h3>
            <p className="mt-1 text-sm text-gray-500">Os divulgadores aparecerão quando gerarem vendas.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((promoter, index) => (
            <div 
              key={promoter.name} 
              className={`flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                index === 0 ? 'bg-yellow-50 border-yellow-200' :
                index === 1 ? 'bg-gray-50 border-gray-200' :
                index === 2 ? 'bg-orange-50 border-orange-200' :
                'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className="text-2xl">{getMedalIcon(index)}</div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{promoter.name}</span>
                    {index === 0 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                        👑 Líder
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">#{index + 1} posição</div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="flex items-center space-x-1 text-green-600 font-bold">
                  <CurrencyDollarIcon className="w-4 h-4" />
                  <span>{formatCurrency(promoter.revenue)}</span>
                </div>
                <div className="text-xs text-gray-500">receita gerada</div>
              </div>
            </div>
          ))}
          
          {data.length < 3 && (
            <div className="text-center py-4 text-gray-400 text-sm">
              {data.length === 1 ? 'Apenas 1 divulgador ativo' : `${data.length} divulgadores ativos`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
