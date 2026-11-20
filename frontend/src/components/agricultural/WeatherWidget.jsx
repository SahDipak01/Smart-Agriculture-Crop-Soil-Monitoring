import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSun,
  Wind,
  Droplets,
  Thermometer,
  AlertTriangle,
  Info,
  Calendar
} from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';

export default function WeatherWidget({ coordinates, farmId }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        let url = '/weather';
        if (farmId) {
          url += `?farmId=${farmId}`;
        } else if (coordinates?.lat && coordinates?.lng) {
          url += `?lat=${coordinates.lat}&lng=${coordinates.lng}`;
        } else {
          // Default to Ludhiana agricultural belt if none passed
          url += `?lat=30.9010&lng=75.8573`;
        }

        const res = await api.get(url);
        setWeather(res.data.data);
      } catch (err) {
        setError('Weather information could not be retrieved.');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [coordinates?.lat, coordinates?.lng, farmId]);

  if (loading) {
    return <LoadingSpinner message="Fetching meteorological advisory..." />;
  }

  if (error || !weather?.available) {
    return (
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
        <CloudSun className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="font-bold text-slate-700">Weather Service Offline</p>
        <p className="mt-1 max-w-sm mx-auto">{weather?.message || error || 'External meteorological data unavailable.'}</p>
      </div>
    );
  }

  const { current, forecast, agronomicAdvisories, source } = weather;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
      {/* Current Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 shadow-2xs">
            <Sun className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {current.temperatureC}°C
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Feels like {current.feelsLikeC}°C
              </span>
            </div>
            <p className="text-xs font-bold text-slate-700 capitalize mt-0.5">
              {current.weatherCondition}
            </p>
          </div>
        </div>

        {/* Current Metrics Strip */}
        <div className="grid grid-cols-3 gap-4 text-center sm:text-right">
          <div>
            <div className="flex items-center gap-1 text-slate-400 justify-center sm:justify-end text-[11px]">
              <Droplets className="w-3.5 h-3.5 text-blue-500" /> Humidity
            </div>
            <span className="font-extrabold text-sm text-slate-800">
              {current.relativeHumidityPercent}%
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1 text-slate-400 justify-center sm:justify-end text-[11px]">
              <Wind className="w-3.5 h-3.5 text-slate-500" /> Wind
            </div>
            <span className="font-extrabold text-sm text-slate-800">
              {current.windSpeedKmh} km/h
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1 text-slate-400 justify-center sm:justify-end text-[11px]">
              <CloudRain className="w-3.5 h-3.5 text-cyan-500" /> Precip
            </div>
            <span className="font-extrabold text-sm text-slate-800">
              {current.precipitationMm} mm
            </span>
          </div>
        </div>
      </div>

      {/* Agrometeorological Advisories */}
      {agronomicAdvisories?.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Microclimatic Farm Advisories
          </h4>
          <div className="space-y-2">
            {agronomicAdvisories.map((adv, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                  adv.severity === 'HIGH'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : adv.severity === 'WARNING'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold">{adv.title}</h5>
                  <p className="mt-0.5 leading-relaxed opacity-90">{adv.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7-Day Forecast Row */}
      {forecast?.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-400" /> 7-Day Agrometeorological Forecast
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {forecast.map((day, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs"
              >
                <span className="text-[10px] font-bold text-slate-400 block">
                  {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}
                </span>
                <span className="font-extrabold text-slate-800 block mt-1">
                  {Math.round(day.maxTemp)}° / {Math.round(day.minTemp)}°
                </span>
                <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">
                  {day.rainProbabilityPercent}% rain
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-400 italic text-right">
        Live data source: {source}
      </p>
    </div>
  );
}
