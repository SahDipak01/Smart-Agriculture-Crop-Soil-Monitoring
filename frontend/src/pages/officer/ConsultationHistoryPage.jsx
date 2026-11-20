import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, User, Clock, CheckCircle, AlertCircle, 
  Send, RefreshCw, Filter, Sparkles, Sprout
} from 'lucide-react';
import apiClient from '../../api/client';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

const ConsultationHistoryPage = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [officerObservation, setOfficerObservation] = useState('');
  const [officerRecommendations, setOfficerRecommendations] = useState('');
  const [resolutionStatus, setResolutionStatus] = useState('IN_PROGRESS');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/officer/consultations');
      const data = res.data?.data || [];
      setConsultations(data);
      if (data.length > 0 && !selectedConsultation) {
        setSelectedConsultation(data[0]);
        setResolutionStatus(data[0].status);
        setOfficerObservation(data[0].officerObservation || '');
        setOfficerRecommendations(data[0].officerRecommendations || '');
      }
    } catch (err) {
      console.error('Error fetching consultations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (consultation) => {
    setSelectedConsultation(consultation);
    setResolutionStatus(consultation.status);
    setOfficerObservation(consultation.officerObservation || '');
    setOfficerRecommendations(consultation.officerRecommendations || '');
    setReplyMessage('');
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim() && !officerObservation.trim() && !officerRecommendations.trim()) return;

    try {
      setSubmittingReply(true);
      const payload = {
        message: replyMessage.trim() || 'Officer updated clinical observation and recommendations.',
        officerObservation,
        officerRecommendations,
        status: resolutionStatus
      };

      const res = await apiClient.post(`/officer/consultations/${selectedConsultation._id}/reply`, payload);
      const updated = res.data?.data;

      // Update in state
      setConsultations(prev => prev.map(c => c._id === updated._id ? updated : c));
      setSelectedConsultation(updated);
      setReplyMessage('');
    } catch (err) {
      console.error('Failed to post reply:', err);
    } finally {
      setSubmittingReply(false);
    }
  };

  const filteredConsultations = filterStatus === 'ALL'
    ? consultations
    : consultations.filter(c => c.status === filterStatus);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESOLVED':
      case 'CLOSED':
        return <Badge variant="success">{status}</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="warning">IN PROGRESS</Badge>;
      case 'PENDING_REVIEW':
      default:
        return <Badge variant="danger">PENDING REVIEW</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading consultation records..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-7 h-7 text-emerald-600" />
            Farmer Consultations & Advisory Logs
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Provide direct extension support, clinical diagnoses, and scientific agronomic advice.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Inquiries ({consultations.length})</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
          <Button variant="secondary" icon={RefreshCw} onClick={fetchConsultations}>
            Refresh
          </Button>
        </div>
      </div>

      {filteredConsultations.length === 0 ? (
        <Card>
          <EmptyState
            icon={MessageSquare}
            title="No Consultations Found"
            description="There are currently no farmer inquiries matching the chosen status filter."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Thread List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredConsultations.map((item) => {
              const isSelected = selectedConsultation?._id === item._id;
              return (
                <div
                  key={item._id}
                  onClick={() => handleSelect(item)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-500 shadow-sm ring-1 ring-emerald-400'
                      : 'bg-white border-gray-200 hover:border-emerald-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">
                      {item.subject}
                    </h3>
                    {getStatusBadge(item.status)}
                  </div>

                  <p className="text-xs text-gray-600 line-clamp-2 mb-3">
                    {item.farmerQuery}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <span className="flex items-center gap-1 font-medium text-gray-700">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      {item.farmer?.name || 'Farmer'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  {item.cropCycle && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[11px] bg-emerald-100/60 text-emerald-800 px-2 py-0.5 rounded font-medium">
                      <Sprout className="w-3 h-3" />
                      {item.cropCycle.cropName} ({item.cropCycle.variety || 'Standard'})
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Consultation Detail & Reply Area */}
          <div className="lg:col-span-7">
            {selectedConsultation ? (
              <Card>
                <div className="border-b border-gray-100 pb-4 mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                        Consultation #{selectedConsultation._id.substring(18)}
                      </span>
                      <h2 className="text-lg font-bold text-gray-900 mt-0.5">
                        {selectedConsultation.subject}
                      </h2>
                    </div>
                    {getStatusBadge(selectedConsultation.status)}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    <div>
                      <span className="text-gray-400 block">Farmer Name:</span>
                      <strong className="text-gray-900">{selectedConsultation.farmer?.name}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Phone:</span>
                      <strong className="text-gray-900">{selectedConsultation.farmer?.phone || 'N/A'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Plot:</span>
                      <strong className="text-gray-900">{selectedConsultation.plot?.plotName || 'General Farm'}</strong>
                    </div>
                  </div>
                </div>

                {/* Message Stream */}
                <div className="space-y-3 mb-6 max-h-72 overflow-y-auto pr-1">
                  {selectedConsultation.messages?.map((msg, index) => {
                    const isOfficer = msg.sender === selectedConsultation.officer?._id || msg.sender === selectedConsultation.officer;
                    return (
                      <div
                        key={index}
                        className={`flex flex-col ${isOfficer ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                            isOfficer
                              ? 'bg-emerald-700 text-white rounded-br-xs'
                              : 'bg-gray-100 text-gray-900 rounded-bl-xs'
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                          <span
                            className={`block text-[10px] mt-1 text-right ${
                              isOfficer ? 'text-emerald-200' : 'text-gray-400'
                            }`}
                          >
                            {formatDate(msg.sentAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Officer Diagnosis & Prescription Workbench */}
                <form onSubmit={handleSendReply} className="space-y-4 pt-4 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Extension Officer Advisory Form
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Clinical Observation / Diagnosis
                      </label>
                      <textarea
                        rows={2}
                        value={officerObservation}
                        onChange={(e) => setOfficerObservation(e.target.value)}
                        placeholder="Pathological diagnosis, pest identification or nutrient deficiency..."
                        className="w-full text-xs rounded-lg border border-gray-300 p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Agronomic Recommendations
                      </label>
                      <textarea
                        rows={2}
                        value={officerRecommendations}
                        onChange={(e) => setOfficerRecommendations(e.target.value)}
                        placeholder="Recommended dosage, biological controls, cultural practices..."
                        className="w-full text-xs rounded-lg border border-gray-300 p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Direct Message to Farmer
                    </label>
                    <textarea
                      rows={2}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Type a clear, farmer-friendly response..."
                      className="w-full text-xs rounded-lg border border-gray-300 p-2 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-600">Update Status:</span>
                      <select
                        value={resolutionStatus}
                        onChange={(e) => setResolutionStatus(e.target.value)}
                        className="text-xs font-medium border border-gray-300 rounded px-2.5 py-1 text-gray-700 bg-white"
                      >
                        <option value="PENDING_REVIEW">Pending Review</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved (Complete)</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      icon={Send}
                      disabled={submittingReply}
                    >
                      {submittingReply ? 'Posting Advice...' : 'Send Advisory & Update'}
                    </Button>
                  </div>
                </form>
              </Card>
            ) : (
              <Card>
                <EmptyState
                  icon={MessageSquare}
                  title="Select an inquiry"
                  description="Choose a consultation on the left to review messages and issue advisory guidance."
                />
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultationHistoryPage;