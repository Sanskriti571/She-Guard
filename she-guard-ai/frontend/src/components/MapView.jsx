import React from 'react'
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default marker icons (Vite bundling quirk with Leaflet)
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function makeDivIcon(emoji, colorClass = 'bg-brand-indigo') {
  return L.divIcon({
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:rgba(16,24,46,0.9);border:2px solid rgba(255,255,255,0.25);font-size:16px;box-shadow:0 0 14px rgba(124,58,237,0.5);">${emoji}</div>`,
    className: '',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  })
}

function FitBounds({ points }) {
  const map = useMap()
  React.useEffect(() => {
    if (points && points.length > 1) {
      try {
        map.fitBounds(points, { padding: [40, 40] })
      } catch (e) {
        /* noop */
      }
    }
  }, [JSON.stringify(points)])
  return null
}

const ROUTE_COLORS = { safe: '#34D399', balanced: '#F5B454', high_risk: '#F5455C' }

export default function MapView({
  center = [28.6139, 77.209],
  zoom = 13,
  routes = [],
  selectedRouteId = null,
  userPosition = null,
  markers = [],
  height = '420px',
  className = '',
}) {
  const allPoints = [
    ...routes.flatMap((r) => r.coordinates || []),
    ...(userPosition ? [userPosition] : []),
  ]

  return (
    <div className={`rounded-2xl overflow-hidden border border-white/10 ${className}`} style={{ height }}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routes.map((r) => (
          <Polyline
            key={r.id}
            positions={r.coordinates}
            pathOptions={{
              color: ROUTE_COLORS[r.risk_tier] || '#6C63FF',
              weight: r.id === selectedRouteId ? 6 : 3,
              opacity: r.id === selectedRouteId || !selectedRouteId ? 0.95 : 0.3,
            }}
          />
        ))}

        {userPosition && (
          <Marker position={userPosition} icon={makeDivIcon('🧭')}>
            <Popup>Your current location</Popup>
          </Marker>
        )}

        {markers.map((m, i) => (
          <Marker key={i} position={[m.lat, m.lng]} icon={makeDivIcon(m.emoji || '📍')}>
            <Popup>
              <strong>{m.name}</strong>
              {m.distance_km !== undefined && <div>{m.distance_km} km away</div>}
            </Popup>
          </Marker>
        ))}

        {allPoints.length > 1 && <FitBounds points={allPoints} />}
      </MapContainer>
    </div>
  )
}
