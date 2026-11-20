import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import SoilHealthScorecard from '../../components/agricultural/SoilHealthScorecard';
import { formatDate } from '../../utils/formatters';
import { FlaskConical, CheckCircle2, FileCheck2, User } from 'lucide-react';

export default function ReviewSoilTestsPage() {
  const [pendingTests, setPendingTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPending = async () => {
    try {
      setLoading(true);
      const res = await api.get('/officer/pending-reviews');
      setPendingTests(res.data.data?.pendingSoilTests || []);
    } catch (err) {
      console.error('Failed to load pending soil tests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!selectedTest) return;
    setSubmitting(true);
    try {
      await api.put(`/officer/verify-soil/${selectedTest._id}`, { remarks });
      setSelectedTest(null);
      setRemarks('');
      fetchPending();
    } catch (err) {
      alert(err.response?.data?.message || 'Error verifying soil test');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading pending soil test reports..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Soil Test Validation & Extension Certification
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review laboratory reports, confirm chemical thresholds, and issue verified certification to farmers
        </p>
      </div>

      {pendingTests.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="All Soil Tests Certified"
          description="There are currently no unverified soil tests submitted in your assigned jurisdiction."
        />
      ) : (
        <div className="space-y-4">
          {pendingTests.map((test) => (
            <Card key={test._id} className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-base text-slate-900">{test.farm?.name}</strong>
                    <span className="text-xs text-slate-500">Plot: {test.plot?.plotName}</span>
                    <Badge variant="blue" size="xs">{test.dataSource?.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Farmer: <strong>{test.farmer?.name}</strong> ({test.farmer?.phone}) • Tested on {formatDate(test.testDate)}
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedTest(test);
                    setRemarks('Laboratory parameters inspected and certified under ICAR soil health protocol.');
                  }}
                  icon={FileCheck2}
                >
                  Verify & Issue Certification
                </Button>
              </div>

              {/* Scorecard Preview */}
              <SoilHealthScorecard soilTest={test} />
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Verify Soil Test */}
      <Modal
        isOpen={!!selectedTest}
        onClose={() => setSelectedTest(null)}
        title="Official Agricultural Extension Certification"
      >
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900">
            You are officially certifying the accuracy of this soil test report for <strong>{selectedTest?.farm?.name}</strong>. The farmer will be notified of your remarks.
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Extension Officer Agronomic Remarks *
            </label>
            <textarea
              rows={4}
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Chemical parameters are within expected agro-ecological range. Recommend liming for soil acidity correction..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setSelectedTest(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Stamp & Certify Soil Report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
