import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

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

export default function FarmLocationMap({ coordinates, farmName, village, district }) {
  const lat = Number(coordinates?.lat ?? coordinates?.latitude);
  const lng = Number(coordinates?.lng ?? coordinates?.longitude);

  if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center bg-slate-100 rounded-2xl text-slate-400 text-xs border border-dashed border-slate-300 gap-1.5 p-4 text-center">
        <span className="font-semibold text-slate-600">Geolocation Map Preview</span>
        <span>GPS Coordinates not yet pinned for this farm.</span>
      </div>
    );
  }

  const center = [lat, lng];

  return (
    <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner relative">
      <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="h-full w-full">
        <MapResizer />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={center} icon={customMarkerIcon}>
          <Popup>
            <div className="text-xs p-1">
              <strong className="block text-slate-900 font-bold">{farmName || 'Farm Plot'}</strong>
              <span className="text-slate-500">{[village, district].filter(Boolean).join(', ') || 'India'}</span>
              <span className="block mt-1 text-[11px] font-mono text-emerald-700 font-semibold">
                {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
              </span>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}