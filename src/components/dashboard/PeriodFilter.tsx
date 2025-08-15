'use client';

interface PeriodFilterProps {
  currentPeriod: string;
  onPeriodChange: (period: string) => void;
  loading?: boolean;
}

export default function PeriodFilter({ currentPeriod, onPeriodChange, loading = false }: PeriodFilterProps) {
  const periods = [
    { value: '7days', label: '7 dias' },
    { value: '30days', label: '30 dias' },
    { value: '90days', label: '90 dias' },
  ];

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">Período:</span>
      <div className="flex rounded-md shadow-sm" role="group">
        {periods.map((period, index) => (
          <button
            key={period.value}
            type="button"
            disabled={loading}
            onClick={() => onPeriodChange(period.value)}
            className={`
              px-4 py-2 text-sm font-medium border transition-colors
              ${index === 0 ? 'rounded-l-md' : ''}
              ${index === periods.length - 1 ? 'rounded-r-md' : ''}
              ${index > 0 ? 'border-l-0' : ''}
              ${currentPeriod === period.value
                ? 'bg-blue-600 text-white border-blue-600 z-10'
                : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
              }
              ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:z-10'}
            `}
          >
            {period.label}
          </button>
        ))}
      </div>
    </div>
  );
}
