import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, CheckCircle2, XCircle, AlertCircle, 
  UserCheck, RefreshCw, Briefcase, MapPin, Award, FileText
} from 'lucide-react';
import apiClient from '../../api/client';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import AlertBanner from '../../components/common/AlertBanner';
import { formatDate } from '../../utils/formatters';

const OfficerApprovalPage = () => {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchPendingOfficers();
  }, []);

  const fetchPendingOfficers = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/officers/pending');
      setOfficers(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load pending officers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (officerId) => {
    try {
      setProcessingId(officerId);
      await apiClient.put(`/admin/officers/${officerId}/approve`);
      setFeedback({ type: 'success', text: 'Officer credentials verified and account activated!' });
      setOfficers(prev => prev.filter(o => o._id !== officerId));
    } catch (err) {
      console.error('Approval failed:', err);
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Approval failed.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenReject = (officer) => {
    setSelectedOfficer(officer);
    setRejectionReason('');
    setRejectionModalOpen(true);
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!selectedOfficer) return;

    try {
      setProcessingId(selectedOfficer._id);
      await apiClient.put(`/admin/officers/${selectedOfficer._id}/reject`, {
        reason: rejectionReason || 'Government credential mismatch or invalid jurisdiction.'
      });
      setFeedback({ type: 'info', text: `Officer application for ${selectedOfficer.user?.name} has been rejected.` });
      setOfficers(prev => prev.filter(o => o._id !== selectedOfficer._id));
      setRejectionModalOpen(false);
      setSelectedOfficer(null);
    } catch (err) {
      console.error('Rejection failed:', err);
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Rejection failed.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-emerald-600" />
            Agricultural Officer Credential Verification
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Review submitted government IDs, department credentials, and assign jurisdictional validity.
          </p>
        </div>
        <Button variant="secondary" icon={RefreshCw} onClick={fetchPendingOfficers}>
          Refresh
        </Button>
      </div>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.text}
          onClose={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="Retrieving pending officer applications..." />
        </div>
      ) : officers.length === 0 ? (
        <Card>
          <EmptyState
            icon={CheckCircle2}
            title="All Clear! No Pending Approvals"
            description="There are currently no pending Agricultural Extension Officer registrations waiting for verification."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {officers.map((officer) => (
            <Card key={officer._id} className="relative overflow-hidden border-t-4 border-t-amber-500">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{officer.user?.name}</h3>
                  <p className="text-xs text-gray-500">{officer.user?.email} • {officer.user?.phone || 'No Phone'}</p>
                </div>
                <Badge variant="warning">PENDING VERIFICATION</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-3 rounded-xl border border-gray-100 my-4">
                <div>
                  <span className="text-gray-400 block flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5" /> Department:
                  </span>
                  <strong className="text-gray-800">{officer.department || 'Dept of Agriculture'}</strong>
                </div>

                <div>
                  <span className="text-gray-400 block flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Designation:
                  </span>
                  <strong className="text-gray-800">{officer.designation || 'Extension Officer'}</strong>
                </div>

                <div>
                  <span className="text-gray-400 block flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> Employee ID:
                  </span>
                  <strong className="text-gray-800 font-mono">{officer.employeeId || 'N/A'}</strong>
                </div>

                <div>
                  <span className="text-gray-400 block flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Jurisdiction:
                  </span>
                  <strong className="text-gray-800">
                    {officer.assignedDistrict || 'State Level'}, {officer.state || 'India'}
                  </strong>
                </div>
              </div>

              {officer.specialization && (
                <div className="text-xs text-gray-600 mb-4">
                  <span className="font-semibold text-gray-700">Specialization:</span>{' '}
                  {officer.specialization}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                <span className="text-gray-400">Applied: {formatDate(officer.createdAt)}</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    icon={XCircle}
                    disabled={processingId === officer._id}
                    onClick={() => handleOpenReject(officer)}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={CheckCircle2}
                    disabled={processingId === officer._id}
                    onClick={() => handleApprove(officer._id)}
                  >
                    {processingId === officer._id ? 'Verifying...' : 'Approve & Activate'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {rejectionModalOpen && selectedOfficer && (
        <Modal
          isOpen={rejectionModalOpen}
          onClose={() => setRejectionModalOpen(false)}
          title={`Reject Application: ${selectedOfficer.user?.name}`}
        >
          <form onSubmit={handleConfirmReject} className="space-y-4">
            <p className="text-xs text-gray-600">
              Please specify the audit rationale for rejecting this extension officer application. 
              The applicant will be notified and their account will be deactivated.
            </p>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Rejection Rationale
              </label>
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g., Employee ID could not be validated against state agricultural directory."
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:ring-1 focus:ring-rose-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-3">
              <Button variant="secondary" onClick={() => setRejectionModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" type="submit" disabled={processingId === selectedOfficer._id}>
                Confirm Rejection
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default OfficerApprovalPage;