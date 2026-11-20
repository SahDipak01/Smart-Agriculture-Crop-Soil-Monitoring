import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, MapPin } from 'lucide-react';

// Fix standard Leaflet marker icon issue in Vite bundlers
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }, [map]);
  return null;
}

function LocationMarker({ position, onPositionChange }) {
  const map = useMap();

  useMapEvents({
    click(e) {
      onPositionChange(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    }
  });

  return position === null ? null : (
    <Marker
      position={position}
      icon={customMarkerIcon}
      draggable={true}
      eventHandlers={{
        dragend(e) {
          onPositionChange(e.target.getLatLng());
        }
      }}
    />
  );
}

export default function FarmLocationPicker({ initialCoords, onChange }) {
  const [position, setPosition] = useState(() => {
    const lat = Number(initialCoords?.lat ?? initialCoords?.latitude);
    const lng = Number(initialCoords?.lng ?? initialCoords?.longitude);
    if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
      return { lat, lng };
    }
    // Default to Punjab/North agricultural belt: 30.9010, 75.8573
    return { lat: 30.9010, lng: 75.8573 };
  });

  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const mapRef = useRef(null);

  const handlePositionUpdate = (latlng) => {
    const newPos = {
      lat: parseFloat(Number(latlng.lat).toFixed(6)),
      lng: parseFloat(Number(latlng.lng).toFixed(6))
    };
    setPosition(newPos);
    if (onChange) {
      onChange(newPos);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    setLocError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: parseFloat(pos.coords.latitude.toFixed(6)),
          lng: parseFloat(pos.coords.longitude.toFixed(6))
        };
        setPosition(coords);
        if (onChange) onChange(coords);
        if (mapRef.current) {
          mapRef.current.flyTo([coords.lat, coords.lng], 14);
        }
        setLocating(false);
      },
      (err) => {
        setLocError('Unable to retrieve location. Please check browser permissions or click map manually.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          Click on map or drag marker to set coordinates
        </span>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-xl transition-colors cursor-pointer"
        >
          <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Detecting GPS...' : 'Use My GPS Location'}
        </button>
      </div>

      {locError && (
        <p className="text-[11px] text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
          {locError}
        </p>
      )}

      <div className="h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-slate-300 relative shadow-inner">
        <MapContainer
          ref={mapRef}
          center={[position.lat, position.lng]}
          zoom={12}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <MapResizer />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} onPositionChange={handlePositionUpdate} />
        </MapContainer>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
        <span>Selected Coordinates:</span>
        <span className="font-mono font-bold text-slate-800 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 shadow-2xs">
          {position.lat.toFixed(5)}° N, {position.lng.toFixed(5)}° E
        </span>
      </div>
    </div>
  );
}