import React, { useState, useEffect } from 'react';
import { 
  Plus, Droplets, Sparkles, HeartPulse, X, 
  Check, ArrowRight, CheckCircle2 
} from 'lucide-react';
import api from '../../api/client';
import Modal from './Modal';
import Button from './Button';

export default function QuickAddFAB({ onActionComplete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'IRRIGATION' | 'FERTILIZER' | 'HEALTH'
  const [plots, setPlots] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [loadingContext, setLoadingContext] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Irrigation Form State
  const [irrigForm, setIrrigForm] = useState({
    plotId: '',
    waterVolumeLiters: '2500',
    method: 'DRIP',
    waterSource: 'TUBEWELL',
    durationHours: '2'
  });

  // Fertilizer Form State
  const [fertForm, setFertForm] = useState({
    plotId: '',
    fertilizerName: 'Neem Coated Urea',
    fertilizerCategory: 'CHEMICAL',
    quantityApplied: '50',
    quantityUnit: 'KG',
    applicationMethod: 'BROADCASTING',
    npkRatio: { nPercent: 46, pPercent: 0, kPercent: 0 }
  });

  // Health Form State
  const [healthForm, setHealthForm] = useState({
    cropCycleId: '',
    growthObservation: '',
    symptoms: ['CHLOROSIS_YELLOWING']
  });

  useEffect(() => {
    if (activeModal && plots.length === 0) {
      loadFarmContext();
    }
  }, [activeModal]);

  const loadFarmContext = async () => {
    try {
      setLoadingContext(true);
      const [farmsRes, cropsRes] = await Promise.all([
        api.get('/farms'),
        api.get('/crops/cycles?status=ACTIVE')
      ]);

      const farmsList = farmsRes.data.data || [];
      const activeList = cropsRes.data.data || [];
      setCycles(activeList);

      if (farmsList.length > 0) {
        const plotsRes = await api.get(`/plots/farm/${farmsList[0]._id}`);
        const plotList = plotsRes.data.data || [];
        setPlots(plotList);
        if (plotList.length > 0) {
          setIrrigForm(prev => ({ ...prev, plotId: plotList[0]._id }));
          setFertForm(prev => ({ ...prev, plotId: plotList[0]._id }));
        }
      }
      if (activeList.length > 0) {
        setHealthForm(prev => ({ ...prev, cropCycleId: activeList[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load quick context:', err);
    } finally {
      setLoadingContext(false);
    }
  };

  const handleIrrigationSubmit = async (e) => {
    e.preventDefault();
    if (!irrigForm.plotId) return;

    try {
      setSubmitting(true);
      await api.post('/irrigation', {
        plotId: irrigForm.plotId,
        waterVolumeLiters: Number(irrigForm.waterVolumeLiters),
        method: irrigForm.method,
        waterSource: irrigForm.waterSource,
        durationHours: Number(irrigForm.durationHours),
        applicationDate: new Date()
      });
      showToast('💧 Irrigation log recorded successfully!');
      setActiveModal(null);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record irrigation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFertilizerSubmit = async (e) => {
    e.preventDefault();
    if (!fertForm.plotId) return;

    try {
      setSubmitting(true);
      await api.post('/fertilizer', {
        plotId: fertForm.plotId,
        fertilizerName: fertForm.fertilizerName,
        fertilizerCategory: fertForm.fertilizerCategory,
        quantityApplied: Number(fertForm.quantityApplied),
        quantityUnit: fertForm.quantityUnit,
        applicationMethod: fertForm.applicationMethod,
        npkRatio: fertForm.npkRatio,
        applicationDate: new Date()
      });
      showToast('🌿 Fertilizer application documented!');
      setActiveModal(null);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record fertilizer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHealthSubmit = async (e) => {
    e.preventDefault();
    if (!healthForm.cropCycleId) return;

    try {
      setSubmitting(true);
      await api.post('/crop-health', {
        cropCycleId: healthForm.cropCycleId,
        growthObservation: healthForm.growthObservation || 'Foliar symptoms observed during field inspection.',
        symptoms: healthForm.symptoms
      });
      showToast('⚠️ Crop health issue submitted for officer review!');
      setActiveModal(null);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to report crop health issue');
    } finally {
      setSubmitting(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Action Button */}
      <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40">
        <button
          onClick={() => setIsOpen(prev => !prev)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-200 cursor-pointer ${
            isOpen
              ? 'bg-slate-900 rotate-45 scale-95 shadow-slate-900/30'
              : 'bg-emerald-600 hover:bg-emerald-500 scale-100 hover:scale-105 shadow-emerald-600/30'
          }`}
          aria-label="Quick Add Farming Activity"
          title="Quick Add Activity (<= 3 Taps)"
        >
          <Plus className="w-7 h-7" />
        </button>

        {/* Quick Menu Backdrop & Actions */}
        {isOpen && (
          <div className="absolute bottom-16 right-0 mb-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2.5 space-y-1.5 animate-in fade-in slide-in-from-bottom-3 duration-150">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 pt-1 block">
              Quick Add Activity (3 Taps)
            </span>

            <button
              onClick={() => { setActiveModal('IRRIGATION'); setIsOpen(false); }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-sky-50 text-slate-700 hover:text-sky-900 transition-colors text-left group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-slate-900">Log Irrigation</strong>
                <span className="block text-[11px] text-slate-500">Record water applied</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveModal('FERTILIZER'); setIsOpen(false); }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 transition-colors text-left group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-slate-900">Log Fertilizer</strong>
                <span className="block text-[11px] text-slate-500">Document NPK dose</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveModal('HEALTH'); setIsOpen(false); }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-rose-50 text-slate-700 hover:text-rose-900 transition-colors text-left group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <strong className="block text-xs font-bold text-slate-900">Report Foliar Issue</strong>
                <span className="block text-[11px] text-slate-500">Pest / yellowing alert</span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* 1. Quick Irrigation Modal */}
      {activeModal === 'IRRIGATION' && (
        <Modal isOpen={true} onClose={() => setActiveModal(null)} title="💧 Quick Log Irrigation">
          <form onSubmit={handleIrrigationSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Land Plot</label>
              <select
                value={irrigForm.plotId}
                onChange={(e) => setIrrigForm({ ...irrigForm, plotId: e.target.value })}
                required
                className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white"
              >
                {plots.length === 0 ? (
                  <option value="">No plots found - add a farm plot first</option>
                ) : (
                  plots.map(p => (
                    <option key={p._id} value={p._id}>{p.plotName} ({p.area} {p.areaUnit})</option>
                  ))
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Water Quantity (Liters)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={irrigForm.waterVolumeLiters}
                  onChange={(e) => setIrrigForm({ ...irrigForm, waterVolumeLiters: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Method</label>
                <select
                  value={irrigForm.method}
                  onChange={(e) => setIrrigForm({ ...irrigForm, method: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white"
                >
                  <option value="DRIP">Drip Irrigation (90%)</option>
                  <option value="SPRINKLER">Sprinkler (75%)</option>
                  <option value="FLOOD">Flood / Furrow (50%)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button type="submit" loading={submitting}>Save Log (Tap 3)</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* 2. Quick Fertilizer Modal */}
      {activeModal === 'FERTILIZER' && (
        <Modal isOpen={true} onClose={() => setActiveModal(null)} title="🌿 Quick Log Fertilizer">
          <form onSubmit={handleFertilizerSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Land Plot</label>
              <select
                value={fertForm.plotId}
                onChange={(e) => setFertForm({ ...fertForm, plotId: e.target.value })}
                required
                className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white"
              >
                {plots.length === 0 ? (
                  <option value="">No plots found - add a farm plot first</option>
                ) : (
                  plots.map(p => (
                    <option key={p._id} value={p._id}>{p.plotName}</option>
                  ))
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fertilizer Type</label>
                <select
                  value={fertForm.fertilizerName}
                  onChange={(e) => {
                    const name = e.target.value;
                    let ratio = { nPercent: 0, pPercent: 0, kPercent: 0 };
                    if (name === 'Neem Coated Urea') ratio = { nPercent: 46, pPercent: 0, kPercent: 0 };
                    if (name === 'Di-Ammonium Phosphate (DAP)') ratio = { nPercent: 18, pPercent: 46, kPercent: 0 };
                    if (name === 'Muriate of Potash (MOP)') ratio = { nPercent: 0, pPercent: 0, kPercent: 60 };
                    setFertForm({ ...fertForm, fertilizerName: name, npkRatio: ratio });
                  }}
                  className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white"
                >
                  <option value="Neem Coated Urea">Urea (46-0-0)</option>
                  <option value="Di-Ammonium Phosphate (DAP)">DAP (18-46-0)</option>
                  <option value="Muriate of Potash (MOP)">MOP (0-0-60)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (kg)</label>
                <input
                  type="number"
                  required
                  min="0.5"
                  value={fertForm.quantityApplied}
                  onChange={(e) => setFertForm({ ...fertForm, quantityApplied: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-xl p-2.5"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button type="submit" loading={submitting}>Document Application (Tap 3)</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* 3. Quick Crop Health Modal */}
      {activeModal === 'HEALTH' && (
        <Modal isOpen={true} onClose={() => setActiveModal(null)} title="⚠️ Report Crop Health Issue">
          <form onSubmit={handleHealthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Active Crop Cycle</label>
              <select
                value={healthForm.cropCycleId}
                onChange={(e) => setHealthForm({ ...healthForm, cropCycleId: e.target.value })}
                required
                className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white"
              >
                {cycles.length === 0 ? (
                  <option value="">No active crop cycles - sow a crop first</option>
                ) : (
                  cycles.map(c => (
                    <option key={c._id} value={c._id}>{c.cropName} ({c.variety || 'Standard'}) - {c.currentGrowthStage}</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Observed Symptom</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'CHLOROSIS_YELLOWING', label: 'Yellowing Leaves' },
                  { id: 'WILTING', label: 'Wilting / Drooping' },
                  { id: 'LEAF_SPOTS', label: 'Leaf Spots / Blight' },
                  { id: 'PEST_DAMAGE', label: 'Insect / Pest Damage' }
                ].map(s => {
                  const isSelected = healthForm.symptoms.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setHealthForm(prev => ({
                          ...prev,
                          symptoms: isSelected ? prev.symptoms.filter(x => x !== s.id) : [...prev.symptoms, s.id]
                        }));
                      }}
                      className={`p-2.5 rounded-xl border text-left font-semibold transition-all ${
                        isSelected
                          ? 'bg-rose-50 border-rose-300 text-rose-900 ring-1 ring-rose-400'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button type="submit" loading={submitting}>Report Issue (Tap 3)</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}