import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';
import {
  HeartPulse,
  Plus,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Stethoscope,
  Camera
} from 'lucide-react';

const COMMON_SYMPTOMS = [
  { id: 'LEAF_YELLOWING_CHLOROSIS', label: 'Leaf Yellowing / Chlorosis' },
  { id: 'LEAF_SPOTS', label: 'Leaf Spots / Necrosis' },
  { id: 'WILTING', label: 'Plant Wilting / Drooping' },
  { id: 'STEM_BORER_HOLES', label: 'Stem Borer Holes / Frass' },
  { id: 'STUNTED_GROWTH', label: 'Stunted Growth / Short Internodes' },
  { id: 'POWDER_ON_LEAVES', label: 'White / Grey Powder on Leaves' },
  { id: 'ROOT_ROT_SIGNS', label: 'Root Rot / Collar Browning' },
  { id: 'INSECT_INFESTATION', label: 'Visible Aphids / Caterpillars / Pests' },
  { id: 'TIP_BURNING', label: 'Leaf Tip / Margin Scorching' }
];

export default function CropHealthPage() {
  const [records, setRecords] = useState([]);
  const [activeCycles, setActiveCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    cropCycleId: '',
    observationDate: new Date().toISOString().split('T')[0],
    healthStatus: 'MILD_STRESS',
    symptomSeverity: 'MEDIUM',
    reportedSymptoms: ['LEAF_YELLOWING_CHLOROSIS'],
    growthObservation: '',
    photographs: []
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [healthRes, cyclesRes] = await Promise.all([
        api.get('/crop-health'),
        api.get('/crops/cycles?status=ACTIVE')
      ]);

      setRecords(healthRes.data.data || []);
      const cycles = cyclesRes.data.data || [];
      setActiveCycles(cycles);
      if (cycles.length > 0) {
        setFormData((prev) => ({ ...prev, cropCycleId: cycles[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load crop health observations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSymptomToggle = (id) => {
    setFormData((prev) => {
      const exists = prev.reportedSymptoms.includes(id);
      return {
        ...prev,
        reportedSymptoms: exists
          ? prev.reportedSymptoms.filter((s) => s !== id)
          : [...prev.reportedSymptoms, id]
      };
    });
  };

  const handleReportSymptom = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/crop-health', formData);
      setIsModalOpen(false);
      setFormData((prev) => ({
        ...prev,
        growthObservation: '',
        reportedSymptoms: []
      }));
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error documenting crop health observation');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading crop pathology and health surveillance logs..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Crop Health Surveillance & Diagnostics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Log visible foliar symptoms, distinguish abiotic nutrient deficits from biotic diseases, and receive certified officer diagnoses
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
          Report Health Observation
        </Button>
      </div>

      {records.length === 0 ? (
        <EmptyState
          icon={HeartPulse}
          title="No Crop Health Incidents Logged"
          description="Your active crops are currently recorded in healthy condition. Log symptoms if you observe chlorosis, leaf spots, or pest pressure."
          actionLabel="Document Health Observation"
          onAction={() => setIsModalOpen(true)}
          actionIcon={Plus}
        />
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <Card
              key={rec._id}
              className={`p-5 transition-all shadow-xs ${
                rec.isDiagnosedByOfficer
                  ? 'border-blue-200 bg-white'
                  : rec.healthStatus === 'SEVERE_OUTBREAK'
                  ? 'border-rose-200 bg-rose-50/20'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-sm lg:text-base text-slate-900">
                    {rec.cropCycle?.cropName}
                  </h3>
                  <span className="text-xs text-slate-500">({rec.cropCycle?.variety})</span>
                  <Badge
                    variant={
                      rec.healthStatus === 'HEALTHY'
                        ? 'emerald'
                        : rec.healthStatus === 'SEVERE_OUTBREAK'
                        ? 'rose'
                        : 'amber'
                    }
                    size="xs"
                  >
                    {rec.healthStatus?.replace(/_/g, ' ')}
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    Severity: {rec.symptomSeverity}
                  </span>
                </div>

                <span className="text-xs text-slate-400 font-medium">
                  Observed on {formatDate(rec.observationDate)}
                </span>
              </div>

              {/* Farmer Observation Text */}
              <div className="mt-3 text-xs text-slate-700 space-y-2">
                <p className="leading-relaxed">
                  <strong className="text-slate-900">Farmer Observation: </strong>
                  {rec.growthObservation}
                </p>

                {/* Reported Symptoms Badges */}
                {rec.reportedSymptoms?.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Symptoms Reported:</span>
                    {rec.reportedSymptoms.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        {s.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Certified Extension Officer Diagnosis */}
              {rec.isDiagnosedByOfficer ? (
                <div className="mt-4 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-blue-800">
                      <Stethoscope className="w-4 h-4 text-blue-600" />
                      <span>Certified Diagnosis: {rec.officerDiagnosis?.diagnosisTitle}</span>
                    </div>
                    <Badge variant="blue" size="xs">
                      Causative Agent: {rec.officerDiagnosis?.causativeAgent}
                    </Badge>
                  </div>

                  <p className="text-xs leading-relaxed text-blue-950 font-medium">
                    <strong>Prescribed Intervention: </strong>
                    {rec.officerDiagnosis?.prescribedAction}
                  </p>

                  <p className="text-[10px] text-blue-600 italic text-right">
                    Reviewed by Extension Officer on {formatDate(rec.officerDiagnosis?.diagnosisDate)}
                  </p>
                </div>
              ) : (
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
                  <span className="italic">Observation submitted to assigned Agricultural Officer for verified clinical diagnosis.</span>
                  <Badge variant="slate" size="xs">Pending Review</Badge>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Report Symptom */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Document Crop Health Observation"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleReportSymptom} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Active Crop Cycle *
              </label>
              <select
                required
                value={formData.cropCycleId}
                onChange={(e) => setFormData({ ...formData, cropCycleId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {activeCycles.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.cropName} - {c.plot?.plotName} ({c.currentGrowthStage})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Observation Date *
              </label>
              <input
                type="date"
                required
                value={formData.observationDate}
                onChange={(e) => setFormData({ ...formData, observationDate: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Overall Health Status
              </label>
              <select
                value={formData.healthStatus}
                onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="HEALTHY">Healthy (Normal progression)</option>
                <option value="MILD_STRESS">Mild Stress (Slight discoloration)</option>
                <option value="MODERATE_ISSUE">Moderate Issue (Visible leaf damage)</option>
                <option value="SEVERE_OUTBREAK">Severe Outbreak (Rapid wilting / spreading spots)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Severity
              </label>
              <select
                value={formData.symptomSeverity}
                onChange={(e) => setFormData({ ...formData, symptomSeverity: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="LOW">Low (Localized to 1-2 plants)</option>
                <option value="MEDIUM">Medium (Scattered patches across plot)</option>
                <option value="HIGH">High (Over 25% of canopy affected)</option>
                <option value="CRITICAL">Critical (Widespread emergency)</option>
              </select>
            </div>
          </div>

          {/* Symptom Checklist */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
              Select Visible Symptoms (Check all that apply)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {COMMON_SYMPTOMS.map((sym) => {
                const checked = formData.reportedSymptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => handleSymptomToggle(sym.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition-colors ${
                      checked
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border ${
                        checked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300'
                      }`}
                    >
                      {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span>{sym.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Detailed Visual Observations & Notes *
            </label>
            <textarea
              rows={3}
              required
              value={formData.growthObservation}
              onChange={(e) => setFormData({ ...formData, growthObservation: e.target.value })}
              placeholder="Describe where symptoms appear (lower vs upper leaves), extent of damage, or suspected pest behavior..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Observation for Diagnostic Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
