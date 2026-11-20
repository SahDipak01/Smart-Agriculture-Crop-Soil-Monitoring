import React from 'react';
import Badge from '../common/Badge';
import { getHealthScoreColor, formatDate } from '../../utils/formatters';
import { ShieldCheck, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

export default function SoilHealthScorecard({ soilTest }) {
  if (!soilTest) return null;

  const score = soilTest.overallHealthScore || 0;
  const scoreBadge = getHealthScoreColor(score);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* Top: Score, Date & Data Source */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Soil Health Index
            </span>
            <Badge variant={soilTest.dataSource === 'LABORATORY_REPORT' ? 'blue' : 'slate'} size="xs">
              <FileText className="w-3 h-3 mr-1" />
              {soilTest.dataSource?.replace(/_/g, ' ')}
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Sampled on {formatDate(soilTest.testDate)}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 ${scoreBadge.bg}`}>
            <span className="text-2xl font-black">{score}</span>
            <div className="text-left leading-tight">
              <span className="block text-xs font-bold">/ 100</span>
              <span className="block text-[10px] uppercase font-semibold">{scoreBadge.text}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of 6 Key Parameters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Soil pH</span>
          <span className="text-base font-extrabold text-slate-800 block mt-0.5">
            {soilTest.ph?.value != null ? soilTest.ph.value : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block truncate">
            {soilTest.ph?.status?.replace(/_/g, ' ') || 'Not tested'}
          </span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Salinity (EC)</span>
          <span className="text-base font-extrabold text-slate-800 block mt-0.5">
            {soilTest.electricalConductivity?.value != null ? `${soilTest.electricalConductivity.value}` : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block">
            {soilTest.electricalConductivity?.value != null ? 'dS/m' : 'Not tested'}
          </span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Organic Carbon</span>
          <span className="text-base font-extrabold text-slate-800 block mt-0.5">
            {soilTest.organicCarbon?.value != null ? `${soilTest.organicCarbon.value}%` : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block">
            {soilTest.organicCarbon?.status || 'Not tested'}
          </span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Available N</span>
          <span className="text-base font-extrabold text-slate-800 block mt-0.5">
            {soilTest.nitrogen?.value != null ? `${soilTest.nitrogen.value}` : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block">kg/ha ({soilTest.nitrogen?.status || 'N/A'})</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Available P</span>
          <span className="text-base font-extrabold text-slate-800 block mt-0.5">
            {soilTest.phosphorus?.value != null ? `${soilTest.phosphorus.value}` : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block">kg/ha ({soilTest.phosphorus?.status || 'N/A'})</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Available K</span>
          <span className="text-base font-extrabold text-slate-800 block mt-0.5">
            {soilTest.potassium?.value != null ? `${soilTest.potassium.value}` : 'N/A'}
          </span>
          <span className="text-[10px] text-slate-500 font-medium block">kg/ha ({soilTest.potassium?.status || 'N/A'})</span>
        </div>
      </div>

      {/* Missing Parameters Warning */}
      {soilTest.missingParameters?.length > 0 && (
        <div className="flex items-start gap-2 p-3 bg-amber-50/60 rounded-xl border border-amber-200/60 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Missing Laboratory Parameters: </span>
            <span>{soilTest.missingParameters.join(', ')}. Complete secondary & micronutrient analysis is recommended for accurate diagnostic coverage.</span>
          </div>
        </div>
      )}

      {/* Officer Verification Stamp */}
      {soilTest.verifiedByOfficer?.isVerified && (
        <div className="flex items-center justify-between p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/60 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-bold">Verified by Agricultural Extension Officer</span>
          </div>
          <span className="text-emerald-700 italic">
            "{soilTest.verifiedByOfficer.remarks || 'Validated'}"
          </span>
        </div>
      )}
    </div>
  );
}
