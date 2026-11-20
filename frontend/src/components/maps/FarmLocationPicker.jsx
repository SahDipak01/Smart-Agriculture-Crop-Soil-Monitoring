import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix standard Leaflet marker icon issue in Vite bundlers
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    }
  });

  return position === null ? null : (
    <Marker
      position={position}
      icon={customMarkerIcon}
      draggable={true}
      eventHandlers={{
        dragend(e) {
          setPosition(e.target.getLatLng());
        }
      }}
    />
  );
}

export default function FarmLocationPicker({ initialCoords, onChange }) {
  const [position, setPosition] = useState(() => {
    if (initialCoords && initialCoords.lat && initialCoords.lng) {
      return { lat: Number(initialCoords.lat), lng: Number(initialCoords.lng) };
    }
    // Default to central agricultural region (e.g. Punjab, India: 30.9010, 75.8573)
    return { lat: 30.9010, lng: 75.8573 };
  });

  useEffect(() => {
    if (position && onChange) {
      onChange({
        lat: parseFloat(position.lat.toFixed(6)),
        lng: parseFloat(position.lng.toFixed(6))
      });
    }
  }, [position, onChange]);

  return (
    <div className="space-y-2">
      <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-300 relative shadow-inner">
        <MapContainer
          center={[position.lat, position.lng]}
          zoom={12}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} />
        </MapContainer>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
        <span>Click on the map or drag the marker to pinpoint exact farm land coordinates.</span>
        <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
          {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
        </span>
      </div>
    </div>
  );
}
