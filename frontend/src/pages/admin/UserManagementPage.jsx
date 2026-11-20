import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, Shield, CheckCircle, 
  XCircle, AlertTriangle, RefreshCw, MoreVertical, Edit 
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

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Status Change Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [newStatus, setNewStatus] = useState('ACTIVE');
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 15,
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter && { status: statusFilter })
      };
      const res = await apiClient.get('/admin/users', { params });
      const rawData = res.data?.data;
      const userList = Array.isArray(rawData)
        ? rawData
        : (rawData?.items || res.data?.items || []);
      setUsers(userList);
      setTotalCount(res.data?.pagination?.total ?? rawData?.pagination?.total ?? userList.length);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleOpenStatusModal = (user) => {
    setSelectedUser(user);
    setNewStatus(user.status);
    setActionMessage(null);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setSubmitting(true);
      await apiClient.put(`/admin/users/${selectedUser._id}/status`, { status: newStatus });
      setActionMessage({ type: 'success', text: `User ${selectedUser.name} status updated to ${newStatus}.` });
      // Update locally
      setUsers(prev => prev.map(u => u._id === selectedUser._id ? { ...u, status: newStatus } : u));
      setSelectedUser(null);
    } catch (err) {
      console.error('Status update failed:', err);
      setActionMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update user status.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-7 h-7 text-emerald-600" />
            User Account Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Monitor and manage registered farmers, extension officers, and system administrators.
          </p>
        </div>
        <Button variant="secondary" icon={RefreshCw} onClick={fetchUsers}>
          Refresh
        </Button>
      </div>

      {actionMessage && (
        <AlertBanner
          type={actionMessage.type}
          message={actionMessage.text}
          onClose={() => setActionMessage(null)}
        />
      )}

      {/* Filter Toolbar */}
      <Card>
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
              className="w-full py-2 px-3 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none bg-white"
            >
              <option value="">All Roles</option>
              <option value="FARMER">Farmer</option>
              <option value="AGRICULTURAL_OFFICER">Agricultural Officer</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full py-2 px-3 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none bg-white"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="PENDING_APPROVAL">Pending Approval</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="DEACTIVATED">Deactivated</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full">
              Filter
            </Button>
          </div>
        </form>
      </Card>

      {/* Users Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" text="Loading registered accounts..." />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Users Found"
            description="No user records matched your current query parameters."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500 uppercase tracking-wider font-semibold">
                  <th className="pb-3 px-3">User Details</th>
                  <th className="pb-3 px-3">Role</th>
                  <th className="pb-3 px-3">Phone</th>
                  <th className="pb-3 px-3">Status</th>
                  <th className="pb-3 px-3">Joined Date</th>
                  <th className="pb-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50/70">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-gray-900">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={
                          user.role === 'ADMIN'
                            ? 'primary'
                            : user.role === 'AGRICULTURAL_OFFICER'
                            ? 'info'
                            : 'neutral'
                        }
                      >
                        {user.role.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-600">
                      {user.phone || '—'}
                    </td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={
                          user.status === 'ACTIVE'
                            ? 'success'
                            : user.status === 'PENDING_APPROVAL'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {user.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {user.role === 'ADMIN' ? (
                        <span className="text-xs text-gray-400 font-medium">Protected Admin</span>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Edit}
                          onClick={() => handleOpenStatusModal(user)}
                        >
                          Change Status
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalCount > 15 && (
            <div className="flex items-center justify-between px-3 py-3 border-t border-gray-100 text-xs">
              <span className="text-gray-500 font-medium">
                Showing {users.length} of {totalCount} users (Page {page} of {Math.ceil(totalCount / 15)})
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
                  disabled={page >= Math.ceil(totalCount / 15)}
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

      {/* Status Modification Modal */}
      {selectedUser && (
        <Modal
          isOpen={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title={`Modify Account Status: ${selectedUser.name}`}
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg text-xs text-gray-600 space-y-1">
              <div><strong>Email:</strong> {selectedUser.email}</div>
              <div><strong>Current Role:</strong> {selectedUser.role}</div>
              <div><strong>Current Status:</strong> {selectedUser.status}</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Select New Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full text-sm border border-gray-300 rounded-lg p-2.5 bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="ACTIVE">ACTIVE (Full Platform Access)</option>
                <option value="SUSPENDED">SUSPENDED (Temporary Hold)</option>
                <option value="DEACTIVATED">DEACTIVATED (Account Disabled)</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <Button variant="secondary" onClick={() => setSelectedUser(null)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Updating...' : 'Save Status'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default UserManagementPage;