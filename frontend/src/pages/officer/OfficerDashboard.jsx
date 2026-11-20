import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';
import {
  Briefcase,
  MapPin,
  FlaskConical,
  HeartPulse,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({
    assignedFarms: [],
    pendingSoilTests: [],
    pendingHealthIssues: [],
    consultations: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOfficerData = async () => {
      try {
        setLoading(true);
        const [farmsRes, reviewsRes, consultRes] = await Promise.all([
          api.get('/officer/assigned-farms'),
          api.get('/officer/pending-reviews'),
          api.get('/officer/consultations')
        ]);

        setData({
          assignedFarms: farmsRes.data.data || [],
          pendingSoilTests: reviewsRes.data.data?.pendingSoilTests || [],
          pendingHealthIssues: reviewsRes.data.data?.pendingHealthIssues || [],
          consultations: consultRes.data.data || []
        });
      } catch (err) {
        console.error('Failed to load officer dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOfficerData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading agricultural extension workspace..." />;

  const { assignedFarms, pendingSoilTests, pendingHealthIssues, consultations } = data;

  return (
    <div className="space-y-6">
      {/* Officer Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 rounded-3xl p-6 lg:p-8 text-white shadow-lg shadow-blue-950/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-300 uppercase tracking-widest block">
            Agricultural Extension Services
          </span>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black mt-1 tracking-tight">
            Extension Desk • {user?.name}
          </h1>
          <p className="text-xs lg:text-sm text-blue-100/90 mt-1 max-w-xl">
            Certified Agronomic Surveillance & Soil Diagnostics for assigned agricultural holdings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/officer/soil-reviews">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-400 text-slate-950 font-extrabold shadow-md">
              <FlaskConical className="w-4 h-4 mr-1" /> Review Soil Tests ({pendingSoilTests.length})
            </Button>
          </Link>
          <Link to="/officer/health-reviews">
            <Button size="sm" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
              <HeartPulse className="w-4 h-4 mr-1 text-rose-300" /> Diagnose Issues ({pendingHealthIssues.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Farms"
          value={assignedFarms.length}
          unit="Holdings"
          subtitle="Monitored territory"
          icon={MapPin}
          color="blue"
        />
        <StatCard
          title="Pending Soil Reviews"
          value={pendingSoilTests.length}
          unit="Tests"
          subtitle="Awaiting laboratory validation"
          icon={FlaskConical}
          color="amber"
        />
        <StatCard
          title="Foliar Symptoms"
          value={pendingHealthIssues.length}
          unit="Incidents"
          subtitle="Awaiting clinical diagnosis"
          icon={HeartPulse}
          color="purple"
        />
        <StatCard
          title="Farmer Consultations"
          value={consultations.length}
          unit="Threads"
          subtitle="Active farmer discussions"
          icon={MessageSquare}
          color="emerald"
        />
      </div>

      {/* Pending Soil Reviews Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-blue-600" /> Submitted Soil Tests Pending Extension Certification
          </h3>
          <Link to="/officer/soil-reviews" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            View All Pending ({pendingSoilTests.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingSoilTests.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            All submitted soil test reports have been verified. No pending items in queue.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingSoilTests.slice(0, 3).map((test) => (
              <div
                key={test._id}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-sm font-bold text-slate-900">{test.farm?.name}</strong>
                    <span className="text-xs text-slate-500">• Plot {test.plot?.plotIdentifier}</span>
                    <Badge variant="blue" size="xs">{test.dataSource?.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Submitted by: <strong>{test.farmer?.name}</strong> ({test.farmer?.phone}) • Tested on {formatDate(test.testDate)}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Measured: pH {test.ph?.value || 'N/A'}, OC {test.organicCarbon?.value || 'N/A'}%, N {test.nitrogen?.value || 'N/A'} kg/ha
                  </p>
                </div>

                <Link to="/officer/soil-reviews">
                  <Button size="sm" variant="secondary" className="w-full sm:w-auto">
                    Certify Report
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Health Issues Section */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-rose-600" /> Farmer Reported Symptoms Requiring Agronomic Diagnosis
          </h3>
          <Link to="/officer/health-reviews" className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1">
            View All ({pendingHealthIssues.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingHealthIssues.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            No unresolved crop symptom reports in your assigned jurisdiction.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingHealthIssues.slice(0, 3).map((issue) => (
              <div
                key={issue._id}
                className="bg-white p-4 rounded-2xl border border-rose-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-rose-300 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-sm font-bold text-slate-900">{issue.cropCycle?.cropName}</strong>
                    <Badge variant="rose" size="xs">{issue.healthStatus?.replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Farmer: <strong>{issue.farmer?.name}</strong> • Observed on {formatDate(issue.observationDate)}
                  </p>
                  <p className="text-xs text-slate-700 mt-1 font-medium italic">
                    "{issue.growthObservation}"
                  </p>
                </div>

                <Link to="/officer/health-reviews">
                  <Button size="sm" className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700">
                    Issue Diagnosis
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
