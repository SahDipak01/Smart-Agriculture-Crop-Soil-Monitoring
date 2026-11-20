import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { getHealthScoreColor, formatDate } from '../../utils/formatters';
import {
  FlaskConical,
  Plus,
  ArrowRight,
  GitCompare,
  FileText,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export default function SoilTestsPage() {
  const [tests, setTests] = useState([]);
  const [farms, setFarms] = useState([]);
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    farmId: '',
    plotId: '',
    testDate: new Date().toISOString().split('T')[0],
    sampleDepthCm: 15,
    dataSource: 'LABORATORY_REPORT',
    labName: '',
    reportNumber: '',
    ph: '',
    electricalConductivity: '',
    organicCarbon: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    soilMoisture: '',
    zinc: '',
    sulfur: '',
    soilTexture: 'LOAMY',
    notes: ''
  });

  const fetchSoilTests = async () => {
    try {
      setLoading(true);
      const [testsRes, farmsRes] = await Promise.all([
        api.get('/soil-tests'),
        api.get('/farms')
      ]);
      setTests(testsRes.data.data || []);
      const f = farmsRes.data.data || [];
      setFarms(f);
      if (f.length > 0) {
        setFormData((prev) => ({ ...prev, farmId: f[0]._id }));
        fetchPlotsForFarm(f[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch soil tests:', err);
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
        setFormData((prev) => ({ ...prev, plotId: p[0]._id }));
      }
    } catch (err) {
      console.error('Error fetching plots:', err);
    }
  };

  useEffect(() => {
    fetchSoilTests();
  }, []);

  const handleFarmChange = (e) => {
    const fId = e.target.value;
    setFormData((prev) => ({ ...prev, farmId: fId }));
    fetchPlotsForFarm(fId);
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/soil-tests', formData);
      setIsModalOpen(false);
      fetchSoilTests();
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting soil test');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading laboratory soil health records..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Soil Health Monitoring & Diagnostic Tests
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain historical laboratory soil records, verify nutrient availability, and track Soil Health Index (SHI)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {tests.length >= 2 && (
            <Link to={`/farmer/soil-tests/compare?test1Id=${tests[0]._id}&test2Id=${tests[1]._id}`}>
              <Button size="sm" variant="secondary" icon={GitCompare}>
                Compare Tests
              </Button>
            </Link>
          )}
          <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
            Record Soil Test
          </Button>
        </div>
      </div>

      {tests.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No Soil Tests Documented Yet"
          description="Enter soil chemistry laboratory results or field testing kit measurements to calculate your plot's Soil Health Index and unlock calibrated fertilizer guidance."
          actionLabel="Record First Soil Test"
          onAction={() => setIsModalOpen(true)}
          actionIcon={Plus}
        />
      ) : (
        <div className="space-y-4">
          {tests.map((test) => {
            const scoreColor = getHealthScoreColor(test.overallHealthScore);
            return (
              <div
                key={test._id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${scoreColor.bg}`}
                  >
                    <span className="text-xl font-black">{test.overallHealthScore}</span>
                    <span className="text-[9px] font-bold uppercase">{scoreColor.text}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-sm lg:text-base text-slate-900">
                        {test.plot?.plotName || 'Plot Record'}
                      </h3>
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                        {test.plot?.plotIdentifier || 'PLOT'}
                      </span>
                      <Badge variant={test.dataSource === 'LABORATORY_REPORT' ? 'blue' : 'slate'} size="xs">
                        {test.dataSource?.replace(/_/g, ' ')}
                      </Badge>
                      {test.verifiedByOfficer?.isVerified && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Officer Verified
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 mt-1">
                      Tested on {formatDate(test.testDate)} • Farm: <strong>{test.farm?.name}</strong> • Depth: {test.sampleDepthCm} cm
                    </p>

                    {test.labName && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Lab: {test.labName} {test.reportNumber ? `(Report #${test.reportNumber})` : ''}
                      </p>
                    )}
                  </div>
                </div>

                {/* Parameters Pill Row */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs lg:w-1/2">
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">pH</span>
                    <strong className="text-slate-800">{test.ph?.value ?? 'N/A'}</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">EC</span>
                    <strong className="text-slate-800">{test.electricalConductivity?.value ?? 'N/A'}</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">OC %</span>
                    <strong className="text-slate-800">{test.organicCarbon?.value ? `${test.organicCarbon.value}%` : 'N/A'}</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">N (kg/ha)</span>
                    <strong className="text-slate-800">{test.nitrogen?.value ?? 'N/A'}</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">P (kg/ha)</span>
                    <strong className="text-slate-800">{test.phosphorus?.value ?? 'N/A'}</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">K (kg/ha)</span>
                    <strong className="text-slate-800">{test.potassium?.value ?? 'N/A'}</strong>
                  </div>
                </div>

                <div>
                  <Link to={`/farmer/soil-tests/${test._id}`}>
                    <Button size="sm" variant="secondary" className="w-full lg:w-auto">
                      View Diagnostics <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Register Soil Test */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Document Soil Test & Chemistry Parameters"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateTest} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Farm *
              </label>
              <select
                required
                value={formData.farmId}
                onChange={handleFarmChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {farms.map((f) => (
                  <option key={f._id} value={f._id}>{f.name} ({f.farmIdentifier})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Plot *
              </label>
              <select
                required
                value={formData.plotId}
                onChange={(e) => setFormData({ ...formData, plotId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {plots.map((p) => (
                  <option key={p._id} value={p._id}>{p.plotName} ({p.plotIdentifier})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Test Date *
              </label>
              <input
                type="date"
                required
                value={formData.testDate}
                onChange={(e) => setFormData({ ...formData, testDate: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Data Source *
              </label>
              <select
                value={formData.dataSource}
                onChange={(e) => setFormData({ ...formData, dataSource: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="LABORATORY_REPORT">Official Laboratory Report</option>
                <option value="FIELD_TEST_KIT">Portable Field Test Kit</option>
                <option value="FARMER_OBSERVATION">Farmer Field Observation</option>
                <option value="MANUALLY_ESTIMATED">Manually Estimated</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Sample Depth (cm)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={formData.sampleDepthCm}
                onChange={(e) => setFormData({ ...formData, sampleDepthCm: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Testing Laboratory Name
              </label>
              <input
                type="text"
                value={formData.labName}
                onChange={(e) => setFormData({ ...formData, labName: e.target.value })}
                placeholder="e.g. PAU District Soil Testing Lab"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Report Number / Certificate Ref
              </label>
              <input
                type="text"
                value={formData.reportNumber}
                onChange={(e) => setFormData({ ...formData, reportNumber: e.target.value })}
                placeholder="e.g. STL-2026-8841"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase"
              />
            </div>
          </div>

          {/* Core Chemistry Values */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
              Core Measured Parameters (ICAR Standard Metrics)
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Soil pH (2.5 - 11.0)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="2.5"
                  max="11.0"
                  value={formData.ph}
                  onChange={(e) => setFormData({ ...formData, ph: e.target.value })}
                  placeholder="e.g. 7.2"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  EC (dS/m)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.electricalConductivity}
                  onChange={(e) => setFormData({ ...formData, electricalConductivity: e.target.value })}
                  placeholder="e.g. 0.65"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Organic Carbon (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={formData.organicCarbon}
                  onChange={(e) => setFormData({ ...formData, organicCarbon: e.target.value })}
                  placeholder="e.g. 0.62"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Available N (kg/ha)
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={formData.nitrogen}
                  onChange={(e) => setFormData({ ...formData, nitrogen: e.target.value })}
                  placeholder="e.g. 310"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Available P (kg/ha)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.phosphorus}
                  onChange={(e) => setFormData({ ...formData, phosphorus: e.target.value })}
                  placeholder="e.g. 18.5"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Available K (kg/ha)
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={formData.potassium}
                  onChange={(e) => setFormData({ ...formData, potassium: e.target.value })}
                  placeholder="e.g. 215"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            {/* Micronutrients Optional */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Zinc (Zn) ppm
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.zinc}
                  onChange={(e) => setFormData({ ...formData, zinc: e.target.value })}
                  placeholder="e.g. 0.72"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Sulfur (S) ppm
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.sulfur}
                  onChange={(e) => setFormData({ ...formData, sulfur: e.target.value })}
                  placeholder="e.g. 12.4"
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Run ICAR Diagnostics & Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
