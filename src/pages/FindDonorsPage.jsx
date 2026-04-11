// src/pages/FindDonorsPage.jsx
import { useState, useEffect } from "react";
import { BLOOD_GROUPS, DISTRICTS } from "../data/mockData";
import RequestCard from "../components/RequestCard";
import MapView from "../components/MapView";
import { HOSPITALS } from "../data/hospitalsData";

export default function FindDonorsPage({ t, np, lang, requests, donors, markReceived, acceptRequest, showToast, userRole, bloodStock }) {
  const [filters, setFilters] = useState({ blood: "", district: "" });
  const [reqTab, setReqTab]   = useState("all");
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {}
    );
  }, []);

  const daysSince = d => Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  const renderStars = r => "★".repeat(Math.floor(r)) + (r % 1 >= 0.5 ? "½" : "");

  const filteredReqs = requests.filter(r => {
    if (reqTab === "urgent" && r.type !== "urgent") return false;
    if (reqTab === "normal" && r.type !== "normal") return false;
    if (filters.blood && r.blood !== filters.blood) return false;
    return true;
  });

  const filteredDonors = donors
    .filter(d => {
      if (filters.blood    && d.blood    !== filters.blood) return false;
      if (filters.district && !d.district.toLowerCase().includes(filters.district.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => (b.available - a.available) || (a.distance - b.distance));

  const activeRequests = requests.filter(r => !r.received && !r.accepted);

  // Use hospitals with stock if available
  const hospitalsWithStock = HOSPITALS.map(h => ({
    ...h,
    blood: bloodStock?.[h.id] ?? h.blood,
  }));

  return (
    <div className="main">
      {/* ── HEADER ── */}
      <div className="section-header">
        <h2 className="section-title">
          {np ? <>दाताहरू <span>खोज्नुस्</span></> : <>Find <span>Donors</span></>}
        </h2>
        <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t("radiusNote")}</span>
      </div>

      {/* ── SEARCH BAR ── */}
      <div className="search-bar">
        <div className="search-field">
          <label>{t("lBlood")}</label>
          <select value={filters.blood} onChange={e => setFilters(f => ({ ...f, blood: e.target.value }))}>
            <option value="">{t("allGroups")}</option>
            {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="search-field">
          <label>{t("lDistrict")}</label>
          <select value={filters.district} onChange={e => setFilters(f => ({ ...f, district: e.target.value }))}>
            <option value="">{t("allDist")}</option>
            {DISTRICTS.en.map((d, i) => (
              <option key={d} value={d}>{DISTRICTS[lang]?.[i] ?? d}</option>
            ))}
          </select>
        </div>
        <div className="search-field">
          <label>{t("lAvail")}</label>
          <select>
            <option>{t("availOnly")}</option>
            <option>{t("allDonors")}</option>
          </select>
        </div>
        <button className="search-submit" onClick={() => showToast(t("tSearch"), "info")}>
          {t("btnSearch")}
        </button>
      </div>

      {/* ── MAP ── */}
      <div style={{ marginBottom: "1.5rem" }}>
        <MapView
          hospitals={hospitalsWithStock}
          donors={filteredDonors}
          requests={activeRequests}
          filterBlood={filters.blood}
          userLocation={userLocation}
          t={t}
        />
      </div>

      {/* ── TABS ── */}
      <div className="tabs">
        {[["all", t("tabAll")], ["urgent", t("tabUrgent")], ["normal", t("tabNormal")]].map(([v, l]) => (
          <button key={v} className={`tab ${reqTab === v ? "active" : ""}`} onClick={() => setReqTab(v)}>{l}</button>
        ))}
      </div>

      {/* ── REQUEST CARDS ── */}
      <div className="cards-grid" style={{ marginBottom: "2rem" }}>
        {filteredReqs.map(r => (
          <RequestCard
            key={r.id} r={r} t={t}
            showToast={showToast}
            markReceived={markReceived}
            acceptRequest={acceptRequest}
            seekerView={userRole === "seeker"}
            donorView={userRole === "donor"}
          />
        ))}
      </div>

      {/* ── DONOR LIST ── */}
      <div className="section-header" style={{ marginTop: "1.5rem" }}>
        <h2 className="section-title">
          {np
            ? <>नजिकका <span>दाताहरू</span> ({filteredDonors.length})</>
            : <>Nearby <span>Donors</span> ({filteredDonors.length})</>
          }
        </h2>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {filteredDonors.map(d => (
          <div key={d.id} className="donor-card">
            <div className="donor-photo" style={{ background: d.available ? "var(--red-dark)" : "var(--muted)" }}>
              {d.photo ? <img src={d.photo} alt={d.name} /> : d.avatar}
            </div>
            <div className="donor-info">
              <div className="donor-name">
                <span className={`avail-dot ${d.available ? "on" : "off"}`} />
                {d.name}
                <span style={{ marginLeft: "0.5rem", fontSize: "0.7rem", color: "var(--muted)" }}>· {d.city}, {d.district}</span>
              </div>
              <div className="donor-meta">
                <span className="stars">{renderStars(d.rating)}</span> {d.rating} · {d.donations} {np ? "दानहरू" : "donations"} · {d.distance} {t("km")}
              </div>
              {!d.available && (
                <div style={{ fontSize: "0.7rem", color: "var(--red)", marginTop: 3, fontWeight: 500 }}>
                  {t("donatedRecently")} ~{90 - daysSince(d.lastDonation)} {t("daysWord")}
                </div>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <div style={{ fontFamily: "Playfair Display, serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--red)" }}>{d.blood}</div>
              {d.available && (
                <button className="quick-call" onClick={() => showToast(`${t("tCall")} ${d.name}...`, "info")}>
                  {t("btnCall")}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
