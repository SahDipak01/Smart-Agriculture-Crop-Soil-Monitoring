import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  FileSpreadsheet,
  Download,
  FileText,
  Printer,
  Table,
  Droplets,
  FlaskConical,
  Sparkles
} from 'lucide-react';

export default function ReportsPage() {
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dossierLoading, setDossierLoading] = useState(false);

  useEffect(() => {
    const fetchFarms = async () => {
      try {
        setLoading(true);
        const res = await api.get('/farms');
        const f = res.data.data || [];
        setFarms(f);
        if (f.length > 0) {
          setSelectedFarmId(f[0]._id);
          fetchDossier(f[0]._id);
        }
      } catch (err) {
        console.error('Error fetching farms:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFarms();
  }, []);

  const fetchDossier = async (fId) => {
    try {
      setDossierLoading(true);
      const res = await api.get(`/reports/farm-dossier/${fId}`);
      setDossier(res.data.data);
    } catch (err) {
      console.error('Error fetching farm dossier:', err);
    } finally {
      setDossierLoading(false);
    }
  };

  const handleFarmSelect = (e) => {
    const fId = e.target.value;
    setSelectedFarmId(fId);
    fetchDossier(fId);
  };

  const handleDownloadCsv = async (type) => {
    try {
      const response = await api.get(`/reports/export/${type}?farmId=${selectedFarmId}`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${type}_records_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Failed to export CSV:', err);
      alert('Failed to download CSV: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) return <LoadingSpinner message="Preparing export generators..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Agricultural Reports & Data Dossiers
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Export structured CSV data for record keeping, bank credit applications, and government schemes
          </p>
        </div>

        {farms.length > 1 && (
          <select
            value={selectedFarmId}
            onChange={handleFarmSelect}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-2xs"
          >
            {farms.map((f) => (
              <option key={f._id} value={f._id}>
                {f.name} ({f.farmIdentifier})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Quick CSV Export Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Soil Tests CSV Export</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Full chronological chemical ratings: pH, EC, OC, N, P, K, and micronutrients.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleDownloadCsv('soil')}
            icon={Download}
            className="w-full"
          >
            Download Soil CSV
          </Button>
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-100">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Irrigation Log CSV</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Water volumes, irrigation methods, duration, and soil moisture delta history.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleDownloadCsv('irrigation')}
            icon={Download}
            className="w-full"
          >
            Download Irrigation CSV
          </Button>
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Fertilizer Application CSV</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Elemental pure N, P, K delivery breakdown and commercial input audits.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleDownloadCsv('fertilizer')}
            icon={Download}
            className="w-full"
          >
            Download Fertilizer CSV
          </Button>
        </Card>
      </div>

      {/* Printable Comprehensive Dossier Preview */}
      {dossierLoading ? (
        <LoadingSpinner message="Compiling farm records into audit dossier..." />
      ) : dossier ? (
        <Card
          title={`Comprehensive Agronomic Dossier - ${dossier.farm?.name}`}
          subtitle={`Generated on ${new Date(dossier.generatedAt).toLocaleString()}`}
          headerAction={
            <Button size="sm" variant="secondary" onClick={() => window.print()} icon={Printer}>
              Print / Save as PDF
            </Button>
          }
        >
          <div className="space-y-6 text-xs text-slate-700">
            {/* Farm Property Specs */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Farm ID</span>
                <strong className="text-slate-900 font-mono">{dossier.farm?.identifier}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Total Area</span>
                <strong className="text-slate-900">{dossier.farm?.totalArea}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Soil Classification</span>
                <strong className="text-slate-900 capitalize">{dossier.farm?.soilType}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Location</span>
                <strong className="text-slate-900">{dossier.farm?.location}</strong>
              </div>
            </div>

            {/* Sub-Plots Table */}
            <div>
              <h4 className="font-bold text-slate-900 mb-2">Registered Sub-Plots ({dossier.plotsCount})</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 text-slate-600 text-[11px] font-bold">
                    <tr>
                      <th className="p-2.5">Identifier</th>
                      <th className="p-2.5">Plot Name</th>
                      <th className="p-2.5">Area</th>
                      <th className="p-2.5">Soil Type</th>
                      <th className="p-2.5">Current Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dossier.plotsSummary?.map((p) => (
                      <tr key={p.identifier}>
                        <td className="p-2.5 font-mono font-bold">{p.identifier}</td>
                        <td className="p-2.5">{p.name}</td>
                        <td className="p-2.5">{p.area}</td>
                        <td className="p-2.5 capitalize">{p.soilType}</td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Crop Cultivations */}
            <div>
              <h4 className="font-bold text-slate-900 mb-2">Crop Cultivation History ({dossier.cropCyclesSummary?.length || 0})</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 text-slate-600 text-[11px] font-bold">
                    <tr>
                      <th className="p-2.5">Crop & Variety</th>
                      <th className="p-2.5">Season</th>
                      <th className="p-2.5">Sowing Date</th>
                      <th className="p-2.5">Stage</th>
                      <th className="p-2.5">Expected Yield</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dossier.cropCyclesSummary?.map((c, i) => (
                      <tr key={i}>
                        <td className="p-2.5 font-bold">{c.crop} {c.variety ? `(${c.variety})` : ''}</td>
                        <td className="p-2.5">{c.season}</td>
                        <td className="p-2.5">{new Date(c.sownOn).toLocaleDateString()}</td>
                        <td className="p-2.5 capitalize">{c.stage?.toLowerCase()?.replace(/_/g, ' ')}</td>
                        <td className="p-2.5">{c.expectedYield}</td>
                        <td className="p-2.5 font-bold text-emerald-700">{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Active Soil Advisories Summary */}
            {dossier.activeRecommendations?.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Outstanding Scientific Advisories ({dossier.activeRecommendations.length})</h4>
                <div className="space-y-2">
                  {dossier.activeRecommendations.map((r, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900">{r.title}</strong>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">{r.priority}</span>
                      </div>
                      <p className="mt-1 text-slate-600 text-[11px]">{r.suggestedAction}</p>
                      {r.dosage && <p className="mt-0.5 text-emerald-800 font-bold text-[11px]">Dosage: {r.dosage}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
