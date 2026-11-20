import React, { useState, useEffect } from 'react';
import { 
  Activity, Search, Filter, RefreshCw, Clock, 
  User, Database, Terminal, ChevronDown, ChevronUp 
} from 'lucide-react';
import apiClient from '../../api/client';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [expandedLogId, setExpandedLogId] = useState(null);

  useEffect(() => {
    fetchAuditLogs();
  }, [page, actionFilter]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 25,
        ...(actionFilter && { action: actionFilter })
      };
      const res = await apiClient.get('/admin/audit-logs', { params });
      const rawData = res.data?.data;
      const logList = Array.isArray(rawData)
        ? rawData
        : (rawData?.items || res.data?.items || []);
      setLogs(logList);
      setTotalCount(res.data?.pagination?.total ?? rawData?.pagination?.total ?? logList.length);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedLogId(prev => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="w-7 h-7 text-emerald-600" />
            Immutable System Audit Logs
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Complete traceability of all data mutations, user authentications, and clinical verifications.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            className="text-xs font-medium border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="">All Actions ({totalCount})</option>
            <option value="USER_REGISTERED">USER_REGISTERED</option>
            <option value="USER_LOGGED_IN">USER_LOGGED_IN</option>
            <option value="SOIL_TEST_CREATED">SOIL_TEST_CREATED</option>
            <option value="SOIL_TEST_VERIFIED">SOIL_TEST_VERIFIED</option>
            <option value="CROP_HEALTH_DIAGNOSED">CROP_HEALTH_DIAGNOSED</option>
            <option value="OFFICER_APPROVED">OFFICER_APPROVED</option>
            <option value="OFFICER_REJECTED">OFFICER_REJECTED</option>
            <option value="USER_STATUS_UPDATED">USER_STATUS_UPDATED</option>
          </select>
          <Button variant="secondary" icon={RefreshCw} onClick={fetchAuditLogs}>
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="Querying audit trail database..." />
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No Audit Logs Found"
            description="No log entries matching the selected action filter."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 uppercase tracking-wider font-semibold bg-gray-50/50">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Actor</th>
                  <th className="py-2.5 px-3">Action Event</th>
                  <th className="py-2.5 px-3">Target Entity</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {logs.map((log) => {
                  const isExpanded = expandedLogId === log._id;
                  return (
                    <React.Fragment key={log._id}>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-3 text-gray-600 font-sans whitespace-nowrap">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <div className="font-semibold text-gray-900">{log.actor?.name || 'System Actor'}</div>
                          <div className="text-[10px] text-gray-500">{log.actor?.role || 'SYSTEM'}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-gray-700">
                          {log.targetEntity || '—'}
                        </td>
                        <td className="py-3 px-3 text-gray-500">
                          {log.ipAddress || '127.0.0.1'}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => toggleExpand(log._id)}
                            className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-emerald-600 hover:text-emerald-800 cursor-pointer"
                          >
                            {isExpanded ? 'Hide' : 'Inspect'}
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="bg-slate-900 text-emerald-400 p-4 rounded-b-lg">
                            <div className="flex items-center gap-2 text-slate-400 text-[11px] mb-2 font-mono">
                              <Terminal className="w-3.5 h-3.5" /> Event Payload Metadata
                            </div>
                            <pre className="text-[11px] overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
                              {JSON.stringify(log.details || {}, null, 2)}
                            </pre>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalCount > 25 && (
            <div className="flex items-center justify-between px-3 py-3 border-t border-gray-100 text-xs">
              <span className="text-gray-500 font-medium">
                Showing {logs.length} of {totalCount} audit events (Page {page} of {Math.ceil(totalCount / 25)})
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= Math.ceil(totalCount / 25)}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
    </div>
  );
};

export default AuditLogsPage;