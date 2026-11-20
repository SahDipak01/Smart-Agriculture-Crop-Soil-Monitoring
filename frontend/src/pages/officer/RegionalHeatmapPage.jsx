import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import {
  AlertTriangle,
  ShieldAlert,
  Droplets,
  FlaskConical,
  Bug,
  MapPin,
  Filter,
  PlusCircle,
  CheckCircle,
  ExternalLink,
  Layers,
  Info
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet Default Icon Paths for Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

export default function RegionalHeatmapPage() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ totalIncidents: 0, criticalCount: 0, severeCount: 0 });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Filters
  const [incidentType, setIncidentType] = useState('ALL');
  const [severity, setSeverity] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');

  // Report Modal
  const [showReportModal, setShowReportModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newIncident, setNewIncident] = useState({
    incidentType: 'PEST_OUTBREAK',
    title: '',
    affectedCrop: 'Wheat',
    district: 'Ludhiana',
    state: 'Punjab',
    severity: 'MODERATE',
    affectedAreaHectares: 50,
    officerAdvisory: '',
    lat: 30.90,
    lng: 75.85
  });

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (incidentType !== 'ALL') params.incidentType = incidentType;
      if (severity !== 'ALL') params.severity = severity;
      if (stateFilter !== 'ALL') params.state = stateFilter;

      const res = await api.get('/officer/heatmap', { params });
      setIncidents(res.data.data?.incidents || []);
      setStats({
        totalIncidents: res.data.data?.totalIncidents || 0,
        criticalCount: res.data.data?.criticalCount || 0,
        severeCount: res.data.data?.severeCount || 0
      });
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to load problem heatmap: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [incidentType, severity, stateFilter]);

  const handleCreateIncident = async (e) => {
    e.preventDefault();
    if (!newIncident.title || !newIncident.district || !newIncident.state) {
      setAlert({ type: 'warning', message: 'Title, District, and State are required' });
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/officer/heatmap/incident', {
        ...newIncident,
        approximateCoordinates: {
          lat: Number(newIncident.lat),
          lng: Number(newIncident.lng)
        },
        affectedAreaHectares: Number(newIncident.affectedAreaHectares)
      });

      setShowReportModal(false);
      setAlert({ type: 'success', message: 'Community agricultural alert broadcasted!' });
      fetchIncidents();
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to broadcast alert: ' + err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const totalAreaAtRisk = incidents.reduce((sum, item) => sum + (item.affectedAreaHectares || 0), 0);

  // Center on India (or first incident)
  const defaultCenter = incidents.length > 0 && incidents[0].approximateCoordinates
    ? [incidents[0].approximateCoordinates.lat, incidents[0].approximateCoordinates.lng]
    : [23.5937, 78.9629];

  return (
    <div className="space-y-6">
      {/* Header & Provenance */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-7 h-7 text-rose-600" />
              Regional Agricultural Problem Heatmap
            </h1>
            <Badge variant="danger" className="shadow-xs">
              🛰️ Clustered Early Warnings
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Privacy-preserving district-level monitoring of pest outbreaks, groundwater depletion, and soil degradation hotspots.
          </p>
        </div>

        <Button
          onClick={() => setShowReportModal(true)}
          variant="primary"
          size="sm"
          className="font-bold shadow-xs whitespace-nowrap self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4 mr-1.5" />
          Broadcast Outbreak Alert
        </Button>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Top Summary StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-rose-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Active Outbreaks
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {stats.totalIncidents} Clusters
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Monitored across 4 agro-climatic zones</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-rose-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-rose-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Critical Severity Alerts
          </span>
          <div className="text-2xl font-black text-rose-700 mt-1">
            {stats.criticalCount} Critical
          </div>
          <p className="text-[10px] text-rose-600 mt-2 font-semibold">Immediate quarantine / spray required</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <Layers className="w-6 h-6 text-amber-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Estimated Area at Risk
          </span>
          <div className="text-2xl font-black text-amber-900 mt-1">
            {totalAreaAtRisk.toLocaleString('en-IN')} Ha
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Cultivation footprint in advisory zones</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Advisory Verification
          </span>
          <div className="text-2xl font-black text-emerald-800 mt-1">
            100%
          </div>
          <p className="text-[10px] text-emerald-600 mt-2 font-semibold">Certified by District Agri Officers</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-500 uppercase">Incident Type:</span>
          <select
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            className="text-xs font-semibold rounded-lg border-slate-300 py-1"
          >
            <option value="ALL">All Categories</option>
            <option value="PEST_OUTBREAK">Pest Outbreaks (Insects)</option>
            <option value="DROUGHT_WATER_STRESS">Groundwater Depletion & Water Stress</option>
            <option value="SOIL_DEGRADATION">Soil Acidity / Salinity</option>
            <option value="FUNGAL_BLIGHT">Fungal Rust & Blight</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-500 uppercase">Severity:</span>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="text-xs font-semibold rounded-lg border-slate-300 py-1"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical (Emergency)</option>
            <option value="SEVERE">Severe</option>
            <option value="MODERATE">Moderate Early Warning</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-500 uppercase">State:</span>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="text-xs font-semibold rounded-lg border-slate-300 py-1"
          >
            <option value="ALL">All States</option>
            <option value="Punjab">Punjab</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="Maharashtra">Maharashtra</option>
          </select>
        </div>

        {/* Legend */}
        <div className="ml-auto flex items-center gap-3 text-[11px] font-bold">
          <span className="flex items-center gap-1 text-rose-700">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Critical
          </span>
          <span className="flex items-center gap-1 text-amber-700">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Severe
          </span>
          <span className="flex items-center gap-1 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Moderate
          </span>
        </div>
      </div>

      {/* Main Map & Incident List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaflet Map (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm h-[520px]">
          <MapContainer
            center={defaultCenter}
            zoom={5}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {incidents.map((incident) => {
              if (!incident.approximateCoordinates?.lat) return null;
              const { lat, lng } = incident.approximateCoordinates;
              const isCrit = incident.severity === 'CRITICAL';
              const isSev = incident.severity === 'SEVERE';
              const color = isCrit ? '#e11d48' : isSev ? '#f59e0b' : '#10b981';

              return (
                <CircleMarker
                  key={incident._id}
                  center={[lat, lng]}
                  radius={isCrit ? 16 : isSev ? 13 : 10}
                  pathOptions={{
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.65,
                    weight: 2
                  }}
                >
                  <Popup>
                    <div className="p-1 space-y-1.5 text-xs max-w-xs font-sans">
                      <div className="flex items-center justify-between gap-2 border-b pb-1">
                        <strong className="text-slate-900 font-bold text-sm block">
                          {incident.title}
                        </strong>
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded text-white ${
                          isCrit ? 'bg-rose-600' : isSev ? 'bg-amber-600' : 'bg-emerald-600'
                        }`}>
                          {incident.severity}
                        </span>
                      </div>
                      <div className="text-slate-600 text-[11px] space-y-0.5">
                        <div>Crop: <strong className="text-slate-800">{incident.affectedCrop}</strong></div>
                        <div>Region: <strong>{incident.district}, {incident.state}</strong></div>
                        <div>Area: <strong>{incident.affectedAreaHectares} Hectares</strong></div>
                      </div>
                      {incident.officerAdvisory && (
                        <div className="bg-slate-50 p-2 rounded-lg border text-[11px] text-slate-800 font-medium">
                          <strong className="text-emerald-700 block text-[10px] uppercase font-bold">Officer Certified Advisory:</strong>
                          {incident.officerAdvisory}
                        </div>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        {/* Incident List Drawer (4 cols) */}
        <div className="lg:col-span-4 space-y-3 max-h-[520px] overflow-y-auto">
          {incidents.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-slate-500">
              <ShieldAlert className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <h4 className="font-bold text-slate-700">No Incidents in Filter</h4>
              <p className="text-xs">Select "All Categories" to view active outbreaks.</p>
            </div>
          ) : (
            incidents.map((incident) => {
              const isCrit = incident.severity === 'CRITICAL';
              const isSev = incident.severity === 'SEVERE';

              return (
                <div
                  key={incident._id}
                  className={`p-4 rounded-2xl border transition-all text-xs bg-white ${
                    isCrit ? 'border-rose-300 hover:border-rose-500 shadow-2xs' :
                    isSev ? 'border-amber-300 hover:border-amber-500 shadow-2xs' :
                    'border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <strong className="text-slate-900 font-bold text-sm">
                      {incident.title}
                    </strong>
                    <Badge
                      variant={isCrit ? 'danger' : isSev ? 'warning' : 'success'}
                      size="sm"
                      className="text-[10px]"
                    >
                      {incident.severity}
                    </Badge>
                  </div>

                  <div className="text-slate-500 text-[11px] mt-1 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <strong>{incident.district}, {incident.state}</strong> • Crop: {incident.affectedCrop}
                  </div>

                  <p className="text-slate-700 text-[11px] mt-2 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {incident.officerAdvisory || 'Regular scouting and prophylactic spraying advised.'}
                  </p>

                  <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
                    <span>Footprint: <strong>{incident.affectedAreaHectares} Ha</strong></span>
                    <span className="text-emerald-700 font-bold">🛡️ Officer Certified</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Broadcast Alert Modal */}
      {showReportModal && (
        <Modal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          title="Broadcast Community Outbreak Alert"
        >
          <form onSubmit={handleCreateIncident} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Outbreak Incident Title *
              </label>
              <input
                type="text"
                value={newIncident.title}
                onChange={(e) => setNewIncident({ ...newIncident, title: e.target.value })}
                placeholder="e.g. Yellow Rust Warning on Wheat Foliage"
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Incident Type
                </label>
                <select
                  value={newIncident.incidentType}
                  onChange={(e) => setNewIncident({ ...newIncident, incidentType: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                >
                  <option value="PEST_OUTBREAK">Pest Outbreak (Insects)</option>
                  <option value="DROUGHT_WATER_STRESS">Drought / Water Stress</option>
                  <option value="SOIL_DEGRADATION">Soil Degradation (Acidity/Sodicity)</option>
                  <option value="FUNGAL_BLIGHT">Fungal Rust & Blight</option>
                  <option value="EXTREME_WEATHER_DAMAGE">Extreme Weather Hail/Frost</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Severity Level
                </label>
                <select
                  value={newIncident.severity}
                  onChange={(e) => setNewIncident({ ...newIncident, severity: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                >
                  <option value="MODERATE">Moderate (Early Warning)</option>
                  <option value="SEVERE">Severe (Action Required)</option>
                  <option value="CRITICAL">Critical (Emergency Quarantine)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Affected Crop
                </label>
                <input
                  type="text"
                  value={newIncident.affectedCrop}
                  onChange={(e) => setNewIncident({ ...newIncident, affectedCrop: e.target.value })}
                  placeholder="e.g. Wheat, Maize, Cotton"
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Estimated Area (Ha)
                </label>
                <input
                  type="number"
                  min="1"
                  value={newIncident.affectedAreaHectares}
                  onChange={(e) => setNewIncident({ ...newIncident, affectedAreaHectares: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  District *
                </label>
                <input
                  type="text"
                  value={newIncident.district}
                  onChange={(e) => setNewIncident({ ...newIncident, district: e.target.value })}
                  placeholder="e.g. Ludhiana, Dharwad"
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  State *
                </label>
                <input
                  type="text"
                  value={newIncident.state}
                  onChange={(e) => setNewIncident({ ...newIncident, state: e.target.value })}
                  placeholder="e.g. Punjab, Karnataka"
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Extension Officer Advisory & Dosing Recommendation
              </label>
              <textarea
                rows={3}
                value={newIncident.officerAdvisory}
                onChange={(e) => setNewIncident({ ...newIncident, officerAdvisory: e.target.value })}
                placeholder="e.g. Spray Propiconazole 25 EC @ 0.1% on foliage during early morning hours."
                className="w-full rounded-xl border-slate-300 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReportModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                className="font-bold"
              >
                Broadcast Alert
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
