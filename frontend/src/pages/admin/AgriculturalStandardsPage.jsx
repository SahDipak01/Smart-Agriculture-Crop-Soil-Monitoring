import React, { useState, useEffect } from 'react';
import { 
  Database, FlaskConical, Droplet, Sprout, BookOpen, 
  CheckCircle, HelpCircle, Layers, ShieldCheck
} from 'lucide-react';
import apiClient from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AgriculturalStandardsPage = () => {
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('SOIL_ICAR');

  useEffect(() => {
    fetchStandards();
  }, []);

  const fetchStandards = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/standards');
      setStandards(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load standards:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-linear-to-r from-emerald-900 to-teal-800 p-6 rounded-2xl text-white shadow-sm">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
          <BookOpen className="w-4 h-4" />
          Regulatory & Agronomic Benchmarks
        </div>
        <h1 className="text-2xl font-bold">Agricultural Reference Standards & Formulae</h1>
        <p className="text-emerald-100 text-sm mt-1 max-w-3xl">
          All recommendations, health indices, and nutrient adjustments in this system are derived strictly 
          from official ICAR (Indian Council of Agricultural Research) and FAO protocols without heuristic approximations.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('SOIL_ICAR')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'SOIL_ICAR'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          ICAR Soil Health Standards
        </button>

        <button
          onClick={() => setActiveTab('FERTILIZER_FCO')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'FERTILIZER_FCO'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Layers className="w-4 h-4" />
          Fertilizer Control Order (FCO) Specs
        </button>

        <button
          onClick={() => setActiveTab('IRRIGATION_FAO')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'IRRIGATION_FAO'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Droplet className="w-4 h-4" />
          Irrigation & Water Efficiencies
        </button>
      </div>

      {/* Tab 1: ICAR Soil Standards */}
      {activeTab === 'SOIL_ICAR' && (
        <div className="space-y-6">
          <Card title="Soil Parameter Rating Thresholds (ICAR & Ministry of Agriculture)" icon={FlaskConical}>
            <p className="text-xs text-gray-500 mb-4">
              Soil Health Index (SHI, 0-100) scoring weights: pH (20%), Organic Carbon (25%), Nitrogen (20%), 
              Phosphorus (15%), Potassium (10%), and Electrical Conductivity (10%).
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 uppercase tracking-wider font-bold">
                    <th className="py-2.5 px-3">Parameter</th>
                    <th className="py-2.5 px-3">Unit</th>
                    <th className="py-2.5 px-3 text-rose-600">Low / Deficient</th>
                    <th className="py-2.5 px-3 text-emerald-600">Medium / Optimal</th>
                    <th className="py-2.5 px-3 text-amber-600">High / Excessive</th>
                    <th className="py-2.5 px-3">Agronomic Significance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Soil Reaction (pH)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">—</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 6.5 (Acidic)</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">6.5 - 7.5 (Neutral)</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 7.5 (Alkaline)</td>
                    <td className="py-3 px-3 text-gray-500">Controls nutrient bioavailability; extreme acidity fixes phosphorus</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Electrical Conductivity (EC)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">dS/m</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">&lt; 1.0 (Normal)</td>
                    <td className="py-3 px-3 text-amber-600">1.0 - 2.0 (Critical)</td>
                    <td className="py-3 px-3 text-rose-600">&gt; 2.0 (Saline/Injurious)</td>
                    <td className="py-3 px-3 text-gray-500">Soluble salt concentration; salinity induces osmotic drought stress</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Organic Carbon (OC)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">%</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 0.50</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">0.50 - 0.75</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 0.75</td>
                    <td className="py-3 px-3 text-gray-500">Soil microbial vitality, moisture retention, and cation exchange capacity</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Available Nitrogen (N)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">kg/ha</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 280</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">280 - 560</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 560</td>
                    <td className="py-3 px-3 text-gray-500">Vegetative canopy development and chlorophyll synthesis</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Available Phosphorus (P)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">kg/ha</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 10</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">10 - 25</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 25</td>
                    <td className="py-3 px-3 text-gray-500">Root proliferation, energy transfer (ATP), and tillering</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Available Potassium (K)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">kg/ha</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 108</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">108 - 280</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 280</td>
                    <td className="py-3 px-3 text-gray-500">Stomatal regulation, drought tolerance, grain filling, disease resistance</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Available Zinc (Zn)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">mg/kg (ppm)</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 0.60</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">0.60 - 1.20</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 1.20</td>
                    <td className="py-3 px-3 text-gray-500">Auxin enzyme synthesis; prevents Khaira disease in paddy</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-800">Available Boron (B)</td>
                    <td className="py-3 px-3 font-mono text-gray-600">mg/kg (ppm)</td>
                    <td className="py-3 px-3 text-rose-600">&lt; 0.50</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">0.50 - 1.00</td>
                    <td className="py-3 px-3 text-amber-600">&gt; 1.00</td>
                    <td className="py-3 px-3 text-gray-500">Pollen fertility, fruit set, and sugar translocation</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Soil Target Yield Equations (STCR Protocol)" icon={BookOpen}>
            <div className="text-xs text-gray-600 space-y-2 leading-relaxed">
              <p>
                The <strong>Soil Test Crop Response (STCR)</strong> approach provides precision fertilizer doses 
                tailored to specific crop targets based on balanced nutrient stoichiometry:
              </p>
              <div className="bg-gray-50 p-3 rounded-lg font-mono text-xs text-gray-800 space-y-1 border border-gray-200">
                <div>Fertilizer Dose N (kg/ha) = (Target Yield × FN) − (Soil Test N × CSN)</div>
                <div>Fertilizer Dose P₂O₅ (kg/ha) = (Target Yield × FP) − (Soil Test P × CSP)</div>
                <div>Fertilizer Dose K₂O (kg/ha) = (Target Yield × FK) − (Soil Test K × CSK)</div>
              </div>
              <p className="text-[11px] text-gray-500">
                *Where FN, FP, FK are nutrient requirement factors per quintal of economic produce; CSN, CSP, CSK are percentage soil nutrient contribution efficiencies.
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: FCO Standards */}
      {activeTab === 'FERTILIZER_FCO' && (
        <Card title="Fertilizer (Inorganic, Organic or Mixed) (Control) Order, 1985 (FCO)" icon={Layers}>
          <p className="text-xs text-gray-500 mb-4">
            Official elemental nutrient conversions for commercial fertilizers approved by the Ministry of Agriculture.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 uppercase tracking-wider font-bold">
                  <th className="py-2.5 px-3">Commercial Fertilizer</th>
                  <th className="py-2.5 px-3">N (%)</th>
                  <th className="py-2.5 px-3">P₂O₅ (%)</th>
                  <th className="py-2.5 px-3">K₂O (%)</th>
                  <th className="py-2.5 px-3">Secondary / Micro</th>
                  <th className="py-2.5 px-3">Standard Packaging</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Prilled / Neem Coated Urea</td>
                  <td className="py-3 px-3 font-mono font-semibold text-emerald-700">46.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 text-gray-500">Neem oil coating (slow release)</td>
                  <td className="py-3 px-3 text-gray-600">45 kg / 50 kg bag</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Di-Ammonium Phosphate (DAP)</td>
                  <td className="py-3 px-3 font-mono text-gray-700">18.0%</td>
                  <td className="py-3 px-3 font-mono font-semibold text-emerald-700">46.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 text-gray-500">—</td>
                  <td className="py-3 px-3 text-gray-600">50 kg bag</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Muriate of Potash (MOP)</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 font-mono font-semibold text-emerald-700">60.0%</td>
                  <td className="py-3 px-3 text-gray-500">Chlorine (Cl) 48%</td>
                  <td className="py-3 px-3 text-gray-600">50 kg bag</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Single Super Phosphate (SSP)</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-700">16.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 text-emerald-700 font-semibold">Sulphur 11%, Calcium 19%</td>
                  <td className="py-3 px-3 text-gray-600">50 kg bag</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Complex NPK 10:26:26</td>
                  <td className="py-3 px-3 font-mono text-gray-700">10.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-700">26.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-700">26.0%</td>
                  <td className="py-3 px-3 text-gray-500">—</td>
                  <td className="py-3 px-3 text-gray-600">50 kg bag</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Complex NPK 12:32:16</td>
                  <td className="py-3 px-3 font-mono text-gray-700">12.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-700">32.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-700">16.0%</td>
                  <td className="py-3 px-3 text-gray-500">—</td>
                  <td className="py-3 px-3 text-gray-600">50 kg bag</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-bold text-gray-800">Zinc Sulphate Heptahydrate</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 font-mono text-gray-400">0.0%</td>
                  <td className="py-3 px-3 text-emerald-700 font-semibold">Zinc 21%, Sulphur 10%</td>
                  <td className="py-3 px-3 text-gray-600">10 kg / 25 kg bag</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Irrigation & Water Efficiencies */}
      {activeTab === 'IRRIGATION_FAO' && (
        <div className="space-y-6">
          <Card title="Irrigation Method Application Efficiencies (FAO Irrigation & Drainage 24/56)" icon={Droplet}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-emerald-950 text-sm">Drip / Micro-Irrigation</h4>
                  <Badge variant="success">90% Efficiency</Badge>
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  Precision root zone wetting. Near-zero conveyance and deep percolation losses.
                </p>
                <div className="text-[11px] text-emerald-800 font-mono">
                  Gross Water Volume = Net Crop ETc ÷ 0.90
                </div>
              </div>

              <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/50">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-sky-950 text-sm">Sprinkler Irrigation</h4>
                  <Badge variant="info">75% Efficiency</Badge>
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  Overhead simulated rainfall. Subject to wind drift and aerial evaporation during hot hours.
                </p>
                <div className="text-[11px] text-sky-800 font-mono">
                  Gross Water Volume = Net Crop ETc ÷ 0.75
                </div>
              </div>

              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-amber-950 text-sm">Surface / Flood / Furrow</h4>
                  <Badge variant="warning">50% Efficiency</Badge>
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  Gravitational overland flow. High seepage, canal conveyance, and non-uniform distribution losses.
                </p>
                <div className="text-[11px] text-amber-800 font-mono">
                  Gross Water Volume = Net Crop ETc ÷ 0.50
                </div>
              </div>
            </div>
          </Card>

          <Card title="Evapotranspiration & Water Depth Conversion Constants" icon={BookOpen}>
            <div className="text-xs text-gray-600 space-y-2">
              <p>
                <strong>Hydraulic Depth to Volumetric Liters:</strong>
              </p>
              <div className="bg-gray-50 p-3 rounded-lg font-mono text-xs text-gray-800 space-y-1 border border-gray-200">
                <div>1 mm of water depth applied across 1 Hectare (10,000 m²) = 10,000 Liters (10 m³)</div>
                <div>1 mm of water depth applied across 1 Acre (4,046.86 m²) = 4,047 Liters (4.05 m³)</div>
                <div>Crop Evapotranspiration ETc = Reference ET₀ × Crop Coefficient Kc</div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AgriculturalStandardsPage;