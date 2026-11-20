import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import HelpTooltip from '../../components/common/HelpTooltip';
import {
  Layers,
  Droplets,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  Sliders,
  Calendar,
  Save,
  Trash2,
  ExternalLink,
  ChevronRight,
  Info,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Gauge
} from 'lucide-react';

export default function DigitalTwinPage() {
  const [searchParams] = useSearchParams();
  const initialPlotId = searchParams.get('plotId') || '';

  // Data states
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [plots, setPlots] = useState([]);
  const [selectedPlotId, setSelectedPlotId] = useState(initialPlotId);
  const [selectedPlot, setSelectedPlot] = useState(null);

  // Metadata
  const [cropsMeta, setCropsMeta] = useState([]);
  const [irrigationMethods, setIrrigationMethods] = useState([]);

  // Simulation form inputs
  const [baseCrop, setBaseCrop] = useState('Wheat');
  const [simulatedCrop, setSimulatedCrop] = useState('Mustard');
  const [baseIrrigation, setBaseIrrigation] = useState('FLOOD');
  const [simulatedIrrigation, setSimulatedIrrigation] = useState('DRIP');
  const [sowingOffset, setSowingOffset] = useState(0);
  const [area, setArea] = useState(2.5);

  // Simulation results
  const [simulationResult, setSimulationResult] = useState(null);
  const [savedSimulations, setSavedSimulations] = useState([]);
  const [scenarioName, setScenarioName] = useState('');

  // UI state
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);
  const [showSavedTable, setShowSavedTable] = useState(false);

  // 1. Initial Load: Fetch Farms & Simulation Meta
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [farmsRes, metaRes] = await Promise.all([
          api.get('/farms'),
          api.get('/simulations/meta')
        ]);

        const farmList = farmsRes.data.data || [];
        setFarms(farmList);

        if (metaRes.data?.data) {
          setCropsMeta(metaRes.data.data.crops || []);
          setIrrigationMethods(metaRes.data.data.irrigationMethods || []);
        }

        if (farmList.length > 0) {
          const defaultFarm = farmList[0];
          setSelectedFarmId(defaultFarm._id);
          fetchPlotsForFarm(defaultFarm._id, initialPlotId);
        }
      } catch (err) {
        setAlert({
          type: 'danger',
          message: 'Unable to load farm digital twin profile. ' + (err.response?.data?.message || err.message)
        });
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // 2. Fetch plots when farm changes
  const fetchPlotsForFarm = async (farmId, preferredPlotId = '') => {
    try {
      const res = await api.get(`/plots/farm/${farmId}`);
      const plotList = res.data.data || [];
      setPlots(plotList);

      if (plotList.length > 0) {
        const found = preferredPlotId ? plotList.find(p => p._id === preferredPlotId) : null;
        const target = found || plotList[0];
        setSelectedPlotId(target._id);
        setSelectedPlot(target);
        setArea(target.area || 2.5);
        if (target.currentCrop?.cropName) {
          setBaseCrop(target.currentCrop.cropName);
        }
        fetchSavedSimulations(target._id);
      } else {
        setSelectedPlotId('');
        setSelectedPlot(null);
        setSavedSimulations([]);
      }
    } catch (err) {
      console.error('Error fetching plots:', err);
    }
  };

  const handleFarmChange = (e) => {
    const farmId = e.target.value;
    setSelectedFarmId(farmId);
    fetchPlotsForFarm(farmId);
  };

  const handlePlotChange = (e) => {
    const plotId = e.target.value;
    setSelectedPlotId(plotId);
    const p = plots.find(item => item._id === plotId);
    setSelectedPlot(p);
    if (p) {
      setArea(p.area || 2.5);
      if (p.currentCrop?.cropName) {
        setBaseCrop(p.currentCrop.cropName);
      }
      fetchSavedSimulations(plotId);
    }
  };

  // 3. Fetch Saved Simulations for Plot
  const fetchSavedSimulations = async (plotId) => {
    try {
      const res = await api.get(`/simulations/plot/${plotId}`);
      setSavedSimulations(res.data.data || []);
    } catch (err) {
      console.error('Error fetching saved simulations:', err);
    }
  };

  // 4. Run Simulation
  const handleRunSimulation = async (e) => {
    if (e) e.preventDefault();
    try {
      setSimulating(true);
      setAlert(null);

      const payload = {
        plotId: selectedPlotId,
        farmId: selectedFarmId,
        baseCrop,
        simulatedCrop,
        baseIrrigationMethod: baseIrrigation,
        simulatedIrrigationMethod: simulatedIrrigation,
        sowingDateOffsetDays: Number(sowingOffset),
        area: Number(area),
        areaUnit: selectedPlot?.areaUnit || 'ACRES'
      };

      const res = await api.post('/simulations/run', payload);
      setSimulationResult(res.data.data);
      setScenarioName(`${simulatedCrop} with ${simulatedIrrigation} on ${selectedPlot?.plotName || 'Plot'}`);
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Simulation failed: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setSimulating(false);
    }
  };

  // Auto-run simulation when plot or initial choices load
  useEffect(() => {
    if (selectedPlotId && cropsMeta.length > 0) {
      handleRunSimulation();
    }
  }, [selectedPlotId, cropsMeta]);

  // 5. Save Simulation to Digital Twin
  const handleSaveSimulation = async () => {
    if (!selectedPlotId) return;
    try {
      setSaving(true);
      const payload = {
        plotId: selectedPlotId,
        scenarioName: scenarioName || `${simulatedCrop} Scenario`,
        baseCrop,
        simulatedCrop,
        baseIrrigationMethod: baseIrrigation,
        simulatedIrrigationMethod: simulatedIrrigation,
        sowingDateOffsetDays: Number(sowingOffset),
        area: Number(area),
        areaUnit: selectedPlot?.areaUnit || 'ACRES'
      };

      await api.post('/simulations', payload);
      setAlert({
        type: 'success',
        message: 'Scenario successfully saved to your Farm Digital Twin record!'
      });
      fetchSavedSimulations(selectedPlotId);
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to save scenario: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setSaving(false);
    }
  };

  // 6. Delete Saved Simulation
  const handleDeleteSaved = async (id) => {
    if (!window.confirm('Are you sure you want to delete this saved simulation scenario?')) return;
    try {
      await api.delete(`/simulations/${id}`);
      setSavedSimulations(prev => prev.filter(s => s._id !== id));
      setAlert({ type: 'info', message: 'Scenario removed from digital twin.' });
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to delete simulation: ' + err.message });
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Initializing Farm Digital Twin Engine..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Provenance */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Layers className="w-7 h-7 text-emerald-600" />
              Farm Digital Twin & What-If Simulator
            </h1>
            <Badge variant="purple" className="shadow-xs">
              🔮 Simulation Estimate
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Simulate cultivation decisions, water savings, and profit projections before planting a single seed.
          </p>
        </div>

        {/* Farm & Plot Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Farm:</span>
            <select
              value={selectedFarmId}
              onChange={handleFarmChange}
              className="text-xs font-semibold text-slate-800 bg-transparent border-0 focus:ring-0 cursor-pointer"
            >
              {farms.map(f => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.location?.district || 'India'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Plot:</span>
            <select
              value={selectedPlotId}
              onChange={handlePlotChange}
              disabled={plots.length === 0}
              className="text-xs font-semibold text-slate-800 bg-transparent border-0 focus:ring-0 cursor-pointer"
            >
              {plots.length === 0 ? (
                <option value="">No plots available</option>
              ) : (
                plots.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.plotName} ({p.plotIdentifier} • {p.area} {p.areaUnit || 'Acres'})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Plot Digital Twin Status Bar */}
      {selectedPlot && (
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-black text-xl border border-white/20">
              {selectedPlot.plotIdentifier?.slice(0, 4) || 'PLT'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">{selectedPlot.plotName}</h3>
                <span className="text-xs bg-emerald-500/20 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  Active Twin
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Area: <strong className="text-white">{selectedPlot.area} {selectedPlot.areaUnit || 'Acres'}</strong> • Soil Type: <strong className="text-white">{selectedPlot.soilType || 'Alluvial Loam'}</strong> • Slope: <strong className="text-white">{selectedPlot.slope || 'FLAT'}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/15">
              <span className="text-emerald-300 block text-[10px] uppercase font-bold">Current Base Crop</span>
              <span className="font-bold text-white text-sm">{baseCrop}</span>
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/15">
              <span className="text-emerald-300 block text-[10px] uppercase font-bold">Saved Scenarios</span>
              <span className="font-bold text-white text-sm">{savedSimulations.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Simulation Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: What-If Controls (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title="What-If Controls"
            subtitle="Adjust parameters to simulate alternative outcomes"
            className="shadow-sm border-slate-200"
          >
            <form onSubmit={handleRunSimulation} className="space-y-4">
              {/* Crop Comparison */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Baseline Crop (Current)
                </label>
                <select
                  value={baseCrop}
                  onChange={(e) => setBaseCrop(e.target.value)}
                  className="w-full text-sm font-semibold rounded-xl border-slate-300 bg-slate-50 focus:border-emerald-500 focus:ring-emerald-500"
                >
                  {cropsMeta.map(c => (
                    <option key={c.key} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase">
                    Simulated Crop (Alternative)
                  </label>
                  <span className="text-[11px] font-bold text-emerald-600">Simulate Crop</span>
                </div>
                <select
                  value={simulatedCrop}
                  onChange={(e) => setSimulatedCrop(e.target.value)}
                  className="w-full text-sm font-semibold rounded-xl border-emerald-400 bg-emerald-50/50 text-emerald-950 focus:border-emerald-600 focus:ring-emerald-600"
                >
                  {cropsMeta.map(c => (
                    <option key={c.key} value={c.name}>
                      {c.name} (Req: {c.waterRequirementMm}mm water)
                    </option>
                  ))}
                </select>
              </div>

              {/* Irrigation Methods */}
              <div className="border-t border-slate-200 pt-3">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Baseline Irrigation Method
                </label>
                <select
                  value={baseIrrigation}
                  onChange={(e) => setBaseIrrigation(e.target.value)}
                  className="w-full text-sm font-medium rounded-xl border-slate-300 bg-slate-50 focus:border-emerald-500 focus:ring-emerald-500"
                >
                  <option value="FLOOD">Surface Flood (45% efficient)</option>
                  <option value="FURROW">Furrow (55% efficient)</option>
                  <option value="BASIN">Basin (58% efficient)</option>
                  <option value="SPRINKLER">Sprinkler (78% efficient)</option>
                  <option value="DRIP">Drip Micro-irrigation (92% efficient)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Simulated Irrigation Method
                </label>
                <select
                  value={simulatedIrrigation}
                  onChange={(e) => setSimulatedIrrigation(e.target.value)}
                  className="w-full text-sm font-medium rounded-xl border-emerald-400 bg-emerald-50/50 text-emerald-950 focus:border-emerald-600 focus:ring-emerald-600"
                >
                  <option value="DRIP">Drip Micro-irrigation (92% efficient - Recommended)</option>
                  <option value="SPRINKLER">Sprinkler Spray (78% efficient)</option>
                  <option value="FLOOD">Surface Flood (45% efficient)</option>
                  <option value="BASIN">Basin (58% efficient)</option>
                </select>
              </div>

              {/* Sowing Offset Slider */}
              <div className="border-t border-slate-200 pt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-700 uppercase">Sowing Date Window:</span>
                  <span className={`font-black ${sowingOffset > 10 ? 'text-amber-600' : 'text-emerald-700'}`}>
                    {sowingOffset === 0 ? 'Optimal Sowing' : sowingOffset > 0 ? `+${sowingOffset} Days (Late)` : `${sowingOffset} Days (Early)`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-20"
                  max="35"
                  step="5"
                  value={sowingOffset}
                  onChange={(e) => setSowingOffset(e.target.value)}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
                  <span>-20d (Early)</span>
                  <span>Optimal (0d)</span>
                  <span>+35d (Terminal Heat)</span>
                </div>
                {sowingOffset > 10 && (
                  <p className="text-[11px] text-amber-700 font-semibold bg-amber-50 p-2 rounded-lg mt-2 flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    Late sowing penalty: -1.2% yield loss per day past optimal window due to grain filling heat stress.
                  </p>
                )}
              </div>

              {/* Area Input */}
              <div className="border-t border-slate-200 pt-3">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Cultivation Area ({selectedPlot?.areaUnit || 'Acres'})
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full text-sm font-semibold rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              {/* Run Button */}
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center py-2.5 font-bold shadow-sm"
                loading={simulating}
              >
                <Sliders className="w-4 h-4 mr-2" />
                Recalculate Scenario
              </Button>
            </form>
          </Card>

          {/* Quick Scenario Preset Pills */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Quick What-If Scenarios
            </span>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setBaseCrop('Wheat');
                  setSimulatedCrop('Mustard');
                  setBaseIrrigation('FLOOD');
                  setSimulatedIrrigation('DRIP');
                  setSowingOffset(0);
                }}
                className="text-left text-xs p-2 rounded-xl border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 transition-colors flex items-center justify-between"
              >
                <div>
                  <strong className="text-slate-800">Mustard + Drip vs Flood Wheat</strong>
                  <span className="text-slate-500 block text-[10px]">Save ~65% water, higher net margin</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setBaseCrop('Rice (Paddy)');
                  setSimulatedCrop('Cotton');
                  setBaseIrrigation('FLOOD');
                  setSimulatedIrrigation('DRIP');
                  setSowingOffset(0);
                }}
                className="text-left text-xs p-2 rounded-xl border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 transition-colors flex items-center justify-between"
              >
                <div>
                  <strong className="text-slate-800">Drip Cotton vs Flood Paddy</strong>
                  <span className="text-slate-500 block text-[10px]">Cuts 1.2M Liters/acre water depletion</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setBaseCrop('Wheat');
                  setSimulatedCrop('Chickpea (Gram)');
                  setBaseIrrigation('FLOOD');
                  setSimulatedIrrigation('SPRINKLER');
                  setSowingOffset(0);
                }}
                className="text-left text-xs p-2 rounded-xl border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 transition-colors flex items-center justify-between"
              >
                <div>
                  <strong className="text-slate-800">Sprinkler Chickpea vs Wheat</strong>
                  <span className="text-slate-500 block text-[10px]">Natural N-fixation, lower fertilizer cost</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Simulation Projections & Visual Output (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {simulationResult ? (
            <>
              {/* Top Banner KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Water Saved */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
                    <Droplets className="w-6 h-6 text-cyan-600" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Water Saved
                  </span>
                  <div className="text-xl font-black text-cyan-900 mt-1">
                    {(simulationResult.water.projectedWaterSavingsLiters / 100000).toFixed(1)} Lakh L
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Badge variant={simulationResult.water.waterSavingsPercentage >= 40 ? 'success' : 'info'} size="sm">
                      {simulationResult.water.waterSavingsPercentage}% Reduction
                    </Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Electricity savings: <strong>₹{simulationResult.water.projectedElectricityPumpingCostSavingsInr.toLocaleString('en-IN')}</strong>
                  </p>
                </div>

                {/* 2. Projected Yield */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-amber-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-amber-600" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Estimated Yield
                  </span>
                  <div className="text-xl font-black text-amber-900 mt-1">
                    {simulationResult.economics.projectedYieldQuintals} Quintals
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs font-semibold text-slate-700">
                    <span>Mandi:</span>
                    <strong className="text-emerald-700">₹{simulationResult.economics.projectedMandiPricePerQuintalInr}/q</strong>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Based on APMC modal rate</p>
                </div>

                {/* 3. Net Profit Delta */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-emerald-600" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Net Profit Delta
                  </span>
                  <div className={`text-xl font-black mt-1 ${
                    simulationResult.economics.netProfitDeltaInr >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}>
                    {simulationResult.economics.netProfitDeltaInr >= 0 ? '+' : ''}
                    ₹{simulationResult.economics.netProfitDeltaInr.toLocaleString('en-IN')}
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Badge variant={simulationResult.economics.netProfitPercentageDelta >= 0 ? 'success' : 'danger'} size="sm">
                      {simulationResult.economics.netProfitPercentageDelta >= 0 ? '+' : ''}
                      {simulationResult.economics.netProfitPercentageDelta}% Net Gain
                    </Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Net In-hand: <strong>₹{simulationResult.economics.projectedNetProfitInr.toLocaleString('en-IN')}</strong>
                  </p>
                </div>

                {/* 4. Climate Resilience */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-indigo-600" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Climate Resilience
                  </span>
                  <div className="text-lg font-black text-slate-800 mt-1 flex items-center gap-1.5">
                    <Badge
                      variant={
                        simulationResult.climateResilience.resilienceRating === 'EXCELLENT' ? 'success' :
                        simulationResult.climateResilience.resilienceRating === 'MODERATE' ? 'warning' : 'danger'
                      }
                      size="sm"
                    >
                      {simulationResult.climateResilience.resilienceRating}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-2 space-y-0.5">
                    <div>Water Stress: <strong>{simulationResult.climateResilience.waterStressRiskScore}/100</strong></div>
                    <div>Heat Stress: <strong>{simulationResult.climateResilience.heatStressRiskScore}/100</strong></div>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Detailed Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Baseline Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Current Baseline Scenario
                    </span>
                    <span className="text-xs font-bold text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                      {simulationResult.baseCrop} ({baseIrrigation})
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-600">Gross Water Consumption:</span>
                      <strong className="text-slate-900">{simulationResult.water.baseWaterRequirementMm} mm ({Math.round(simulationResult.water.baseWaterVolumeLiters / 1000).toLocaleString('en-IN')}k L)</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-600">Irrigation Efficiency:</span>
                      <strong className="text-slate-900">{baseIrrigation === 'FLOOD' ? '45% (High Loss)' : '78%'}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-600">Baseline Net Profit:</span>
                      <strong className="text-slate-900">₹{simulationResult.economics.baselineNetProfitInr.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-600">Soil Organic Carbon Impact:</span>
                      <strong className="text-slate-700">Neutral / Reference</strong>
                    </div>
                  </div>
                </div>

                {/* Simulated Alternative Card */}
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                    <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                      Simulated Scenario
                    </span>
                    <span className="text-xs font-bold text-emerald-950 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300">
                      {simulationResult.simulatedCrop} ({simulatedIrrigation})
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-emerald-100">
                      <span className="text-emerald-900">Projected Water Consumption:</span>
                      <strong className="text-emerald-950">{simulationResult.water.simulatedWaterRequirementMm} mm ({Math.round(simulationResult.water.simulatedWaterVolumeLiters / 1000).toLocaleString('en-IN')}k L)</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-emerald-100">
                      <span className="text-emerald-900">Irrigation Efficiency:</span>
                      <strong className="text-emerald-950">{simulatedIrrigation === 'DRIP' ? '92% (Precision Root Zone)' : '78%'}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-emerald-100">
                      <span className="text-emerald-900">Projected Net Profit:</span>
                      <strong className="text-emerald-950 text-sm">₹{simulationResult.economics.projectedNetProfitInr.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-emerald-900">Soil Organic Carbon Impact:</span>
                      <Badge variant="success" size="sm">
                        {simulationResult.soilAndNutrient.organicCarbonImpact}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Scenario Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="w-full sm:w-auto flex-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                    Name this Scenario to Save to Digital Twin:
                  </label>
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="e.g., Mustard with Drip (2026 Simulation)"
                    className="w-full text-xs font-medium rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 py-1.5"
                  />
                </div>
                <Button
                  onClick={handleSaveSimulation}
                  variant="primary"
                  className="w-full sm:w-auto font-bold shrink-0"
                  loading={saving}
                >
                  <Save className="w-4 h-4 mr-1.5" />
                  Save Scenario to Twin
                </Button>
              </div>

              {/* Scientific Citations & Assumptions Drawer */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
                  <Info className="w-4 h-4 text-emerald-600" />
                  Scientific Assumptions & ICAR Citations
                </div>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-5">
                  {simulationResult.assumptionsCited?.map((assump, idx) => (
                    <li key={idx}>{assump}</li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                  {simulationResult.scientificCitations?.map((cite, idx) => (
                    <span key={idx} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                      📚 {cite}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500 space-y-2">
              <Sliders className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="font-bold text-slate-700">No Simulation Active</h4>
              <p className="text-xs">Adjust parameters on the left and click "Recalculate Scenario".</p>
            </div>
          )}

          {/* Saved Scenarios on this Plot */}
          <Card
            title={`Saved Digital Twin Scenarios (${savedSimulations.length})`}
            subtitle="Previous cultivation simulations preserved for this plot"
            action={
              <button
                onClick={() => setShowSavedTable(prev => !prev)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
              >
                {showSavedTable ? 'Hide Records' : 'Show All'}
              </button>
            }
          >
            {savedSimulations.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">
                No saved scenarios yet. Run a simulation above and click "Save Scenario to Twin".
              </p>
            ) : (
              <div className="space-y-2">
                {savedSimulations.slice(0, showSavedTable ? undefined : 3).map((item) => (
                  <div
                    key={item._id}
                    className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 bg-white hover:bg-emerald-50/20 transition-all flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-900 font-bold">{item.scenarioName}</strong>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                          {new Date(item.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className="text-slate-600 text-[11px] mt-0.5 flex items-center gap-3">
                        <span>Water: <strong className="text-cyan-800">{item.water?.waterSavingsPercentage || 0}% saved</strong></span>
                        <span>Yield: <strong className="text-amber-800">{item.economics?.projectedYieldQuintals || 0} q</strong></span>
                        <span>Profit Delta: <strong className="text-emerald-700">₹{(item.economics?.netProfitDeltaInr || 0).toLocaleString('en-IN')}</strong></span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(item._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete saved scenario"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
