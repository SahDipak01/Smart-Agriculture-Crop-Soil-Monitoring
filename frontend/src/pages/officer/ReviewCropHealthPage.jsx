import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';
import { HeartPulse, Stethoscope, CheckCircle2, User, AlertTriangle } from 'lucide-react';

export default function ReviewCropHealthPage() {
  const [pendingIssues, setPendingIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [diagnosisForm, setDiagnosisForm] = useState({
    diagnosisTitle: '',
    causativeAgent: 'NUTRIENT_DEFICIENCY',
    prescribedAction: ''
  });

  const fetchPending = async () => {
    try {
      setLoading(true);
      const res = await api.get('/officer/pending-reviews');
      setPendingIssues(res.data.data?.pendingHealthIssues || []);
    } catch (err) {
      console.error('Failed to load pending health reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleDiagnose = async (e) => {
    e.preventDefault();
    if (!selectedIssue) return;
    setSubmitting(true);
    try {
      await api.put(`/crop-health/${selectedIssue._id}/diagnose`, diagnosisForm);
      setSelectedIssue(null);
      setDiagnosisForm({
        diagnosisTitle: '',
        causativeAgent: 'NUTRIENT_DEFICIENCY',
        prescribedAction: ''
      });
      fetchPending();
    } catch (err) {
      alert(err.response?.data?.message || 'Error attaching clinical diagnosis');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading reported foliar symptoms..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Crop Pathology & Clinical Diagnostics
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review reported field observations, differentiate abiotic stress from pathogens, and prescribe corrective treatments
        </p>
      </div>

      {pendingIssues.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No Undiagnosed Incidents"
          description="All crop health observations submitted by farmers have received verified agronomic diagnoses."
        />
      ) : (
        <div className="space-y-4">
          {pendingIssues.map((issue) => (
            <Card key={issue._id} className="p-5 border-rose-100 hover:border-rose-300 transition-colors space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-slate-900">{issue.cropCycle?.cropName}</h3>
                  <span className="text-xs text-slate-500 font-medium">({issue.cropCycle?.variety})</span>
                  <Badge variant="rose" size="xs">{issue.healthStatus?.replace(/_/g, ' ')}</Badge>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    Severity: {issue.symptomSeverity}
                  </span>
                </div>

                <Button
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700"
                  onClick={() => {
                    setSelectedIssue(issue);
                    setDiagnosisForm({
                      diagnosisTitle: '',
                      causativeAgent: 'NUTRIENT_DEFICIENCY',
                      prescribedAction: ''
                    });
                  }}
                  icon={Stethoscope}
                >
                  Issue Clinical Diagnosis
                </Button>
              </div>

              <div className="text-xs space-y-2">
                <p className="text-slate-500 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Farmer: <strong>{issue.farmer?.name}</strong> ({issue.farmer?.phone}) • Observed: {formatDate(issue.observationDate)}
                </p>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="text-slate-800 block mb-1">Farmer's Observation Note:</strong>
                  <p className="text-slate-600 italic">"{issue.growthObservation}"</p>
                </div>

                {issue.reportedSymptoms?.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Symptoms Reported:</span>
                    {issue.reportedSymptoms.map((s) => (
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
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Issue Diagnosis */}
      <Modal
        isOpen={!!selectedIssue}
        onClose={() => setSelectedIssue(null)}
        title={`Clinical Diagnosis for ${selectedIssue?.cropCycle?.cropName}`}
      >
        <form onSubmit={handleDiagnose} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Diagnosis Title / Identification *
            </label>
            <input
              type="text"
              required
              value={diagnosisForm.diagnosisTitle}
              onChange={(e) => setDiagnosisForm({ ...diagnosisForm, diagnosisTitle: e.target.value })}
              placeholder="e.g. Early Blight (Alternaria solani) or Iron Chlorosis"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Causative Agent Classification *
            </label>
            <select
              value={diagnosisForm.causativeAgent}
              onChange={(e) => setDiagnosisForm({ ...diagnosisForm, causativeAgent: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              <option value="NUTRIENT_DEFICIENCY">Nutrient Deficiency (Abiotic)</option>
              <option value="FUNGAL">Fungal Pathogen</option>
              <option value="BACTERIAL">Bacterial Infection</option>
              <option value="VIRAL">Viral Disease</option>
              <option value="PEST">Insect / Pest Attack</option>
              <option value="WATER_STRESS">Water Stress / Waterlogging</option>
              <option value="WEATHER_HAZARD">Microclimatic Thermal Shock</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Prescribed Agronomic Action & Treatment *
            </label>
            <textarea
              rows={4}
              required
              value={diagnosisForm.prescribedAction}
              onChange={(e) => setDiagnosisForm({ ...diagnosisForm, prescribedAction: e.target.value })}
              placeholder="Prescribe specific chemical or organic treatment (e.g. Copper Oxychloride 50 WP @ 3g/L or foliar spray of Chelated Zinc 0.2%)..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setSelectedIssue(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} className="bg-rose-600 hover:bg-rose-700">
              Transmit Diagnosis to Farmer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
