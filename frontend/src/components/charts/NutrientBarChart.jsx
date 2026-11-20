import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export default function NutrientBarChart({ target = { n: 120, p: 60, k: 40 }, applied = { nitrogen: 0, phosphorus: 0, potassium: 0 } }) {
  const data = [
    { nutrient: 'Nitrogen (N)', Target: target.n || 0, Applied: applied.nitrogen || 0 },
    { nutrient: 'Phosphorus (P)', Target: target.p || 0, Applied: applied.phosphorus || 0 },
    { nutrient: 'Potassium (K)', Target: target.k || 0, Applied: applied.potassium || 0 }
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="nutrient" tick={{ fill: '#64748b', fontSize: 11 }} />
          <YAxis unit=" kg" tick={{ fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '12px' }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
          <Bar dataKey="Target" name="Standard Target (kg/ha)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Applied" name="Active Nutrient Applied (kg)" fill="#16a34a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
