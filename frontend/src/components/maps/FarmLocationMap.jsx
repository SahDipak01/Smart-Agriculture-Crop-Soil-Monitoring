import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function FarmLocationMap({ coordinates, farmName, village, district }) {
  if (!coordinates || !coordinates.lat || !coordinates.lng) {
    return (
      <div className="h-64 flex items-center justify-center bg-slate-100 rounded-2xl text-slate-400 text-xs border border-dashed border-slate-300">
        Coordinates not available for this location
      </div>
    );
  }

  const center = [Number(coordinates.lat), Number(coordinates.lng)];

  return (
    <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
      <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={center} icon={customMarkerIcon}>
          <Popup>
            <div className="text-xs">
              <strong className="block text-slate-900">{farmName}</strong>
              <span className="text-slate-500">{village}, {district}</span>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
