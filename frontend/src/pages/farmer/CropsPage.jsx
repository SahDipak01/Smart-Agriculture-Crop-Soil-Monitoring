import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import CropStageTimeline from '../../components/agricultural/CropStageTimeline';
import { formatDate } from '../../utils/formatters';
import {
  Wheat,
  Plus,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Droplets,
  TrendingUp,
  Clock
} from 'lucide-react';

const GROWTH_STAGES = [
  'LAND_PREP',
  'SOWING',
  'GERMINATION',
  'VEGETATIVE',
  'FLOWERING',
  'FRUIT_GRAIN_FORMATION',
  'MATURITY',
  'HARVESTED'
];

export default function CropsPage() {
  const [cycles, setCycles] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [farms, setFarms] = useState([]);
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isNewCycleOpen, setIsNewCycleOpen] = useState(false);
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [isHarvestModalOpen, setIsHarvestModalOpen] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Forms state
  const [cycleForm, setCycleForm] = useState({
    cropId: '',
    plotId: '',
    variety: '',
    season: 'RABI',
    sowingDate: new Date().toISOString().split('T')[0],
    cultivatedArea: '',
    expectedYieldQuintals: '',
    notes: ''
  });

  const [stageForm, setStageForm] = useState({
    stage: 'VEGETATIVE',
    notes: ''
  });

  const [harvestForm, setHarvestForm] = useState({
    actualHarvestDate: new Date().toISOString().split('T')[0],
    actualYieldQuintals: '',
    notes: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cyclesRes, catalogRes, farmsRes] = await Promise.all([
        api.get('/crops/cycles'),
        api.get('/crops/catalog'),
        api.get('/farms')
      ]);

      setCycles(cyclesRes.data.data || []);
      const cat = catalogRes.data.data || [];
      setCatalog(cat);
      if (cat.length > 0) setCycleForm((prev) => ({ ...prev, cropId: cat[0]._id }));

      const f = farmsRes.data.data || [];
      setFarms(f);
      if (f.length > 0) {
        fetchPlotsForFarm(f[0]._id);
      }
    } catch (err) {
      console.error('Failed to load crop cycles:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlotsForFarm = async (farmId) => {
    try {
      const res = await api.get(`/plots/farm/${farmId}`);
      const p = res.data.data || [];
      setPlots(p);
      if (p.length > 0) {
        setCycleForm((prev) => ({
          ...prev,
          plotId: p[0]._id,
          cultivatedArea: p[0].area
        }));
      }
    } catch (err) {
      console.error('Error fetching plots:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStartCycle = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/crops/cycles', cycleForm);
      setIsNewCycleOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error starting crop cycle');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStage = async (e) => {
    e.preventDefault();
    if (!selectedCycle) return;
    setSubmitting(true);
    try {
      await api.put(`/crops/cycles/${selectedCycle._id}/stage`, stageForm);
      setIsStageModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating stage');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordHarvest = async (e) => {
    e.preventDefault();
    if (!selectedCycle) return;
    setSubmitting(true);
    try {
      await api.put(`/crops/cycles/${selectedCycle._id}/harvest`, harvestForm);
      setIsHarvestModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording harvest');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading crop cycles and lifecycle timelines..." />;

  const activeCycles = cycles.filter((c) => c.status === 'ACTIVE');
  const pastCycles = cycles.filter((c) => c.status !== 'ACTIVE');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Crop Lifecycle & Phenology Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track cultivation from sowing to harvest, identify critical water stages, and record yield outputs
          </p>
        </div>

        <Button onClick={() => setIsNewCycleOpen(true)} icon={Plus}>
          Start New Crop Cycle
        </Button>
      </div>

      {cycles.length === 0 ? (
        <EmptyState
          icon={Wheat}
          title="No Active Crop Cycles Registered"
          description="Select a crop from the ICAR reference catalog and register a sowing event on one of your land plots."
          actionLabel="Start First Crop Cycle"
          onAction={() => setIsNewCycleOpen(true)}
          actionIcon={Plus}
        />
      ) : (
        <div className="space-y-6">
          {/* Active Cultivations */}
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Active Cultivation Cycles ({activeCycles.length})
            </h2>

            {activeCycles.map((cycle) => (
              <Card key={cycle._id} className="p-6 space-y-4 border-emerald-200 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-black text-slate-900">{cycle.cropName}</span>
                      {cycle.variety && (
                        <span className="text-xs text-slate-500 font-medium">({cycle.variety})</span>
                      )}
                      <Badge variant="emerald" size="xs">ACTIVE</Badge>
                      <Badge variant="slate" size="xs">{cycle.season} Season</Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Plot: <strong>{cycle.plot?.plotName}</strong> ({cycle.cultivatedArea} {cycle.areaUnit}) • Farm: {cycle.farm?.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedCycle(cycle);
                        setStageForm({ stage: cycle.currentGrowthStage, notes: '' });
                        setIsStageModalOpen(true);
                      }}
                      icon={Clock}
                    >
                      Advance Stage
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedCycle(cycle);
                        setIsHarvestModalOpen(true);
                      }}
                      icon={CheckCircle2}
                    >
                      Record Harvest
                    </Button>
                  </div>
                </div>

                {/* Growth Stage Visual Timeline */}
                <CropStageTimeline
                  currentStage={cycle.currentGrowthStage}
                  cropStages={cycle.crop?.growthStages || []}
                />

                {/* Cultivation Key Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Sown On</span>
                    <strong className="text-slate-800">{formatDate(cycle.sowingDate)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Expected Harvest</span>
                    <strong className="text-slate-800">{formatDate(cycle.expectedHarvestDate)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Expected Yield</span>
                    <strong className="text-slate-800">{cycle.expectedYieldQuintals} Quintals</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Current Phase</span>
                    <strong className="text-emerald-700 capitalize">
                      {cycle.currentGrowthStage?.toLowerCase()?.replace(/_/g, ' ')}
                    </strong>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Past Harvests */}
          {pastCycles.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900">
                Harvested / Concluded Cycles ({pastCycles.length})
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pastCycles.map((cycle) => (
                  <div key={cycle._id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{cycle.cropName}</h4>
                        <p className="text-xs text-slate-500">
                          {cycle.season} Season • Sown: {formatDate(cycle.sowingDate)}
                        </p>
                      </div>
                      <Badge variant="slate" size="xs">HARVESTED</Badge>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Harvest Date</span>
                        <strong className="text-slate-800">{formatDate(cycle.actualHarvestDate)}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Actual Yield</span>
                        <strong className="text-emerald-700">{cycle.actualYieldQuintals} Quintals</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Start New Crop Cycle */}
      <Modal
        isOpen={isNewCycleOpen}
        onClose={() => setIsNewCycleOpen(false)}
        title="Start New Crop Cultivation Cycle"
      >
        <form onSubmit={handleStartCycle} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Crop from Catalog *
              </label>
              <select
                required
                value={cycleForm.cropId}
                onChange={(e) => setCycleForm({ ...cycleForm, cropId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {catalog.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.category})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Variety / Cultivar Name
              </label>
              <input
                type="text"
                value={cycleForm.variety}
                onChange={(e) => setCycleForm({ ...cycleForm, variety: e.target.value })}
                placeholder="e.g. HD-2967 Pusa Wheat"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Farm Plot *
              </label>
              <select
                required
                value={cycleForm.plotId}
                onChange={(e) => setCycleForm({ ...cycleForm, plotId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {plots.map((p) => (
                  <option key={p._id} value={p._id}>{p.plotName} ({p.area} {p.areaUnit})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Season *
              </label>
              <select
                value={cycleForm.season}
                onChange={(e) => setCycleForm({ ...cycleForm, season: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="RABI">Rabi (Winter - Oct/Nov to Mar/Apr)</option>
                <option value="KHARIF">Kharif (Monsoon - Jun/Jul to Oct/Nov)</option>
                <option value="ZAID">Zaid (Summer - Mar to Jun)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Sowing Date *
              </label>
              <input
                type="date"
                required
                value={cycleForm.sowingDate}
                onChange={(e) => setCycleForm({ ...cycleForm, sowingDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Cultivated Area
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={cycleForm.cultivatedArea}
                onChange={(e) => setCycleForm({ ...cycleForm, cultivatedArea: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Expected Yield (Qtl)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={cycleForm.expectedYieldQuintals}
                onChange={(e) => setCycleForm({ ...cycleForm, expectedYieldQuintals: e.target.value })}
                placeholder="e.g. 75"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsNewCycleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Start Cultivation Cycle
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Advance Stage */}
      <Modal
        isOpen={isStageModalOpen}
        onClose={() => setIsStageModalOpen(false)}
        title={`Advance Phenological Stage for ${selectedCycle?.cropName}`}
      >
        <form onSubmit={handleUpdateStage} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Select Current Growth Stage
            </label>
            <select
              value={stageForm.stage}
              onChange={(e) => setStageForm({ ...stageForm, stage: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            >
              {GROWTH_STAGES.map((st) => (
                <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Field Observations / Notes
            </label>
            <textarea
              rows={3}
              value={stageForm.notes}
              onChange={(e) => setStageForm({ ...stageForm, notes: e.target.value })}
              placeholder="e.g. Vigorous canopy growth, tiller initiation observed."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsStageModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Update Growth Stage
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Record Harvest */}
      <Modal
        isOpen={isHarvestModalOpen}
        onClose={() => setIsHarvestModalOpen(false)}
        title={`Document Harvest for ${selectedCycle?.cropName}`}
      >
        <form onSubmit={handleRecordHarvest} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Harvest Date *
              </label>
              <input
                type="date"
                required
                value={harvestForm.actualHarvestDate}
                onChange={(e) => setHarvestForm({ ...harvestForm, actualHarvestDate: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Actual Yield (Quintals) *
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={harvestForm.actualYieldQuintals}
                onChange={(e) => setHarvestForm({ ...harvestForm, actualYieldQuintals: e.target.value })}
                placeholder="e.g. 78.5"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsHarvestModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Conclude Cycle & Mark Harvested
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
