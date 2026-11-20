import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FarmLocationMap from '../../components/maps/FarmLocationMap';
import SoilHealthScorecard from '../../components/agricultural/SoilHealthScorecard';
import { MapPin, Plus, ArrowLeft, Layers, FlaskConical, Wheat, Droplets } from 'lucide-react';

export default function FarmDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPlotModalOpen, setIsPlotModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [plotForm, setPlotForm] = useState({
    plotName: '',
    plotIdentifier: '',
    area: '',
    areaUnit: 'ACRES',
    soilType: '',
    slope: 'FLAT',
    drainage: 'GOOD'
  });

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/farms/${id}`);
      setData(res.data.data);
      if (res.data.data?.farm) {
        setPlotForm((prev) => ({
          ...prev,
          areaUnit: res.data.data.farm.areaUnit,
          soilType: res.data.data.farm.primarySoilType
        }));
      }
    } catch (err) {
      console.error('Failed to load farm details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleCreatePlot = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/plots/farm/${id}`, plotForm);
      setIsPlotModalOpen(false);
      setPlotForm({
        plotName: '',
        plotIdentifier: '',
        area: '',
        areaUnit: data?.farm?.areaUnit || 'ACRES',
        soilType: data?.farm?.primarySoilType || '',
        slope: 'FLAT',
        drainage: 'GOOD'
      });
      fetchDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating plot');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading farm and plot geometry..." />;
  if (!data?.farm) return <div className="p-8 text-center text-slate-500">Farm record not found</div>;

  const { farm, plots = [], latestSoilTests = [], activeCropCycles = [] } = data;

  return (
    <div className="space-y-6">
      {/* Back button and Header */}
      <div>
        <Link
          to="/farmer/farms"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-600 mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Farms List
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {farm.farmIdentifier}
              </span>
              <Badge variant={farm.status === 'ACTIVE' ? 'emerald' : 'slate'} size="xs">
                {farm.status}
              </Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
              {farm.name}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {farm.location?.village}, {farm.location?.district}, {farm.location?.state}
            </p>
          </div>

          <Button onClick={() => setIsPlotModalOpen(true)} icon={Plus}>
            Add Land Plot
          </Button>
        </div>
      </div>

      {/* Grid: Farm Info & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
            Agronomic Specifications
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Total Land Area:</span>
              <strong className="text-slate-800">{farm.totalArea} {farm.areaUnit}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Primary Soil Type:</span>
              <strong className="text-slate-800 capitalize">{farm.primarySoilType?.toLowerCase()?.replace('_', ' ')}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Irrigation Method:</span>
              <strong className="text-slate-800">{farm.primaryIrrigationMethod}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Water Sources:</span>
              <strong className="text-slate-800">{farm.irrigationSources?.join(', ') || 'N/A'}</strong>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Monitored Plots:</span>
              <strong className="text-emerald-700">{plots.length} Sub-Plots</strong>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <FarmLocationMap
            coordinates={farm.location?.coordinates}
            farmName={farm.name}
            village={farm.location?.village}
            district={farm.location?.district}
          />
        </div>
      </div>

      {/* Sub-Plots Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" /> Land Plots under {farm.name} ({plots.length})
          </h3>
          <Button size="sm" variant="outline" onClick={() => setIsPlotModalOpen(true)} icon={Plus}>
            New Plot
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plots.map((plot) => (
            <div
              key={plot._id}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-emerald-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  {plot.plotIdentifier}
                </span>
                <Badge
                  variant={
                    plot.status === 'CULTIVATED'
                      ? 'emerald'
                      : plot.status === 'FALLOW'
                      ? 'amber'
                      : 'slate'
                  }
                  size="xs"
                >
                  {plot.status}
                </Badge>
              </div>

              <h4 className="font-bold text-sm text-slate-900 mt-2">{plot.plotName}</h4>

              <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Area</span>
                  <strong className="text-slate-800">{plot.area} {plot.areaUnit}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Drainage</span>
                  <strong className="text-slate-800">{plot.drainage}</strong>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <Link
                  to={`/farmer/soil-tests?plotId=${plot._id}`}
                  className="font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  <FlaskConical className="w-3.5 h-3.5" /> Soil Tests
                </Link>
                <Link
                  to={`/farmer/crops?plotId=${plot._id}`}
                  className="font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Wheat className="w-3.5 h-3.5" /> Crops
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Latest Soil Health for this Farm */}
      {latestSoilTests.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight">
            Latest Farm Soil Health Card
          </h3>
          <SoilHealthScorecard soilTest={latestSoilTests[0]} />
        </div>
      )}

      {/* Modal: Add Plot */}
      <Modal
        isOpen={isPlotModalOpen}
        onClose={() => setIsPlotModalOpen(false)}
        title={`Register Land Plot under ${farm.name}`}
      >
        <form onSubmit={handleCreatePlot} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Plot Name *
              </label>
              <input
                type="text"
                required
                value={plotForm.plotName}
                onChange={(e) => setPlotForm({ ...plotForm, plotName: e.target.value })}
                placeholder="e.g. North Canal Plot A1"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Plot Identifier Code *
              </label>
              <input
                type="text"
                required
                value={plotForm.plotIdentifier}
                onChange={(e) => setPlotForm({ ...plotForm, plotIdentifier: e.target.value })}
                placeholder="e.g. PLT-A2"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Plot Area *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={plotForm.area}
                onChange={(e) => setPlotForm({ ...plotForm, area: e.target.value })}
                placeholder="e.g. 2.0"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Drainage Quality
              </label>
              <select
                value={plotForm.drainage}
                onChange={(e) => setPlotForm({ ...plotForm, drainage: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="EXCELLENT">Excellent (Quick infiltration)</option>
                <option value="GOOD">Good (Standard loamy soil)</option>
                <option value="MODERATE">Moderate (Occasional water logging)</option>
                <option value="POOR">Poor (Heavy clay / standing water)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsPlotModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Plot Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
