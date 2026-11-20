import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import {
  FileText,
  PlusCircle,
  Clock,
  CheckCircle,
  AlertTriangle,
  UserCheck,
  Calendar,
  MapPin,
  MessageSquare,
  ShieldAlert,
  FlaskConical,
  Bug,
  HelpCircle
} from 'lucide-react';

export default function ServiceRequestsPage() {
  const { user, isOfficer } = useAuth();
  const [requests, setRequests] = useState([]);
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [plots, setPlots] = useState([]);

  // Create Request Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newRequest, setNewRequest] = useState({
    farmId: '',
    plotId: '',
    requestType: 'SOIL_SAMPLE_COLLECTION',
    title: '',
    description: '',
    preferredVisitDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'NORMAL'
  });

  // Officer Update Modal
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('IN_PROGRESS');
  const [officerNotes, setOfficerNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  // UI state
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [reqRes, farmsRes] = await Promise.all([
        api.get('/officer/service-requests'),
        api.get('/farms')
      ]);

      setRequests(reqRes.data.data || []);
      const farmList = farmsRes.data.data || [];
      setFarms(farmList);
      if (farmList.length > 0) {
        setSelectedFarmId(farmList[0]._id);
        setNewRequest(prev => ({ ...prev, farmId: farmList[0]._id }));
        fetchPlotsForFarm(farmList[0]._id);
      }
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to load service requests: ' + (err.response?.data?.message || err.message)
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
        setNewRequest(prev => ({ ...prev, plotId: plotList[0]._id }));
      }
    } catch (err) {
      console.error('Error fetching plots:', err);
    }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!newRequest.title || !newRequest.farmId) {
      setAlert({ type: 'warning', message: 'Farm and Request Title are required' });
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/officer/service-requests', newRequest);
      setShowCreateModal(false);
      setNewRequest({
        farmId: selectedFarmId,
        plotId: plots[0]?._id || '',
        requestType: 'SOIL_SAMPLE_COLLECTION',
        title: '',
        description: '',
        preferredVisitDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        priority: 'NORMAL'
      });
      setAlert({
        type: 'success',
        message: 'Agricultural service request dispatched to State Extension Officer!'
      });
      const res = await api.get('/officer/service-requests');
      setRequests(res.data.data || []);
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to dispatch request: ' + err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOfficerUpdate = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    try {
      setUpdating(true);
      await api.put(`/officer/service-requests/${selectedRequest._id}`, {
        status: updateStatus,
        officerNotes
      });

      setSelectedRequest(null);
      setAlert({ type: 'success', message: 'Service ticket updated & farmer notified!' });
      const res = await api.get('/officer/service-requests');
      setRequests(res.data.data || []);
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to update ticket: ' + err.message });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading institutional service requests..." />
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
              <FileText className="w-7 h-7 text-emerald-600" />
              Agricultural Service Requests
            </h1>
            <Badge variant="success" className="shadow-xs">
              🏛️ State Extension Direct Dispatch
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Request doorstep soil sampling, emergency crop damage surveys, and expert officer field visits.
          </p>
        </div>

        <Button
          onClick={() => setShowCreateModal(true)}
          variant="primary"
          size="sm"
          className="font-bold shadow-xs whitespace-nowrap self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4 mr-1.5" />
          New Service Request
        </Button>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <FileText className="w-6 h-6 text-emerald-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Requests
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {requests.length} Tickets
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Documented extension services</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <Clock className="w-6 h-6 text-amber-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            In Progress / Assigned
          </span>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {requests.filter(r => r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS' || r.status === 'SUBMITTED').length}
          </div>
          <p className="text-[10px] text-amber-600 mt-2 font-semibold">Scheduled for field visit</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-teal-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-teal-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Resolved Services
          </span>
          <div className="text-2xl font-black text-teal-800 mt-1">
            {requests.filter(r => r.status === 'RESOLVED').length}
          </div>
          <p className="text-[10px] text-teal-600 mt-2 font-semibold">Report & recommendations filed</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-indigo-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Officer Engagement
          </span>
          <div className="text-sm font-black text-indigo-950 mt-1">
            District Lab Linked
          </div>
          <p className="text-[10px] text-indigo-700 mt-2 font-semibold">NABL Accredited testing</p>
        </div>
      </div>

      {/* Requests Ledger Table Card */}
      <Card
        title={`Service Request Registry (${requests.length})`}
        subtitle="Live tracking of agricultural officer dispatches"
        className="shadow-sm"
      >
        {requests.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-bold text-slate-700">No Service Requests Found</h4>
            <p className="text-xs text-slate-500">
              Click "New Service Request" to request soil sample pickup or field inspection.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {requests.map((item) => {
              const isResolved = item.status === 'RESOLVED';
              const isInProgress = item.status === 'IN_PROGRESS';
              const isCrit = item.priority === 'CRITICAL_DISASTER';

              return (
                <div key={item._id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                        {item.ticketNumber}
                      </span>
                      <strong className="text-slate-900 font-bold text-sm">
                        {item.title}
                      </strong>
                      <Badge
                        variant={isResolved ? 'success' : isInProgress ? 'primary' : 'warning'}
                        size="sm"
                        className="text-[10px] font-bold"
                      >
                        {item.status}
                      </Badge>
                      {isCrit && (
                        <Badge variant="danger" size="sm" className="text-[10px] font-bold">
                          🚨 Emergency
                        </Badge>
                      )}
                    </div>

                    <div className="text-slate-500 text-[11px] mt-1 flex flex-wrap items-center gap-3">
                      <span>Type: <strong className="text-slate-800 capitalize">{item.requestType.toLowerCase().replace(/_/g, ' ')}</strong></span>
                      <span>Farm: <strong>{item.farm?.name}</strong></span>
                      {item.plot && <span>Plot: <strong>{item.plot?.plotName}</strong></span>}
                      <span>Preferred Visit: <strong>{new Date(item.preferredVisitDate).toLocaleDateString('en-IN')}</strong></span>
                      {item.assignedOfficer && (
                        <span>Assigned Officer: <strong className="text-emerald-700">{item.assignedOfficer.name}</strong></span>
                      )}
                    </div>

                    {item.description && (
                      <p className="text-slate-600 text-[11px] mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    {item.officerNotes && (
                      <div className="bg-emerald-50/60 p-2 rounded-xl border border-emerald-200 mt-2 text-[11px] text-emerald-950 font-medium">
                        <strong className="text-emerald-800 block text-[10px] uppercase font-bold">Officer Resolution Notes:</strong>
                        {item.officerNotes}
                      </div>
                    )}
                  </div>

                  {/* Officer Actions */}
                  {isOfficer && (
                    <div className="shrink-0 self-end md:self-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedRequest(item);
                          setUpdateStatus(item.status);
                          setOfficerNotes(item.officerNotes || '');
                        }}
                        className="font-bold text-xs"
                      >
                        Update Ticket
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Officer Update Ticket Modal */}
      {selectedRequest && (
        <Modal
          isOpen={!!selectedRequest}
          onClose={() => setSelectedRequest(null)}
          title={`Update Service Ticket: ${selectedRequest.ticketNumber}`}
        >
          <form onSubmit={handleOfficerUpdate} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Update Status
              </label>
              <select
                value={updateStatus}
                onChange={(e) => setUpdateStatus(e.target.value)}
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
              >
                <option value="ASSIGNED">Assigned (Officer Visiting Scheduled)</option>
                <option value="IN_PROGRESS">In Progress (Sample Collected / Field Surveyed)</option>
                <option value="RESOLVED">Resolved (Diagnostic Complete)</option>
                <option value="REJECTED">Rejected / Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Official Extension Notes & Diagnosis
              </label>
              <textarea
                rows={4}
                value={officerNotes}
                onChange={(e) => setOfficerNotes(e.target.value)}
                placeholder="e.g. Visited plot PLT-A1. Soil sample collected for NABL testing. Recommended prophylactic spray of Mancozeb 75 WP."
                className="w-full rounded-xl border-slate-300 text-sm"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedRequest(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={updating}
                className="font-bold"
              >
                Save Update
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create Service Request Modal */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Dispatch Agricultural Extension Service Request"
        >
          <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Select Farm *
              </label>
              <select
                value={newRequest.farmId}
                onChange={(e) => {
                  setNewRequest({ ...newRequest, farmId: e.target.value });
                  fetchPlotsForFarm(e.target.value);
                }}
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                required
              >
                {farms.map(f => (
                  <option key={f._id} value={f._id}>
                    {f.name} ({f.location?.district || 'India'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Land Plot (Optional)
              </label>
              <select
                value={newRequest.plotId}
                onChange={(e) => setNewRequest({ ...newRequest, plotId: e.target.value })}
                className="w-full rounded-xl border-slate-300 text-sm"
              >
                <option value="">Entire Farm</option>
                {plots.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.plotName} ({p.plotIdentifier} • {p.area} Acres)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Service Request Type *
              </label>
              <select
                value={newRequest.requestType}
                onChange={(e) => setNewRequest({ ...newRequest, requestType: e.target.value })}
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
              >
                <option value="SOIL_SAMPLE_COLLECTION">🧪 Soil Sample Collection & Laboratory NABL Testing</option>
                <option value="PEST_DISEASE_DIAGNOSIS">🐛 Field Pest & Foliar Disease Outbreak Diagnosis</option>
                <option value="DISASTER_CROP_DAMAGE_SURVEY">🌪️ Disaster Crop Damage Survey (Hail/Flood/PMFBY)</option>
                <option value="WATER_STRESS_AUDIT">💧 Groundwater Depletion & Salinity Audit</option>
                <option value="GOVT_SCHEME_ASSISTANCE">🏛️ Government Scheme / Subsidy Extension Help</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Request Title / Headline *
              </label>
              <input
                type="text"
                value={newRequest.title}
                onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                placeholder="e.g. Request soil testing for Rabi Wheat plot before sowing"
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Preferred Visit Date
                </label>
                <input
                  type="date"
                  value={newRequest.preferredVisitDate}
                  onChange={(e) => setNewRequest({ ...newRequest, preferredVisitDate: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Urgency / Priority
                </label>
                <select
                  value={newRequest.priority}
                  onChange={(e) => setNewRequest({ ...newRequest, priority: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                >
                  <option value="NORMAL">Normal Routine Extension</option>
                  <option value="HIGH">High (Spreading Outbreak)</option>
                  <option value="CRITICAL_DISASTER">Critical Disaster Relief (Immediate)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Description & Symptoms
              </label>
              <textarea
                rows={3}
                value={newRequest.description}
                onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                placeholder="Explain the soil situation, crop symptoms, or specific assistance required."
                className="w-full rounded-xl border-slate-300 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                className="font-bold"
              >
                Dispatch Request
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
