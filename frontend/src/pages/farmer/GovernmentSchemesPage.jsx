import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import {
  Landmark,
  Search,
  Filter,
  ExternalLink,
  ShieldCheck,
  Droplets,
  IndianRupee,
  FlaskConical,
  Tractor,
  CreditCard,
  Sun,
  Sprout,
  CheckCircle2,
  FileText,
  Calculator,
  ArrowRight,
  Send,
  HelpCircle
} from 'lucide-react';

const CATEGORY_TABS = [
  { id: 'ALL', label: 'All Schemes' },
  { id: 'IRRIGATION_SUBSIDY', label: '💧 Irrigation & Drip (PMKSY)' },
  { id: 'DIRECT_INCOME', label: '🌾 Direct Income (PM-KISAN)' },
  { id: 'SOIL_HEALTH', label: '🧪 Soil Health (SHC)' },
  { id: 'CROP_INSURANCE', label: '🛡️ Crop Insurance (PMFBY)' },
  { id: 'MECHANIZATION', label: '🚜 Farm Machinery (SMAM)' },
  { id: 'CREDIT_FINANCE', label: '💳 Low-Interest Credit (KCC)' },
  { id: 'SOLAR_ENERGY', label: '☀️ Solar Pumps (PM-KUSUM)' },
  { id: 'ORGANIC_FARMING', label: '🌱 Organic Clusters (PKVY)' }
];

const ICON_MAP = {
  Droplets: Droplets,
  IndianRupee: IndianRupee,
  FlaskConical: FlaskConical,
  ShieldCheck: ShieldCheck,
  Tractor: Tractor,
  CreditCard: CreditCard,
  Sun: Sun,
  Sprout: Sprout
};

