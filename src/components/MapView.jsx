// src/components/MapView.jsx
// ─────────────────────────────────────────────────────────────
//  Leaflet-based interactive map showing:
//    🔴 Blood request pins (urgent = pulsing red)
//    🏥 Hospital pins (green = has stock, grey = out of stock)
//    💙 Donor pins (blue = available, grey = unavailable)
//    📍 User's current location (blue circle)
//    ⭕ 20km search radius ring
//    🛣️ Routing between user and selected donor
//    🔍 Nearest donor auto-highlight
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { NEPAL_CENTER, SEARCH_RADIUS_KM, TILE_URL, TILE_ATTRIBUTION } from "../config";
import { haversineDistance, findNearestDonor, formatDistance } from "../utils/geo";

// ── Fix Leaflet default icon path issue with bundlers ────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Custom icon builders ─────────────────────────────────────
function createIcon(color, size = 28, pulse = false) {
  const cls = pulse ? "pulse-marker" : "";
  return L.divIcon({
    className: `custom-marker ${cls}`,
    html: `<div style="
      background:${color};
      width:${size}px; height:${size}px;
      border-radius:50%; border:3px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,0.3);
      display:flex; align-items:center; justify-content:center;
      font-size:${size * 0.5}px; color:#fff; font-weight:700;
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createLabelIcon(color, emoji, label, size = 32, pulse = false) {
  const cls = pulse ? "pulse-marker" : "";
  return L.divIcon({
    className: `custom-marker ${cls}`,
    html: `<div style="
      background:${color};
      width:${size}px; height:${size}px;
      border-radius:50%; border:3px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,0.3);
      display:flex; align-items:center; justify-content:center;
      font-size:${size * 0.45}px;
      position:relative;
    ">${emoji}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const ICONS = {
  hospitalGreen: createLabelIcon("#1A7A4A", "🏥", "Hospital", 34),
  hospitalGrey:  createLabelIcon("#9E7A82", "🏥", "Hospital", 30),
  donorBlue:     createLabelIcon("#2563EB", "❤️", "Donor", 30),
  donorGrey:     createLabelIcon("#9E7A82", "💤", "Donor", 26),
  donorNearest:  createLabelIcon("#2563EB", "⭐", "Nearest", 36, true),
  requestRed:    createLabelIcon("#C8102E", "🩸", "Request", 32, true),
  requestYellow: createLabelIcon("#D4A843", "🩸", "Request", 30),
  userLocation:  createIcon("#2563EB", 20),
};

// ── Map center updater component ─────────────────────────────
function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom || map.getZoom());
  }, [center, zoom, map]);
  return null;
}

