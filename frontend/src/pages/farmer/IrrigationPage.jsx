import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import IrrigationTrendChart from '../../components/charts/IrrigationTrendChart';
import { formatDate, formatNumber } from '../../utils/formatters';
import { Droplets, Plus, Clock, Gauge, Waves } from 'lucide-react';

export default function IrrigationPage() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    plotId: '',
    date: new Date().toISOString().split('T')[0],
    time: '07:00 AM',
    waterQuantity: '',
    waterQuantityUnit: 'LITERS',
    irrigationMethod: 'DRIP',
    waterSource: 'BOREWELL',
    durationMinutes: 60,
    soilMoistureBeforePercent: '',
    soilMoistureAfterPercent: '',
    notes: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsRes, analyticsRes, farmsRes] = await Promise.all([
        api.get('/irrigation'),
        api.get('/irrigation/analytics'),
        api.get('/farms')
      ]);

      setRecords(logsRes.data.data || []);
      setAnalytics(analyticsRes.data.data || null);

      const f = farmsRes.data.data || [];
      if (f.length > 0) {
        const plotsRes = await api.get(`/plots/farm/${f[0]._id}`);
        const p = plotsRes.data.data || [];
        setPlots(p);
        if (p.length > 0) setFormData((prev) => ({ ...prev, plotId: p[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load irrigation data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogIrrigation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/irrigation', formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error logging irrigation event');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Calculating irrigation and water consumption analytics..." />;

  // Format method breakdown for chart
  const chartData = analytics?.breakdownByMethod
    ? Object.keys(analytics.breakdownByMethod).map((method) => ({
        method,
        liters: analytics.breakdownByMethod[method] * 50000 // normalized volume approximation
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Irrigation Tracking & Water Consumption
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Monitor water volume application, avoid root-zone moisture stress, and track method efficiency
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
          Log Irrigation Event
        </Button>
      </div>

      {/* Consumption KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Water Applied"
          value={formatNumber(analytics?.totalLiters || 0, 0)}
          unit="Liters"
          subtitle={`${analytics?.totalEvents || 0} Irrigation Events`}
          icon={Droplets}
          color="blue"
        />
        <StatCard
          title="Volume in Cubic Meters"
          value={analytics?.totalCubicMeters || 0}
          unit="m³"
          subtitle="Equates to 1,000 Liters per m³"
          icon={Waves}
          color="emerald"
        />
        <StatCard
          title="Field Depth (Acre-Inches)"
          value={analytics?.totalAcreInches || 0}
          unit="ac-in"
          subtitle="Acre-inch equivalent depth"
          icon={Gauge}
          color="amber"
        />
      </div>

      {/* Irrigation History Table */}
      {records.length === 0 ? (
        <EmptyState
          icon={Droplets}
          title="No Irrigation Events Logged"
          description="Log scheduled water applications to monitor volumetric efficiency and prevent over-irrigation or root hypoxia."
          actionLabel="Log First Irrigation"
          onAction={() => setIsModalOpen(true)}
          actionIcon={Plus}
        />
      ) : (
        <Card title="Irrigation Event Audit Log" subtitle="Timestamped water delivery records by plot">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Plot & Crop</th>
                  <th className="py-3 px-4">Applied Volume</th>
                  <th className="py-3 px-4">Method & Source</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Soil Moisture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {records.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="block text-slate-900">{formatDate(rec.date)}</strong>
                      <span className="text-[11px] text-slate-400">{rec.time || 'Morning'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <strong className="block text-slate-900">{rec.plot?.plotName || 'Plot'}</strong>
                      <span className="text-[11px] text-emerald-700 font-bold">
                        {rec.cropCycle?.cropName ? `${rec.cropCycle.cropName} (${rec.cropCycle.currentGrowthStage})` : 'Fallow Plot'}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-slate-900 text-sm">{formatNumber(rec.waterQuantity, 0)}</strong>{' '}
                      <span className="text-[11px] text-slate-500 font-semibold">{rec.waterQuantityUnit}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                        {rec.irrigationMethod}
                      </span>
                      <span className="block text-[11px] text-slate-400 mt-0.5">{rec.waterSource}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 inline text-slate-400 mr-1" />
                      {rec.durationMinutes} mins
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {rec.soilMoistureBeforePercent != null ? (
                        <span>
                          {rec.soilMoistureBeforePercent}% &rarr; <strong>{rec.soilMoistureAfterPercent}%</strong>
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Not measured</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal: Log Irrigation */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Document Irrigation Water Event"
      >
        <form onSubmit={handleLogIrrigation} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Select Land Plot *
              </label>
              <select
                required
                value={formData.plotId}
                onChange={(e) => setFormData({ ...formData, plotId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                {plots.map((p) => (
                  <option key={p._id} value={p._id}>{p.plotName} ({p.area} {p.areaUnit})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Time
                </label>
                <input
                  type="text"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="07:00 AM"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  step="100"
                  min="1"
                  required
                  value={formData.waterQuantity}
                  onChange={(e) => setFormData({ ...formData, waterQuantity: e.target.value })}
                  placeholder="e.g. 140000"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Unit
                </label>
                <select
                  value={formData.waterQuantityUnit}
                  onChange={(e) => setFormData({ ...formData, waterQuantityUnit: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="LITERS">Liters</option>
                  <option value="M3">Cubic Meters (m³)</option>
                  <option value="ACRE_INCHES">Acre-Inches</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min="1"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Irrigation Method *
              </label>
              <select
                value={formData.irrigationMethod}
                onChange={(e) => setFormData({ ...formData, irrigationMethod: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="DRIP">Drip Irrigation (High Efficiency)</option>
                <option value="SPRINKLER">Sprinkler System</option>
                <option value="FLOOD">Flood / Basin</option>
                <option value="FURROW">Furrow Irrigation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Water Source *
              </label>
              <select
                value={formData.waterSource}
                onChange={(e) => setFormData({ ...formData, waterSource: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="BOREWELL">Deep Borewell</option>
                <option value="CANAL">Canal Supply</option>
                <option value="OPEN_WELL">Open Well</option>
                <option value="FARM_POND">Farm Pond / Rainwater Harvesting</option>
                <option value="RIVER">River Lift</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Document Irrigation Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
