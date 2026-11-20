import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import FarmLocationPicker from '../../components/maps/FarmLocationPicker';
import { MapPin, Plus, ArrowRight, Layers, Droplets, Compass } from 'lucide-react';

export default function FarmsPage() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    totalArea: '',
    areaUnit: 'ACRES',
    primarySoilType: 'ALLUVIAL',
    primaryIrrigationMethod: 'DRIP',
    location: {
      address: '',
      village: '',
      district: '',
      state: 'Punjab',
      pincode: '',
      coordinates: { lat: 30.9010, lng: 75.8573 }
    }
  });

  const fetchFarms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/farms');
      setFarms(res.data.data || []);
    } catch (err) {
      console.error('Failed to load farms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const handleCoordinatesChange = (coords) => {
    setFormData((prev) => ({
      ...prev,
      location: { ...prev.location, coordinates: coords }
    }));
  };

  const handleCreateFarm = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/farms', formData);
      setIsModalOpen(false);
      fetchFarms();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating farm');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading registered farms..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Registered Farms & Agricultural Land
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your agricultural holdings, cadastral land plots, and geolocation boundaries
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
          Register New Farm
        </Button>
      </div>

      {farms.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No Agricultural Farms Registered"
          description="Register your first farm property to begin monitoring soil fertility, managing plots, and scheduling irrigation."
          actionLabel="Register New Farm"
          onAction={() => setIsModalOpen(true)}
          actionIcon={Plus}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {farms.map((farm) => (
            <Card key={farm._id} className="hover:border-emerald-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {farm.farmIdentifier}
                  </span>
                  <Badge variant={farm.status === 'ACTIVE' ? 'emerald' : 'slate'} size="xs">
                    {farm.status}
                  </Badge>
                </div>

                <h3 className="text-base font-extrabold text-slate-900">{farm.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {farm.location?.village}, {farm.location?.district}, {farm.location?.state}
                </p>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Area</span>
                    <span className="text-sm font-extrabold text-slate-800">
                      {farm.totalArea} {farm.areaUnit}
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Soil Type</span>
                    <span className="text-sm font-extrabold text-slate-800 capitalize truncate block">
                      {farm.primarySoilType?.toLowerCase()?.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  <span>Irrigation: <strong>{farm.primaryIrrigationMethod}</strong></span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100">
                <Link
                  to={`/farmer/farms/${farm._id}`}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors"
                >
                  <Layers className="w-4 h-4" /> Manage Plots & Coordinates <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Register New Farm */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Farm Land"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateFarm} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Farm Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Green Valley Agro Farm"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Area *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.totalArea}
                  onChange={(e) => setFormData({ ...formData, totalArea: e.target.value })}
                  placeholder="e.g. 5.5"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Unit
                </label>
                <select
                  value={formData.areaUnit}
                  onChange={(e) => setFormData({ ...formData, areaUnit: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                >
                  <option value="ACRES">Acres</option>
                  <option value="HECTARES">Hectares</option>
                  <option value="BIGHA">Bigha</option>
                  <option value="GUNTHA">Guntha</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Village *
              </label>
              <input
                type="text"
                required
                value={formData.location.village}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: { ...formData.location, village: e.target.value }
                  })
                }
                placeholder="Village name"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                District *
              </label>
              <input
                type="text"
                required
                value={formData.location.district}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: { ...formData.location, district: e.target.value }
                  })
                }
                placeholder="District"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                State *
              </label>
              <input
                type="text"
                required
                value={formData.location.state}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: { ...formData.location, state: e.target.value }
                  })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Primary Soil Type *
              </label>
              <select
                value={formData.primarySoilType}
                onChange={(e) => setFormData({ ...formData, primarySoilType: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="ALLUVIAL">Alluvial Soil</option>
                <option value="BLACK">Black Cotton Soil</option>
                <option value="RED">Red Soil</option>
                <option value="LATERITE">Laterite Soil</option>
                <option value="SANDY_LOAM">Sandy Loam</option>
                <option value="CLAY_LOAM">Clay Loam</option>
                <option value="SILT_LOAM">Silt Loam</option>
                <option value="SALINE">Saline Soil</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Primary Irrigation Method
              </label>
              <select
                value={formData.primaryIrrigationMethod}
                onChange={(e) => setFormData({ ...formData, primaryIrrigationMethod: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="DRIP">Drip Irrigation</option>
                <option value="SPRINKLER">Sprinkler System</option>
                <option value="FLOOD">Flood / Basin</option>
                <option value="FURROW">Furrow Irrigation</option>
              </select>
            </div>
          </div>

          {/* Interactive GIS Location Map Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
              Select Geolocation on Map *
            </label>
            <FarmLocationPicker
              initialCoords={formData.location.coordinates}
              onChange={handleCoordinatesChange}
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Register Farm & Auto-Create Main Plot
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
