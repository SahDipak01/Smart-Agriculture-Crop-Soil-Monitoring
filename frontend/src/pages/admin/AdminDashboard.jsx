import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, ShieldCheck, MapPin, Layers, FlaskConical, Sprout, 
  Activity, ArrowRight, UserCheck, AlertTriangle, FileText, Database
} from 'lucide-react';
import apiClient from '../../api/client';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import { formatDate } from '../../utils/formatters';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/dashboard-stats');
      setStats(res.data?.data || null);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      setError('Unable to load administrative telemetry.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Aggregating platform telemetry & database records..." />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <AlertBanner
        type="error"
        title="Administrative Dashboard Error"
        message={error || 'Could not fetch platform statistics.'}
      />
    );
  }

  const {
    totalFarmers,
    totalOfficers,
    activeOfficers,
    pendingOfficerApprovals,
    totalFarms,
    totalPlots,
    totalSoilTests,
    activeCropCycles,
    totalMonitoredAcres,
    soilDistribution = {},
    recentUsers = [],
    recentActivity = []
  } = stats;

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-linear-to-r from-slate-900 to-slate-800 p-6 rounded-2xl text-white shadow-md">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            Central Administration Console
          </div>
          <h1 className="text-2xl font-bold">Platform Overview & Diagnostics</h1>
          <p className="text-slate-300 text-sm mt-0.5">
            Real-time database records across registered farms, agricultural officers, and soil archives.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingOfficerApprovals > 0 && (
            <Link to="/admin/officer-approvals">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-lg text-xs shadow-xs transition-colors">
                <AlertTriangle className="w-4 h-4" />
                {pendingOfficerApprovals} Pending Approval{pendingOfficerApprovals > 1 ? 's' : ''}
              </span>
            </Link>
          )}
          <Link to="/admin/standards">
            <Button variant="secondary" size="sm" icon={Database}>
              Standards
            </Button>
          </Link>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Registered Farmers"
          value={totalFarmers}
          icon={Users}
          description="Active agricultural producers"
        />
        <StatCard
          title="Extension Officers"
          value={`${activeOfficers} / ${totalOfficers}`}
          icon={UserCheck}
          description={`${pendingOfficerApprovals} pending administrative approval`}
        />
        <StatCard
          title="Farms & Plots"
          value={`${totalFarms} / ${totalPlots}`}
          icon={MapPin}
          description={`${totalMonitoredAcres} Total Monitored Acres`}
        />
        <StatCard
          title="Soil Tests & Cycles"
          value={`${totalSoilTests} / ${activeCropCycles}`}
          icon={FlaskConical}
          description="Laboratory records & active crops"
        />
      </div>

      {/* Main Grid: Soil Distribution & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Soil Distribution & Agricultural Standards */}
        <div className="lg:col-span-5 space-y-6">
          <Card title="Registered Soil Type Distribution" icon={Layers}>
            <div className="space-y-3">
              {Object.keys(soilDistribution).length === 0 ? (
                <p className="text-xs text-gray-500 py-4 text-center">No farm plots recorded yet.</p>
              ) : (
                Object.entries(soilDistribution).map(([soilType, count]) => {
                  const percent = totalFarms > 0 ? Math.round((count / totalFarms) * 100) : 0;
                  return (
                    <div key={soilType} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-gray-700">
                        <span>{soilType.replace(/_/g, ' ')}</span>
                        <span className="text-gray-500">{count} farm{count > 1 ? 's' : ''} ({percent}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center text-xs">
              <span className="text-gray-500">Benchmark: ICAR Soil Science Protocols</span>
              <Link to="/admin/standards" className="text-emerald-600 hover:text-emerald-700 font-semibold inline-flex items-center gap-1">
                View Standards <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>

          {/* Quick Management Shortcuts */}
          <Card title="System Management Shortcuts" icon={FileText}>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/admin/users"
                className="p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors block text-left"
              >
                <Users className="w-5 h-5 text-emerald-600 mb-1" />
                <div className="text-xs font-bold text-gray-900">User Directory</div>
                <div className="text-[11px] text-gray-500">Suspend/Activate accounts</div>
              </Link>
              <Link
                to="/admin/officer-approvals"
                className="p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors block text-left"
              >
                <ShieldCheck className="w-5 h-5 text-emerald-600 mb-1" />
                <div className="text-xs font-bold text-gray-900">Officer Verification</div>
                <div className="text-[11px] text-gray-500">Review government IDs</div>
              </Link>
              <Link
                to="/admin/standards"
                className="p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors block text-left"
              >
                <Database className="w-5 h-5 text-emerald-600 mb-1" />
                <div className="text-xs font-bold text-gray-900">Agronomic Rules</div>
                <div className="text-[11px] text-gray-500">ICAR & FCO fertilizer specs</div>
              </Link>
              <Link
                to="/admin/audit-logs"
                className="p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors block text-left"
              >
                <Activity className="w-5 h-5 text-emerald-600 mb-1" />
                <div className="text-xs font-bold text-gray-900">Audit Logs</div>
                <div className="text-[11px] text-gray-500">Immutable change trail</div>
              </Link>
            </div>
          </Card>
        </div>

        {/* Right: Recent Users & Recent Audit Activity */}
        <div className="lg:col-span-7 space-y-6">
          <Card
            title="Recently Registered Accounts"
            icon={Users}
            action={
              <Link to="/admin/users" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                View All Users
              </Link>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase tracking-wider font-semibold">
                    <th className="pb-2">User</th>
                    <th className="pb-2">Role</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50/70">
                      <td className="py-2.5">
                        <div className="font-semibold text-gray-900">{u.name}</div>
                        <div className="text-[11px] text-gray-500">{u.email}</div>
                      </td>
                      <td className="py-2.5">
                        <Badge
                          variant={
                            u.role === 'ADMIN'
                              ? 'primary'
                              : u.role === 'AGRICULTURAL_OFFICER'
                              ? 'info'
                              : 'neutral'
                          }
                        >
                          {u.role.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-2.5">
                        <Badge
                          variant={
                            u.status === 'ACTIVE'
                              ? 'success'
                              : u.status === 'PENDING_APPROVAL'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {u.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-gray-500">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card
            title="Real-Time System Audit Trail"
            icon={Activity}
            action={
              <Link to="/admin/audit-logs" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                Full Audit History
              </Link>
            }
          >
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {recentActivity.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-4">No audit events logged yet.</p>
              ) : (
                recentActivity.map((log) => (
                  <div key={log._id} className="flex items-start gap-3 p-2.5 rounded-lg bg-gray-50 text-xs">
                    <div className="mt-0.5 w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="font-bold text-gray-800">{log.action}</span>
                        <span className="text-[11px] text-gray-400">{formatDate(log.createdAt)}</span>
                      </div>
                      <p className="text-gray-600 text-[11px]">
                        Actor: <strong className="text-gray-800">{log.actor?.name || 'System / Guest'}</strong> ({log.actor?.role || 'SYSTEM'})
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;