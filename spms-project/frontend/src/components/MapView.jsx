import 'leaflet/dist/leaflet.css'

import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'

export default function MapView({ points }) {
  const center = points?.length ? [points[0].lat, points[0].lon] : [28.6139, 77.209]

  return (
    <div className="h-[520px] overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-glass backdrop-blur-glass">
      <MapContainer center={center} zoom={12} scrollWheelZoom className="h-[520px]">
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {(points ?? []).map(p => (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lon]}
            radius={10}
            pathOptions={{
              color: p.color,
              fillColor: p.color,
              fillOpacity: 0.35
            }}
          >
            <Popup>
              <div className="text-sm">
                <div><b>Risk</b>: {p.risk.toFixed(1)}</div>
                <div><b>PHI</b>: {p.phi?.toFixed?.(1) ?? 'N/A'}</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
