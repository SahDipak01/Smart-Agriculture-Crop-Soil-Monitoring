import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { formatDate } from '../../utils/formatters';

export default function SoilTrendChart({ tests = [] }) {
  if (!tests || tests.length === 0) {
    return <div className="text-center py-10 text-xs text-slate-400">No historical soil tests recorded</div>;
  }

  // Sort ascending for chronological graph display
  const sorted = [...tests].sort((a, b) => new Date(a.testDate) - new Date(b.testDate));

  const data = sorted.map((t) => ({
    date: formatDate(t.testDate),
    score: t.overallHealthScore || 0,
    nitrogen: t.nitrogen?.value || 0,
    phosphorus: t.phosphorus?.value || 0,
    potassium: t.potassium?.value || 0,
    ph: t.ph?.value || 0
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '12px' }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
          <Line
            type="monotone"
            dataKey="score"
            name="Soil Health Score (0-100)"
            stroke="#16a34a"
            strokeWidth={3}
            dot={{ r: 5 }}
            activeDot={{ r: 8 }}
          />
          <Line
            type="monotone"
            dataKey="nitrogen"
            name="Available N (kg/ha)"
            stroke="#3b82f6"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="phosphorus"
            name="Available P (kg/ha)"
            stroke="#f59e0b"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="potassium"
            name="Available K (kg/ha)"
            stroke="#8b5cf6"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