export default function GovernmentSchemesPage() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Farm context & subsidy calculator
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [subsidyResult, setSubsidyResult] = useState(null);
  const [calculating, setCalculating] = useState(false);

  // Assistance Request Modal
  const [selectedSchemeForHelp, setSelectedSchemeForHelp] = useState(null);
  const [helpForm, setHelpForm] = useState({
    farmId: '',
    urgency: 'MEDIUM',
    notes: ''
  });
  const [submittingHelp, setSubmittingHelp] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [schemesRes, farmsRes] = await Promise.all([
        api.get('/schemes'),
        api.get('/farms')
      ]);

      setSchemes(schemesRes.data?.data || []);
      const farmList = farmsRes.data?.data || [];
      setFarms(farmList);

      if (farmList.length > 0) {
        setSelectedFarmId(farmList[0]._id);
        calculateSubsidy(farmList[0]._id);
      }
    } catch (err) {
      console.error('Failed to load schemes:', err);
      setAlert({
        type: 'danger',
        message: 'Failed to load government scheme records: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateSubsidy = async (farmId) => {
    try {
      setCalculating(true);
      const res = await api.post('/schemes/calculate-subsidy', { farmId });
      setSubsidyResult(res.data?.data || null);
    } catch (err) {
      console.error('Failed to calculate subsidy:', err);
    } finally {
      setCalculating(false);
    }
  };

  const handleFarmSelect = (e) => {
    const fId = e.target.value;
    setSelectedFarmId(fId);
    calculateSubsidy(fId);
  };

  const handleOpenHelpModal = (scheme) => {
    setSelectedSchemeForHelp(scheme);
    setHelpForm({
      farmId: selectedFarmId || (farms.length > 0 ? farms[0]._id : ''),
      urgency: 'MEDIUM',
      notes: `Requesting agricultural extension officer assistance for application and document verification under ${scheme.name}.`
    });
  };

  const handleSubmitServiceRequest = async (e) => {
    e.preventDefault();
    if (!selectedSchemeForHelp || !helpForm.farmId) return;

    try {
      setSubmittingHelp(true);
      await api.post('/officer/service-requests', {
        farmId: helpForm.farmId,
        serviceType: selectedSchemeForHelp.extensionServiceCode || 'GOVT_SCHEME_ASSISTANCE',
        urgency: helpForm.urgency,
        notes: `[SCHEME APPLICATION: ${selectedSchemeForHelp.name}]\n${helpForm.notes}`
      });

      setSelectedSchemeForHelp(null);
      setAlert({
        type: 'success',
        message: `Assistance request submitted! Your assigned Agricultural Extension Officer has been notified to guide your ${selectedSchemeForHelp.name} application.`
      });
    } catch (err) {
      console.error('Failed to submit assistance request:', err);
      alert('Failed to submit request: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingHelp(false);
    }
  };

  const filteredSchemes = schemes.filter((s) => {
    const matchesCat = selectedCategory === 'ALL' || s.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.hindiName.includes(searchQuery) ||
      s.sponsoringBody.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.benefitSummary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (loading) {
    return <LoadingSpinner message="Loading verified Government of India agricultural schemes..." size="lg" />;
  }

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 lg:p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
                <Landmark className="w-6 h-6" />
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                Ministry of Agriculture & Farmers Welfare Verified
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Government Schemes & Subsidy Explorer
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 max-w-2xl leading-relaxed">
              Transparent central and state agricultural assistance programs with verified eligibility rules, 
              direct subsidy calculators, and one-click extension officer assistance.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur border border-white/20 p-3 rounded-2xl text-center">
              <span className="block text-2xl font-black text-amber-300">55%</span>
              <span className="text-[10px] text-emerald-200 font-bold uppercase tracking-wider">PMKSY Drip Subsidy</span>
            </div>
            <div className="bg-white/10 backdrop-blur border border-white/20 p-3 rounded-2xl text-center">
              <span className="block text-2xl font-black text-emerald-300">₹6,000</span>
              <span className="text-[10px] text-emerald-200 font-bold uppercase tracking-wider">PM-KISAN DBT / Yr</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Land Subsidy Calculator Card */}
      {subsidyResult && (
        <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white rounded-3xl border border-emerald-200/80 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Your Farm Subsidy Eligibility Calculator
                </h3>
                <p className="text-xs text-slate-500">
                  Calibrated for {subsidyResult.totalAcres} Acres ({subsidyResult.totalHectares} Hectares)
                </p>
              </div>
            </div>

            {farms.length > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Select Land:</span>
                <select
                  value={selectedFarmId}
                  onChange={handleFarmSelect}
                  className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 shadow-2xs"
                >
                  {farms.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.name} ({f.totalArea} {f.areaUnit})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Land Classification
              </span>
              <strong className="text-sm font-extrabold text-slate-900 block">
                {subsidyResult.farmerCategory === 'SMALL_AND_MARGINAL_FARMER'
                  ? 'Small & Marginal Farmer'
                  : 'Medium / Large Farmer'}
              </strong>
              <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                {subsidyResult.categoryDescription}
              </p>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Micro-Irrigation Subsidy (PMKSY)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-emerald-700">
                  ₹{subsidyResult.dripIrrigationProjection?.estimatedGovtSubsidyInr.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {subsidyResult.dripIrrigationProjection?.subsidyPercentage}% Govt Share
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Estimated gross installation: ₹{subsidyResult.dripIrrigationProjection?.estimatedGrossCostInr.toLocaleString('en-IN')}. Farmer net: ₹{subsidyResult.dripIrrigationProjection?.farmerNetContributionInr.toLocaleString('en-IN')}.
              </p>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Direct Income & Soil Support
              </span>
              <strong className="text-2xl font-black text-slate-900 block">
                ₹{subsidyResult.directCashTransferYearlyInr.toLocaleString('en-IN')} / Yr
              </strong>
              <p className="text-[11px] text-slate-500 mt-1">
                Guaranteed PM-KISAN cash support + 100% Free Soil Health Card laboratory testing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scheme name, subsidy, or ministry..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-2xl text-xs font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
            />
          </div>

          <span className="text-xs font-bold text-slate-500">
            Showing {filteredSchemes.length} of {schemes.length} Verified Programs
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredSchemes.map((scheme) => {
          const IconComponent = ICON_MAP[scheme.icon] || Landmark;
          return (
            <div
              key={scheme.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Header with Icon, Title, and Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                        {scheme.sponsoringBody}
                      </span>
                      <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                        {scheme.name}
                      </h2>
                      <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                        {scheme.hindiName}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[10px] font-extrabold uppercase shrink-0">
                    {scheme.badge}
                  </span>
                </div>

                {/* Benefit Summary */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Key Benefit & Subsidy Rate
                  </span>
                  <p className="text-xs font-bold text-slate-900 leading-relaxed">
                    {scheme.benefitSummary}
                  </p>
                </div>

                {/* Eligibility Criteria */}
                <div>
                  <h3 className="text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Eligibility Benchmarks
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {scheme.eligibilityCriteria.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Required Documents */}
                <div>
                  <h3 className="text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    Required Documentation
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {scheme.requiredDocuments.map((doc, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.8 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-semibold border border-slate-200"
                      >
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                <a
                  href={scheme.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 transition-colors"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <Button
                  size="sm"
                  onClick={() => handleOpenHelpModal(scheme)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-xs"
                >
                  <Send className="w-3.5 h-3.5 mr-1" />
                  Request Officer Assistance
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Officer Assistance Request Modal */}
      {selectedSchemeForHelp && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedSchemeForHelp(null)}
          title={`🏛️ Request Extension Officer Assistance — ${selectedSchemeForHelp.name}`}
        >
          <form onSubmit={handleSubmitServiceRequest} className="space-y-4">
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900">
              <p className="font-bold">
                Your request will be routed directly to your district Agricultural Extension Officer.
              </p>
              <p className="text-[11px] text-emerald-800 mt-1">
                The officer will verify your land title, guide required DBT documents, and endorse your application.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Farm Property</label>
              <select
                value={helpForm.farmId}
                onChange={(e) => setHelpForm({ ...helpForm, farmId: e.target.value })}
                required
                className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white font-semibold"
              >
                {farms.length === 0 ? (
                  <option value="">No registered farms found</option>
                ) : (
                  farms.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.name} ({f.totalArea} {f.areaUnit}) — {f.location?.district || ''}, {f.location?.state || ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Request Urgency</label>
              <select
                value={helpForm.urgency}
                onChange={(e) => setHelpForm({ ...helpForm, urgency: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white font-semibold"
              >
                <option value="LOW">Low (Information & Eligibility Query)</option>
                <option value="MEDIUM">Medium (Application Documentation Support)</option>
                <option value="HIGH">High (Seasonal Subsidy Deadline Approaching)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Specific Queries</label>
              <textarea
                value={helpForm.notes}
                onChange={(e) => setHelpForm({ ...helpForm, notes: e.target.value })}
                rows={3}
                placeholder="Specify your bank account status, tubewell details, or any documents you need help verifying..."
                className="w-full text-xs border border-slate-300 rounded-xl p-2.5 bg-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setSelectedSchemeForHelp(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={submittingHelp} className="bg-emerald-600 hover:bg-emerald-500">
                Dispatch Request to Officer
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
