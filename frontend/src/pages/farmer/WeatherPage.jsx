import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import WeatherWidget from '../../components/agricultural/WeatherWidget';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Card from '../../components/common/Card';
import { CloudSun, MapPin, Compass, ShieldCheck } from 'lucide-react';

export default function WeatherPage() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFarms = async () => {
      try {
        setLoading(true);
        const res = await api.get('/farms');
        const f = res.data.data || [];
        setFarms(f);
        if (f.length > 0) setSelectedFarm(f[0]);
      } catch (err) {
        console.error('Error fetching farms for weather:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFarms();
  }, []);

  if (loading) return <LoadingSpinner message="Connecting to meteorological stations..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Agrometeorological Weather & Microclimate
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time atmospheric telemetry and 7-day agricultural forecasts powered by high-resolution Open-Meteo
          </p>
        </div>

        {farms.length > 1 && (
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500">Location:</label>
            <select
              value={selectedFarm?._id}
              onChange={(e) => {
                const found = farms.find((f) => f._id === e.target.value);
                setSelectedFarm(found);
              }}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 shadow-2xs"
            >
              {farms.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.location?.district})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Meteorological Widget */}
      <WeatherWidget
        coordinates={selectedFarm?.location?.coordinates}
        farmId={selectedFarm?._id}
      />

      {/* Agronomic Spraying & Irrigation Rules Guide */}
      <Card title="Agrometeorological Decision Thresholds" subtitle="Scientifically verified operational safety limits">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
            <h4 className="font-bold text-slate-800">Wind Speed Restrictions</h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Do not apply foliar sprays or broadcast nitrogen fertilizers when wind speed exceeds <strong>15 km/h</strong>. Optimal spray drift window is <strong>4 to 10 km/h</strong>.
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
            <h4 className="font-bold text-slate-800">Fungal Incubation Window</h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Relative humidity exceeding <strong>80%</strong> accompanied by temperatures between <strong>20°C and 28°C</strong> exponentially increases spore germination for rust and blast.
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
            <h4 className="font-bold text-slate-800">Heat Stress Management</h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              When temperatures exceed <strong>35°C</strong>, schedule drip irrigation during early morning or sunset to prevent rapid leaf scalding and evapotranspiration loss.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
