import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import {
  Sparkles,
  Wheat,
  Layers,
  FlaskConical,
  Droplets,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Sliders,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Info
} from 'lucide-react';

export default function CropSuitabilityPage() {
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [plots, setPlots] = useState([]);
  const [selectedPlotId, setSelectedPlotId] = useState('');
  const [selectedPlot, setSelectedPlot] = useState(null);

  // Filters
  const [season, setSeason] = useState('RABI');
  const [irrigationMethod, setIrrigationMethod] = useState('FLOOD');
  const [waterAvailability, setWaterAvailability] = useState('ADEQUATE');

  // Evaluation results
  const [suitabilityData, setSuitabilityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchInitialFarms();
  }, []);

  const fetchInitialFarms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/farms');
      const farmList = res.data.data || [];
      setFarms(farmList);

      if (farmList.length > 0) {
        const firstFarm = farmList[0];
        setSelectedFarmId(firstFarm._id);
        fetchPlotsForFarm(firstFarm._id);
      }
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to load farms: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPlotsForFarm = async (farmId) => {
    try {
      const res = await api.get(`/plots/farm/${farmId}`);
      const plotList = res.data.data || [];
      setPlots(plotList);
      if (plotList.length > 0) {
        const firstPlot = plotList[0];
        setSelectedPlotId(firstPlot._id);
        setSelectedPlot(firstPlot);
        runSuitabilityEvaluation(firstPlot._id, season, irrigationMethod, waterAvailability);
      } else {
        setSelectedPlotId('');
        setSelectedPlot(null);
        setSuitabilityData(null);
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
    if (plotId) {
      runSuitabilityEvaluation(plotId, season, irrigationMethod, waterAvailability);
    }
  };

  const runSuitabilityEvaluation = async (plotId, curSeason, curIrrig, curWater) => {
    try {
      setEvaluating(true);
      const params = {
        plotId: plotId || selectedPlotId,
        season: curSeason || season,
        irrigationMethod: curIrrig || irrigationMethod,
        waterAvailability: curWater || waterAvailability
      };

      const res = await api.get('/crops/suitability', { params });
      setSuitabilityData(res.data.data);
    } catch (err) {
      console.error('Error evaluating suitability:', err);
    } finally {
      setEvaluating(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    if (selectedPlotId) {
      runSuitabilityEvaluation(selectedPlotId, season, irrigationMethod, waterAvailability);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Calibrating ICAR Smart Crop Matrix..." />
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
              <Sparkles className="w-7 h-7 text-emerald-600" />
              Smart Crop Decision Engine
            </h1>
            <Badge variant="success" className="shadow-xs">
              🧪 ICAR Scientific Matrix
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Multi-factor crop recommendation based on laboratory soil tests, pH, salinity tolerance, and season economics.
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
              {plots.map(p => (
                <option key={p._id} value={p._id}>
                  {p.plotName} ({p.plotIdentifier} • {p.area} Acres)
                </option>
              ))}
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

      {/* Missing Data / Safety Warning Banner */}
      {suitabilityData?.hasMissingDataWarnings && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <strong className="text-amber-900 font-bold block">
              Incomplete Data Safety Warning
            </strong>
            <p className="text-amber-800">
              {suitabilityData.missingDataWarnings.join(' • ')} Confidence scores are conservatively capped at 75% until verified laboratory tests are logged.
            </p>
          </div>
        </div>
      )}

      {/* Evaluated Soil Profile Banner */}
      {suitabilityData && (
        <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <FlaskConical className="w-6 h-6 text-emerald-400" />
            <div>
              <span className="text-emerald-300 text-[10px] uppercase font-bold block">Active Soil Profile Evaluated</span>
              <strong className="text-white text-sm">
                pH: {suitabilityData.evaluatedSoilProfile.ph} • EC (Salinity): {suitabilityData.evaluatedSoilProfile.ec} dS/m • OC: {suitabilityData.evaluatedSoilProfile.oc}% • Soil: {suitabilityData.evaluatedSoilProfile.soilType}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/15">
              Crops Evaluated: <strong className="text-white">{suitabilityData.totalCropsEvaluated}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <form onSubmit={handleFilterSubmit} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-500 uppercase">Season:</span>
          <select
            value={season}
            onChange={(e) => {
              setSeason(e.target.value);
              runSuitabilityEvaluation(selectedPlotId, e.target.value, irrigationMethod, waterAvailability);
            }}
            className="text-xs font-semibold rounded-lg border-slate-300 py-1"
          >
            <option value="RABI">Rabi (Winter - Oct to Mar)</option>
            <option value="KHARIF">Kharif (Monsoon - Jun to Oct)</option>
            <option value="ZAID">Zaid (Summer - Mar to Jun)</option>
            <option value="ALL">All Seasons</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-500 uppercase">Irrigation Setup:</span>
          <select
            value={irrigationMethod}
            onChange={(e) => {
              setIrrigationMethod(e.target.value);
              runSuitabilityEvaluation(selectedPlotId, season, e.target.value, waterAvailability);
            }}
            className="text-xs font-semibold rounded-lg border-slate-300 py-1"
          >
            <option value="FLOOD">Surface Flood</option>
            <option value="DRIP">Drip Micro-irrigation</option>
            <option value="SPRINKLER">Sprinkler</option>
            <option value="RAINFED">Rainfed / Low Water</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-500 uppercase">Water Source:</span>
          <select
            value={waterAvailability}
            onChange={(e) => {
              setWaterAvailability(e.target.value);
              runSuitabilityEvaluation(selectedPlotId, season, irrigationMethod, e.target.value);
            }}
            className="text-xs font-semibold rounded-lg border-slate-300 py-1"
          >
            <option value="ADEQUATE">Adequate Groundwater / Canal</option>
            <option value="SCARCE">Scarce / Drought Prone</option>
            <option value="ABUNDANT">Abundant Surface Water</option>
          </select>
        </div>

        {evaluating && (
          <span className="text-emerald-600 font-bold flex items-center gap-1 ml-auto">
            <LoadingSpinner size="sm" /> Evaluating...
          </span>
        )}
      </form>

      {/* Ranked Crop Suitability Cards */}
      <div className="space-y-4">
        {suitabilityData?.recommendations?.map((crop, idx) => {
          const isTopTier = crop.suitabilityTier === 'HIGHLY_RECOMMENDED';
          const isModerate = crop.suitabilityTier === 'MODERATELY_SUITABLE';

          return (
            <div
              key={crop.name}
              className={`p-5 rounded-3xl border transition-all ${
                isTopTier
                  ? 'bg-gradient-to-br from-emerald-50/60 to-white border-emerald-300 shadow-sm'
                  : isModerate
                  ? 'bg-white border-slate-200'
                  : 'bg-slate-50/60 border-slate-200 opacity-80'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Crop Name & Rank */}
                <div className="flex items-start gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 ${
                    isTopTier ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700'
                  }`}>
                    #{idx + 1}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">
                        {crop.name}
                      </h3>
                      <Badge
                        variant={isTopTier ? 'success' : isModerate ? 'warning' : 'neutral'}
                        size="sm"
                        className="font-bold text-[10px]"
                      >
                        {crop.suitabilityTier.replace(/_/g, ' ')}
                      </Badge>
                      <span className="text-xs text-slate-400">({crop.category})</span>
                    </div>

                    <div className="text-slate-600 text-xs mt-1 flex flex-wrap items-center gap-3">
                      <span>Season: <strong>{crop.seasons.join(', ')}</strong></span>
                      <span>Optimal pH: <strong>{crop.optimalPhRange}</strong></span>
                      <span>Water: <strong>{crop.waterRequirementMm} mm</strong></span>
                      <span>Expected Yield: <strong>{crop.expectedYieldPerAcre.min} - {crop.expectedYieldPerAcre.max} q/acre</strong></span>
                    </div>
                  </div>
                </div>

                {/* Score & Revenue Pillar */}
                <div className="flex items-center gap-4 shrink-0 self-end md:self-center">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Suitability Match
                    </span>
                    <div className={`text-2xl font-black ${
                      crop.suitabilityScore >= 80 ? 'text-emerald-700' :
                      crop.suitabilityScore >= 60 ? 'text-amber-600' : 'text-slate-600'
                    }`}>
                      {crop.suitabilityScore}%
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold block">
                      Est. Gross: ₹{crop.estGrossRevenuePerAcre.toLocaleString('en-IN')}/acre
                    </span>
                  </div>

                  <Link
                    to={`/farmer/digital-twin?plotId=${selectedPlotId}&simulatedCrop=${encodeURIComponent(crop.name)}`}
                  >
                    <Button
                      size="sm"
                      variant={isTopTier ? 'primary' : 'outline'}
                      className="font-bold text-xs"
                    >
                      Simulate
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Agronomic Benefits & Risk Warnings */}
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Benefits */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Agronomic Advantages
                  </span>
                  <ul className="space-y-1">
                    {crop.benefits.map((b, bIdx) => (
                      <li key={bIdx} className="text-slate-700 flex items-start gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Risks */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Cultivation Considerations & Risks
                  </span>
                  {crop.riskFactors.length === 0 ? (
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> No agronomic risk flags detected for this soil.
                    </span>
                  ) : (
                    <ul className="space-y-1">
                      {crop.riskFactors.map((r, rIdx) => (
                        <li key={rIdx} className="text-amber-800 flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
