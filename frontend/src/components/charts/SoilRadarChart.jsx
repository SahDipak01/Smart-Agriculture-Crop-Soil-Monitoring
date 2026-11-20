import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

export default function SoilRadarChart({ soilTest }) {
  if (!soilTest) {
    return <div className="text-center py-10 text-xs text-slate-400">No soil data available</div>;
  }

  // Normalize each parameter to a 0 - 100 index for radar visualization
  const phNorm = soilTest.ph?.value ? Math.min(100, Math.max(0, (soilTest.ph.value / 7.0) * 100)) : 0;
  const ocNorm = soilTest.organicCarbon?.value ? Math.min(100, (soilTest.organicCarbon.value / 0.75) * 100) : 0;
  const nNorm = soilTest.nitrogen?.value ? Math.min(100, (soilTest.nitrogen.value / 400) * 100) : 0;
  const pNorm = soilTest.phosphorus?.value ? Math.min(100, (soilTest.phosphorus.value / 25) * 100) : 0;
  const kNorm = soilTest.potassium?.value ? Math.min(100, (soilTest.potassium.value / 280) * 100) : 0;
  const ecNorm = soilTest.electricalConductivity?.value ? Math.max(0, 100 - soilTest.electricalConductivity.value * 25) : 80;

  const data = [
    { parameter: 'pH Balance', score: Math.round(phNorm), benchmark: 100 },
    { parameter: 'Organic Carbon', score: Math.round(ocNorm), benchmark: 100 },
    { parameter: 'Available N', score: Math.round(nNorm), benchmark: 100 },
    { parameter: 'Available P', score: Math.round(pNorm), benchmark: 100 },
    { parameter: 'Available K', score: Math.round(kNorm), benchmark: 100 },
    { parameter: 'Salinity (EC)', score: Math.round(ecNorm), benchmark: 100 }
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="parameter" tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
          <Radar
            name="Soil Test Reading"
            dataKey="score"
            stroke="#16a34a"
            fill="#22c55e"
            fillOpacity={0.45}
          />
          <Radar
            name="ICAR Optimal Target"
            dataKey="benchmark"
            stroke="#94a3b8"
            strokeDasharray="3 3"
            fill="transparent"
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '12px' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
