import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { MapPin, User, Phone, Droplets, Layers } from 'lucide-react';

export default function AssignedFarmsPage() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssigned = async () => {
      try {
        setLoading(true);
        const res = await api.get('/officer/assigned-farms');
        setFarms(res.data.data || []);
      } catch (err) {
        console.error('Failed to load assigned farms:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssigned();
  }, []);

  if (loading) return <LoadingSpinner message="Loading assigned farms and plots..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Assigned Agricultural Holdings
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Registered farms and crop plots under your agricultural extension jurisdiction
        </p>
      </div>

      {farms.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No Farms Currently Assigned"
          description="Farms registered in your assigned district will appear here automatically for surveillance and agronomic reviews."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {farms.map((farm) => (
            <Card key={farm._id} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {farm.farmIdentifier}
                  </span>
                  <Badge variant="emerald" size="xs">{farm.status}</Badge>
                </div>

                <h3 className="font-extrabold text-base text-slate-900">{farm.name}</h3>

                <div className="mt-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
                  <p className="flex items-center gap-1.5 text-slate-700 font-bold">
                    <User className="w-3.5 h-3.5 text-slate-400" /> {farm.farmer?.name}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-500">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {farm.farmer?.phone}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {farm.location?.village}, {farm.location?.district}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-[10px] text-slate-400 block font-semibold">Total Area</span>
                    <strong className="text-slate-800">{farm.totalArea} {farm.areaUnit}</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <span className="text-[10px] text-slate-400 block font-semibold">Soil Type</span>
                    <strong className="text-slate-800 capitalize">{farm.primarySoilType?.toLowerCase()?.replace('_', ' ')}</strong>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                <span>Method: <strong>{farm.primaryIrrigationMethod}</strong></span>
                <span className="text-emerald-700 font-bold">Active Cadastre</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
