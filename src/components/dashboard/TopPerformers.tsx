'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// Cores para os gráficos
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

interface TopPerformersProps {
  data: any[];
  valueKey: string;
  nameKey: string;
  label: string;
  formatValue?: (value: number) => string;
}

export default function TopPerformers({ 
  data, 
  valueKey, 
  nameKey, 
  label, 
  formatValue = (value) => value.toString() 
}: TopPerformersProps) {
  if (!data || data.length === 0) {
    return <div className="text-gray-700 p-4 font-medium">Nenhum dado disponível</div>;
  }

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
        >
          <XAxis type="number" tick={{fill: '#1F2937'}} />
          <YAxis 
            type="category" 
            dataKey={nameKey} 
            width={100}
            tick={{ fontSize: 12, fill: '#1F2937' }}
          />
          <Tooltip 
            formatter={(value: any) => formatValue(value)}
            labelFormatter={(label) => `Nome: ${label}`}
          />
          <Bar dataKey={valueKey} name={label}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
