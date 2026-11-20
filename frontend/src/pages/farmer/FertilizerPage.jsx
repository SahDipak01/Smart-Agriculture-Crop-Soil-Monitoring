import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import NutrientBarChart from '../../components/charts/NutrientBarChart';
import { formatDate } from '../../utils/formatters';
import { Sparkles, Plus, Scale, Sprout } from 'lucide-react';

export default function FertilizerPage() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    plotId: '',
    applicationDate: new Date().toISOString().split('T')[0],
    fertilizerCategory: 'CHEMICAL',
    fertilizerName: 'Neem Coated Urea',
    npkRatio: { nPercent: 46, pPercent: 0, kPercent: 0 },
    quantityApplied: '',
    quantityUnit: 'KG',
    applicationMethod: 'BROADCASTING',
    notes: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsRes, analyticsRes, farmsRes] = await Promise.all([
        api.get('/fertilizer'),
        api.get('/fertilizer/analytics'),
        api.get('/farms')
      ]);

      setRecords(logsRes.data.data || []);
      setAnalytics(analyticsRes.data.data || null);

      const f = farmsRes.data.data || [];
      if (f.length > 0) {
        const plotsRes = await api.get(`/plots/farm/${f[0]._id}`);
        const p = plotsRes.data.data || [];
        setPlots(p);
        if (p.length > 0) setFormData((prev) => ({ ...prev, plotId: p[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load fertilizer records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePresetSelect = (name, n, p, k, cat) => {
    setFormData((prev) => ({
      ...prev,
      fertilizerName: name,
      fertilizerCategory: cat,
      npkRatio: { nPercent: n, pPercent: p, kPercent: k }
    }));
  };

  const handleLogFertilizer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/fertilizer', formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error documenting fertilizer application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Calculating active nutrient application and NPK balance..." />;

  const appliedNutrients = analytics?.totalActiveNutrientsKg || { nitrogen: 0, phosphorus: 0, potassium: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Fertilizer & Nutrient Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain calibrated NPK nutrient balances, track commercial vs organic inputs, and avoid soil acidification
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
          Log Fertilizer Application
        </Button>
      </div>

      {/* Applied Pure Nutrients KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pure Nitrogen (N) Applied"
          value={appliedNutrients.nitrogen}
          unit="kg"
          subtitle="Essential for vegetative biomass"
          icon={Sparkles}
          color="blue"
        />
        <StatCard
          title="Pure Phosphorus (P) Applied"
          value={appliedNutrients.phosphorus}
          unit="kg"
          subtitle="Root development & early tillering"
          icon={Sparkles}
          color="amber"
        />
        <StatCard
          title="Pure Potassium (K) Applied"
          value={appliedNutrients.potassium}
          unit="kg"
          subtitle="Disease resistance & grain plumpness"
          icon={Sparkles}
          color="purple"
        />
      </div>

      {/* Bar Chart: Target vs Applied */}
      <Card title="NPK Application vs Target Benchmark" subtitle="Active elemental kilograms applied across plots">
        <NutrientBarChart applied={appliedNutrients} />
      </Card>

      {/* Fertilizer Logs Table */}
      {records.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No Fertilizer Applications Logged"
          description="Record basal and top-dressing applications to automatically calculate pure N-P-K supplied to your crops."
          actionLabel="Log First Application"
          onAction={() => setIsModalOpen(true)}
          actionIcon={Plus}
        />
      ) : (
        <Card title="Fertilizer Application Audit Trail" subtitle="Detailed breakdown of commercial & organic inputs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Plot & Target Crop</th>
                  <th className="py-3 px-4">Fertilizer Name</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Active Nutrients (N - P - K)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {records.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-slate-900">{formatDate(rec.applicationDate)}</strong>
                    </td>
                    <td className="py-3 px-4">
                      <strong className="block text-slate-900">{rec.plot?.plotName}</strong>
                      <span className="text-[11px] text-emerald-700 font-bold">
                        {rec.cropCycle?.cropName || 'General Plot'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <strong className="text-slate-900 block">{rec.fertilizerName}</strong>
                      <span className="text-[10px] text-slate-400">
                        NPK {rec.npkRatio?.nPercent}-{rec.npkRatio?.pPercent}-{rec.npkRatio?.kPercent} • {rec.fertilizerCategory}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-slate-900 text-sm">{rec.quantityApplied}</strong>{' '}
                      <span className="text-[11px] text-slate-500 font-semibold">{rec.quantityUnit}</span>
                    </td>
                    <td className="py-3 px-4 capitalize">
                      {rec.applicationMethod?.toLowerCase()?.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {rec.calculatedNutrientSupplied?.n_kg}kg N • {rec.calculatedNutrientSupplied?.p_kg}kg P • {rec.calculatedNutrientSupplied?.k_kg}kg K
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal: Log Fertilizer */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Document Fertilizer Application"
      >
        <form onSubmit={handleLogFertilizer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Land Plot *
              </label>
              <select
                required
                value={formData.plotId}
                onChange={(e) => setFormData({ ...formData, plotId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {plots.map((p) => (
                  <option key={p._id} value={p._id}>{p.plotName} ({p.area} {p.areaUnit})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Application Date *
              </label>
              <input
                type="date"
                required
                value={formData.applicationDate}
                onChange={(e) => setFormData({ ...formData, applicationDate: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          {/* Quick Fertilizer Presets */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
              Quick Select Standard Commercial / Organic Fertilizer
            </label>
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <button
                type="button"
                onClick={() => handlePresetSelect('Neem Coated Urea', 46, 0, 0, 'CHEMICAL')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 font-semibold"
              >
                Urea (46-0-0)
              </button>
              <button
                type="button"
                onClick={() => handlePresetSelect('DAP (Diammonium Phosphate)', 18, 46, 0, 'CHEMICAL')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 font-semibold"
              >
                DAP (18-46-0)
              </button>
              <button
                type="button"
                onClick={() => handlePresetSelect('MOP (Muriate of Potash)', 0, 0, 60, 'CHEMICAL')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 font-semibold"
              >
                MOP (0-0-60)
              </button>
              <button
                type="button"
                onClick={() => handlePresetSelect('Enriched Vermicompost', 1.6, 0.7, 1.2, 'ORGANIC_COMPOST')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 font-semibold"
              >
                Vermicompost
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Fertilizer Name *
              </label>
              <input
                type="text"
                required
                value={formData.fertilizerName}
                onChange={(e) => setFormData({ ...formData, fertilizerName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  required
                  value={formData.quantityApplied}
                  onChange={(e) => setFormData({ ...formData, quantityApplied: e.target.value })}
                  placeholder="e.g. 50"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Unit
                </label>
                <select
                  value={formData.quantityUnit}
                  onChange={(e) => setFormData({ ...formData, quantityUnit: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="KG">Kilograms (kg)</option>
                  <option value="QUINTAL">Quintals (100 kg)</option>
                  <option value="LITERS">Liters (Foliar)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Application Method *
              </label>
              <select
                value={formData.applicationMethod}
                onChange={(e) => setFormData({ ...formData, applicationMethod: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="BROADCASTING">Broadcasting (Uniform spreading)</option>
                <option value="BASAL_APPLICATION">Basal Application (At sowing below seed)</option>
                <option value="BAND_PLACEMENT">Band Placement (Side dressing)</option>
                <option value="FERTIGATION">Fertigation (Via Drip line)</option>
                <option value="FOLIAR_SPRAY">Foliar Micronutrient Spray</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Category
              </label>
              <select
                value={formData.fertilizerCategory}
                onChange={(e) => setFormData({ ...formData, fertilizerCategory: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="CHEMICAL">Chemical Synthetic Fertilizer</option>
                <option value="ORGANIC_COMPOST">Organic Compost / FYM</option>
                <option value="BIO_FERTILIZER">Bio-Fertilizer (Rhizobium, PSB)</option>
                <option value="MICRONUTRIENT_SPRAY">Micronutrient Chelate</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Document Nutrient Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