// ── Routing component (draws route on map) ───────────────────
function RouteLayer({ from, to }) {
  const map = useMap();
  const routeRef = useRef(null);

  useEffect(() => {
    if (!from || !to) {
      if (routeRef.current) {
        map.removeControl(routeRef.current);
        routeRef.current = null;
      }
      return;
    }

    // Use OSRM free routing (no API key needed)
    import("leaflet-routing-machine").then((LRM) => {
      if (routeRef.current) {
        map.removeControl(routeRef.current);
      }
      routeRef.current = L.Routing.control({
        waypoints: [
          L.latLng(from.lat, from.lng),
          L.latLng(to.lat, to.lng),
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        show: false,
        createMarker: () => null,
        lineOptions: {
          styles: [{ color: "#C8102E", weight: 4, opacity: 0.7 }],
        },
      }).addTo(map);
    });

    return () => {
      if (routeRef.current) {
        map.removeControl(routeRef.current);
        routeRef.current = null;
      }
    };
  }, [from, to, map]);

  return null;
}

// ── MAIN COMPONENT ───────────────────────────────────────────
export default function MapView({ hospitals, donors, requests, filterBlood, userLocation, t }) {
  const [routeTo, setRouteTo] = useState(null);
  const [selectedNearestId, setSelectedNearestId] = useState(null);

  // ── Find nearest donor ────────────────────────────────────
  const nearestDonor = useMemo(() => {
    if (!userLocation) return null;
    const result = findNearestDonor(donors, userLocation.lat, userLocation.lng, filterBlood);
    return result.donor;
  }, [donors, userLocation, filterBlood]);

  useEffect(() => {
    setSelectedNearestId(nearestDonor?.id ?? null);
  }, [nearestDonor]);

  const mapCenter = userLocation || NEPAL_CENTER;

  // ── Stock helpers ─────────────────────────────────────────
  const stockColor = n => n > 5 ? "#1A7A4A" : n > 0 ? "#D4A843" : "#C8102E";
  const stockLabel = n => n > 5 ? `${n} units` : n > 0 ? `${n} — Low` : "Out of stock";

  // ── Filter donors for map ─────────────────────────────────
  const mapDonors = donors.filter(d => (!filterBlood || d.blood === filterBlood) && d.lat && d.lng);

  // ── Filter requests for map ───────────────────────────────
  const mapRequests = requests.filter(r =>
    !r.received && (!filterBlood || r.blood === filterBlood) && r.hospital_lat && r.hospital_lng
  );

  return (
    <div style={{ position: "relative" }}>
      <MapContainer
        center={[mapCenter.lat, mapCenter.lng]}
        zoom={12}
        style={{
          width: "100%", height: 480, borderRadius: 14,
          overflow: "hidden", border: "1.5px solid var(--border)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)"
        }}
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <MapUpdater center={[mapCenter.lat, mapCenter.lng]} />

        {/* Route layer */}
        {routeTo && userLocation && (
          <RouteLayer from={userLocation} to={routeTo} />
        )}

        {/* 20km radius circle */}
        <Circle
          center={[mapCenter.lat, mapCenter.lng]}
          radius={SEARCH_RADIUS_KM * 1000}
          pathOptions={{
            color: "#C8102E", weight: 2, opacity: 0.35,
            fillColor: "#C8102E", fillOpacity: 0.04,
          }}
        />

        {/* User location marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={ICONS.userLocation}>
            <Popup>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                📍 Your Location
              </div>
            </Popup>
          </Marker>
        )}

        {/* Hospital markers */}
        {hospitals.map(h => {
          const stock = filterBlood ? (h.blood[filterBlood] ?? 0) : 1;
          const hasBlood = stock > 0;
          const icon = hasBlood ? ICONS.hospitalGreen : ICONS.hospitalGrey;

          const dist = userLocation
            ? haversineDistance(userLocation.lat, userLocation.lng, h.lat, h.lng)
            : null;

          return (
            <Marker key={`h-${h.id}`} position={[h.lat, h.lng]} icon={icon}>
              <Popup>
                <div style={{ fontFamily: "'DM Sans', sans-serif", minWidth: 220, padding: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 4 }}>🏥 {h.name}</div>
                  <div style={{ fontSize: "0.8rem", color: "#9E7A82", marginBottom: 4 }}>📍 {h.address}</div>
                  <div style={{ fontSize: "0.8rem", color: "#555", marginBottom: 8 }}>📞 {h.phone} · {h.type}</div>
                  {dist !== null && (
                    <div style={{ fontSize: "0.78rem", color: "#2563EB", fontWeight: 600, marginBottom: 8 }}>
                      📏 {formatDistance(dist)} away
                    </div>
                  )}
                  <table style={{ width: "100%", fontSize: "0.82rem", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f5f5f5" }}>
                        <th style={{ textAlign: "left", padding: "3px 6px" }}>Blood</th>
                        <th style={{ textAlign: "left", padding: "3px 6px" }}>Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(filterBlood
                        ? [[filterBlood, h.blood[filterBlood] ?? 0]]
                        : Object.entries(h.blood)
                      ).map(([bg, u]) => (
                        <tr key={bg}>
                          <td style={{ padding: "2px 6px", fontWeight: 600 }}>{bg}</td>
                          <td style={{ padding: "2px 6px", color: stockColor(u), fontWeight: 600 }}>{stockLabel(u)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                    <a href={`tel:${h.phone}`} style={{
                      flex: 1, display: "block", textAlign: "center", background: "#C8102E", color: "#fff",
                      padding: 6, borderRadius: 6, fontWeight: 600, fontSize: "0.85rem", textDecoration: "none"
                    }}>📞 Call</a>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`}
                      target="_blank" rel="noopener noreferrer" style={{
                        flex: 1, display: "block", textAlign: "center", background: "#2563EB", color: "#fff",
                        padding: 6, borderRadius: 6, fontWeight: 600, fontSize: "0.85rem", textDecoration: "none"
                      }}>🗺️ Navigate</a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Donor markers */}
        {mapDonors.map(d => {
          const isNearest = d.id === selectedNearestId;
          const icon = isNearest ? ICONS.donorNearest
            : d.available ? ICONS.donorBlue : ICONS.donorGrey;

          const dist = userLocation
            ? haversineDistance(userLocation.lat, userLocation.lng, d.lat, d.lng)
            : null;

          return (
            <Marker key={`d-${d.id}`} position={[d.lat, d.lng]} icon={icon} zIndexOffset={isNearest ? 1000 : 0}>
              <Popup>
                <div style={{ fontFamily: "'DM Sans', sans-serif", minWidth: 200, padding: 4 }}>
                  {isNearest && (
                    <div style={{
                      background: "#2563EB", color: "#fff", padding: "3px 8px", borderRadius: 4,
                      fontSize: "0.7rem", fontWeight: 700, marginBottom: 6, display: "inline-block"
                    }}>⭐ NEAREST DONOR</div>
                  )}
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 4 }}>
                    {d.available ? "🟢" : "🔴"} {d.name}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#555", marginBottom: 4 }}>
                    Blood: <b style={{ color: "#C8102E" }}>{d.blood}</b>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#9E7A82", marginBottom: 4 }}>📍 {d.city}, {d.district}</div>
                  <div style={{ fontSize: "0.8rem", color: "#555", marginBottom: 4 }}>
                    ⭐ {d.rating} · {d.donations} donations
                    {dist !== null && ` · ${formatDistance(dist)}`}
                  </div>
                  <div style={{
                    fontSize: "0.78rem", fontWeight: 600, marginBottom: 8,
                    color: d.available ? "#1A7A4A" : "#C8102E"
                  }}>
                    {d.available ? "✅ Available to donate" : "❌ Not available right now"}
                  </div>
                  {d.available && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <a href={`tel:${d.phone || ''}`} style={{
                        flex: 1, display: "block", textAlign: "center", background: "#1A7A4A", color: "#fff",
                        padding: 6, borderRadius: 6, fontWeight: 600, fontSize: "0.85rem", textDecoration: "none"
                      }}>📞 Call</a>
                      {userLocation && (
                        <button onClick={() => setRouteTo({ lat: d.lat, lng: d.lng })} style={{
                          flex: 1, background: "#2563EB", color: "#fff", border: "none",
                          padding: 6, borderRadius: 6, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer"
                        }}>🛣️ Route</button>
                      )}
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Blood request markers */}
        {mapRequests.map(r => {
          const icon = r.type === "urgent" ? ICONS.requestRed : ICONS.requestYellow;
          const dist = userLocation
            ? haversineDistance(userLocation.lat, userLocation.lng, r.hospital_lat, r.hospital_lng)
            : null;

          return (
            <Marker key={`r-${r.id}`} position={[r.hospital_lat, r.hospital_lng]} icon={icon} zIndexOffset={500}>
              <Popup>
                <div style={{ fontFamily: "'DM Sans', sans-serif", minWidth: 210, padding: 4 }}>
                  <div style={{
                    background: r.type === "urgent" ? "#C8102E" : "#D4A843", color: "#fff",
                    padding: "4px 10px", borderRadius: 6, fontSize: "0.72rem", fontWeight: 700,
                    textTransform: "uppercase", display: "inline-block", marginBottom: 8
                  }}>
                    {r.type === "urgent" ? "🚨 URGENT" : "⏳ Normal"}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#C8102E", marginBottom: 4 }}>{r.blood}</div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 4 }}>🏥 {r.hospital}</div>
                  <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: 8 }}>📍 {r.location}</div>
                  <div style={{ background: "#f8f9fa", padding: 8, borderRadius: 6, marginBottom: 8 }}>
                    <div style={{ fontSize: "0.78rem" }}><strong>🧑 Seeker:</strong> {r.seeker?.name || "Unknown"}</div>
                    {r.patient_name && <div style={{ fontSize: "0.78rem" }}><strong>🏥 Patient:</strong> {r.patient_name}</div>}
                    {r.patient_ward && <div style={{ fontSize: "0.78rem" }}><strong>🛏️ Ward:</strong> {r.patient_ward}</div>}
                    <div style={{ fontSize: "0.78rem" }}><strong>💧 Units:</strong> {r.units}</div>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#C8102E", fontWeight: 600, marginBottom: 4 }}>⏱ {r.hours_left}h remaining</div>
                  {dist !== null && (
                    <div style={{ fontSize: "0.78rem", color: "#2563EB", fontWeight: 600, marginBottom: 4 }}>
                      📏 {formatDistance(dist)} away
                    </div>
                  )}
                  {r.compensation > 0 && (
                    <div style={{ fontSize: "0.78rem", color: "#D4A843", marginBottom: 8 }}>💰 NPR {r.compensation} travel aid</div>
                  )}
                  <div style={{ fontSize: "0.8rem", color: "#555" }}>Requested by: {r.seeker?.name || "Unknown"}</div>
                  {userLocation && (
                    <button onClick={() => setRouteTo({ lat: r.hospital_lat, lng: r.hospital_lng })} style={{
                      width: "100%", marginTop: 8, background: "#2563EB", color: "#fff", border: "none",
                      padding: 6, borderRadius: 6, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer"
                    }}>🛣️ Route to Hospital</button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Legend */}
      <div style={{
        position: "absolute", bottom: 16, left: 16, background: "rgba(255,255,255,0.96)",
        borderRadius: 10, padding: "10px 14px", boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
        fontSize: "0.75rem", lineHeight: 2, zIndex: 1000,
      }}>
        <div><span style={{ color: "#1A7A4A", fontWeight: 700 }}>🏥</span> Hospital (has blood)</div>
        <div><span style={{ color: "#9E7A82", fontWeight: 700 }}>🏥</span> Hospital (out of stock)</div>
        <div><span style={{ color: "#2563EB", fontWeight: 700 }}>💙</span> Available Donor</div>
        <div><span style={{ color: "#2563EB", fontWeight: 700 }}>⭐</span> Nearest Donor</div>
        <div><span style={{ color: "#C8102E", fontWeight: 700 }}>🔴</span> Urgent Request</div>
        <div><span style={{ color: "#D4A843", fontWeight: 700 }}>🟡</span> Normal Request</div>
        <div><span style={{ color: "#C8102E", fontWeight: 700 }}>⭕</span> {SEARCH_RADIUS_KM} km radius</div>
      </div>

      {/* Nearest donor banner */}
      {nearestDonor && userLocation && (
        <div style={{
          position: "absolute", top: 16, right: 16, background: "rgba(37,99,235,0.95)",
          color: "#fff", borderRadius: 10, padding: "10px 14px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.2)", fontSize: "0.8rem",
          zIndex: 1000, maxWidth: 240,
        }}>
          <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: 4 }}>⭐ Nearest Donor</div>
          <div>{nearestDonor.name} ({nearestDonor.blood})</div>
          <div style={{ fontSize: "0.75rem", opacity: 0.9 }}>
            {formatDistance(haversineDistance(userLocation.lat, userLocation.lng, nearestDonor.lat, nearestDonor.lng))} away
          </div>
          <button onClick={() => setRouteTo({ lat: nearestDonor.lat, lng: nearestDonor.lng })} style={{
            marginTop: 6, background: "#fff", color: "#2563EB", border: "none",
            padding: "4px 12px", borderRadius: 6, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer", width: "100%"
          }}>🛣️ Show Route</button>
        </div>
      )}

      {/* Route clear button */}
      {routeTo && (
        <button onClick={() => setRouteTo(null)} style={{
          position: "absolute", top: 16, left: 16,
          background: "rgba(200,16,46,0.9)", color: "#fff",
          border: "none", borderRadius: 8, padding: "8px 14px",
          cursor: "pointer", fontWeight: 600, fontSize: "0.8rem",
          zIndex: 1000, boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        }}>✕ Clear Route</button>
      )}

      {/* Pulse animation CSS */}
      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
        .pulse-marker > div::after {
          content: '';
          position: absolute;
          top: -3px; left: -3px; right: -3px; bottom: -3px;
          border-radius: 50%;
          border: 2px solid currentColor;
          animation: pulse-ring 1.5s ease-out infinite;
        }
        .leaflet-routing-container { display: none !important; }
      `}</style>
    </div>
  );
}
