// src/pages/FindBloodPage.jsx
import { useState, useEffect } from "react";
import { BLOOD_GROUPS, DISTRICTS } from "../data/mockData";

import { HOSPITALS } from "../data/hospitalsData";
import MapView from "../components/MapView";
import RequestCard from "../components/RequestCard";

export default function FindBloodPage({ t, np, lang, requests, donors, markReceived, acceptRequest, showToast, userRole, setPage, guardedNav, bloodStock }) {
  const [filterBlood,    setFilterBlood]    = useState("");
  const [filterDistrict, setFilterDistrict] = useState("");
  const [viewMode,       setViewMode]       = useState("hospitals");
  const [userLocation,   setUserLocation]   = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {}
    );
  }, []);

  const renderStars = r => "★".repeat(Math.floor(r)) + (r%1>=0.5?"½":"");
  const daysSince   = d => Math.floor((Date.now()-new Date(d).getTime())/86400000);
  const stockColor  = n => n > 5 ? "var(--green)" : n > 0 ? "#D4A843" : "var(--red)";
  const stockLabel  = n => n > 5 ? `${n} units` : n > 0 ? `${n} — Low` : "Out of stock";

  // Merge live bloodStock into HOSPITALS display
  const hospitalsWithStock = HOSPITALS.map(h => ({
    ...h,
    blood: bloodStock?.[h.id] ?? h.blood,
  }));

  const visibleHospitals = hospitalsWithStock.filter(h => {
    if (filterBlood    && (h.blood[filterBlood]??0)===0) return false;
    if (filterDistrict && !h.address.toLowerCase().includes(filterDistrict.toLowerCase())) return false;
    return true;
  });

  const visibleDonors = donors
    .filter(d => {
      if (filterBlood    && d.blood!==filterBlood)   return false;
      if (filterDistrict && !d.district.toLowerCase().includes(filterDistrict.toLowerCase())) return false;
      return true;
    })
    .sort((a,b) => (b.available-a.available)||(a.distance-b.distance));

  const activeRequests = requests.filter(r => !r.received && !r.accepted && (!filterBlood||r.blood===filterBlood));

  // ── GPS button handler — shows actual city ─────────────────
  const handleGPS = () => {
    navigator.geolocation?.getCurrentPosition(
      pos => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        // Use the selected district filter, or try reverse geocoding
        const cityName = filterDistrict || "your area";
        showToast(`📍 ${cityName} — Location active! Showing results nearby.`, "success");
      },
      () => showToast("GPS access denied.", "error")
    );
  };

  return (
    <div className="main">
      <div className="section-header">
        <h2 className="section-title">
          {np ? <>रगत <span>खोज्नुस्</span></> : <>Find <span>Blood</span></>}
        </h2>
        <button className="btn-primary" style={{fontSize:"0.875rem",padding:"0.5rem 1.25rem"}}
          onClick={() => guardedNav("create-request")}>🩸 {t("navRequest")}</button>
      </div>

      {/* Filters */}
      <div className="search-bar">
        <div className="search-field">
          <label>{t("lBlood")}</label>
          <select value={filterBlood} onChange={e=>setFilterBlood(e.target.value)}>
            <option value="">{t("allGroups")}</option>
            {BLOOD_GROUPS.map(b=><option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="search-field">
          <label>{t("lDistrict")}</label>
          <select value={filterDistrict} onChange={e=>setFilterDistrict(e.target.value)}>
            <option value="">{t("allDist")}</option>
            {DISTRICTS.en.map(d=>(
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="search-field" style={{minWidth:130}}>
          <label>GPS</label>
          <button style={{background:"var(--surface)",border:"1.5px solid var(--border)",borderRadius:8,padding:"0.58rem 0.8rem",cursor:"pointer",fontSize:"0.82rem",color:userLocation?"var(--green)":"var(--gray)",fontFamily:"inherit",textAlign:"left"}}
            onClick={handleGPS}>
            {userLocation ? "📍 Location Active" : "📍 Use My Location"}
          </button>
        </div>
        <button className="search-submit" onClick={() => showToast(t("tSearch"),"info")}>{t("btnSearch")}</button>
      </div>

      {/* Map */}
      <div style={{marginBottom:"1.75rem"}}>
        <div style={{marginBottom:"0.75rem",fontSize:"0.82rem",color:"var(--muted)"}}>
          🗺️ {np?"नक्सामा क्लिक गरेर विवरण हेर्नुस्":"Click any pin to see details"} · <span style={{color:"var(--red)"}}>{t("radiusNote")}</span>
        </div>
        <MapView hospitals={visibleHospitals} donors={visibleDonors} requests={activeRequests}
          filterBlood={filterBlood} userLocation={userLocation} t={t}/>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{marginBottom:"1.5rem"}}>
        <button className={`tab ${viewMode==="hospitals"?"active":""}`} onClick={() => setViewMode("hospitals")}>
          🏥 {np?`अस्पतालहरू (${visibleHospitals.length})`:`Hospitals (${visibleHospitals.length})`}
        </button>
        <button className={`tab ${viewMode==="donors"?"active":""}`} onClick={() => setViewMode("donors")}>
          ❤️ {np?`दाताहरू (${visibleDonors.length})`:`Donors (${visibleDonors.length})`}
        </button>
        <button className={`tab ${viewMode==="requests"?"active":""}`} onClick={() => setViewMode("requests")}>
          🚨 {np?`अनुरोधहरू (${activeRequests.length})`:`Requests (${activeRequests.length})`}
        </button>
      </div>

      {/* Hospitals */}
      {viewMode==="hospitals" && (
        visibleHospitals.length===0 ? (
          <div style={{textAlign:"center",padding:"3rem",color:"var(--muted)"}}>
            <div style={{fontSize:"2.5rem",marginBottom:"0.75rem"}}>🏥</div>
            <p>{np?"छानिएको रगत समूह कुनै अस्पतालमा उपलब्ध छैन।":"No hospitals have the selected blood group in stock."}</p>
            <button className="btn-primary" style={{marginTop:"1rem",fontSize:"0.875rem"}} onClick={() => guardedNav("create-request")}>
              🩸 {np?"रगत अनुरोध गर्नुस्":"Post a Blood Request"}
            </button>
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
            {visibleHospitals.map(h => (
              <div key={h.id} style={{background:"#fff",borderRadius:14,padding:"1.25rem",border:"1.5px solid var(--border)",transition:"all 0.2s"}}
                onMouseEnter={e=>e.currentTarget.style.boxShadow="0 6px 24px rgba(26,122,74,0.12)"}
                onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:"1rem",flexWrap:"wrap",gap:"0.5rem"}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"4px"}}>
                      <span style={{fontSize:"1.5rem"}}>🏥</span>
                      <h3 style={{fontFamily:"Playfair Display, serif",fontSize:"1.05rem",fontWeight:700}}>
                        {np ? h.nameNp : h.name}
                      </h3>
                      <span style={{background:h.type==="Blood Bank"?"#EBF4FF":h.type==="Government"?"#E8F5EE":"#FBF5E7",color:h.type==="Blood Bank"?"#2563EB":h.type==="Government"?"#1A7A4A":"#D4A843",fontSize:"0.68rem",fontWeight:700,padding:"2px 8px",borderRadius:999}}>
                        {h.type}
                      </span>
                    </div>
                    <div style={{fontSize:"0.8rem",color:"var(--muted)"}}>📍 {h.address} &nbsp;·&nbsp; 📞 {h.phone}</div>
                  </div>
                  <a href={`tel:${h.phone}`} style={{background:"var(--red)",color:"#fff",padding:"0.5rem 1rem",borderRadius:8,fontWeight:600,fontSize:"0.82rem",textDecoration:"none",display:"inline-flex",alignItems:"center",gap:6}}>
                    📞 {np?"फोन गर्नुस्":"Call Now"}
                  </a>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:"0.5rem"}}>
                  {(filterBlood ? [[filterBlood,h.blood[filterBlood]??0]] : Object.entries(h.blood)).map(([bg,units]) => (
                    <div key={bg} style={{background:"var(--surface)",borderRadius:8,padding:"0.6rem 0.75rem",border:`1.5px solid ${stockColor(units)}22`,textAlign:"center"}}>
                      <div style={{fontFamily:"Playfair Display, serif",fontWeight:700,fontSize:"1.1rem",color:"var(--red)"}}>{bg}</div>
                      <div style={{fontSize:"0.72rem",fontWeight:600,color:stockColor(units),marginTop:2}}>{stockLabel(units)}</div>
                    </div>
                  ))}
                </div>
                <div style={{marginTop:"0.875rem"}}>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer"
                    style={{fontSize:"0.8rem",color:"#2563EB",fontWeight:600,textDecoration:"none"}}>
                    🗺️ {np?"Google Maps मा खोल्नुस्":"Open in Google Maps"} →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Donors */}
      {viewMode==="donors" && (
        <div style={{display:"flex",flexDirection:"column",gap:"0.75rem"}}>
          {visibleDonors.length===0 ? (
            <div style={{textAlign:"center",padding:"3rem",color:"var(--muted)"}}>
              <div style={{fontSize:"2.5rem",marginBottom:"0.75rem"}}>🩸</div>
              <p>{np?"छानिएको रगत समूहको दाता फेला परेन।":"No donors found for the selected blood group."}</p>
            </div>
          ) : visibleDonors.map(d => (
            <div key={d.id} className="donor-card">
              <div className="donor-photo" style={{background:d.available?"var(--red-dark)":"var(--muted)"}}>
                {d.photo ? <img src={d.photo} alt={d.name}/> : d.avatar}
              </div>
              <div className="donor-info">
                <div className="donor-name">
                  <span className={`avail-dot ${d.available?"on":"off"}`}/>
                  {d.name}
                  <span style={{marginLeft:"0.5rem",fontSize:"0.7rem",color:"var(--muted)"}}>· {d.city}, {d.district}</span>
                </div>
                <div className="donor-meta">
                  <span className="stars">{renderStars(d.rating)}</span> {d.rating} · {d.donations} {np?"दानहरू":"donations"} · {d.distance} {t("km")}
                </div>
                {!d.available && (
                  <div style={{fontSize:"0.7rem",color:"var(--red)",marginTop:3,fontWeight:500}}>
                    {t("donatedRecently")} ~{90-daysSince(d.lastDonation)} {t("daysWord")}
                  </div>
                )}
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
                <div style={{fontFamily:"Playfair Display, serif",fontWeight:700,fontSize:"1.1rem",color:"var(--red)"}}>{d.blood}</div>
                {d.available && <button className="quick-call" onClick={() => showToast(`${t("tCall")} ${d.name}...`,"info")}>{t("btnCall")}</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Requests */}
      {viewMode==="requests" && (
        <>
          {activeRequests.length===0 ? (
            <div style={{textAlign:"center",padding:"3rem",color:"var(--muted)"}}>
              <div style={{fontSize:"2.5rem",marginBottom:"0.75rem"}}>✅</div>
              <p>{np?"हालको लागि कुनै सक्रिय अनुरोध छैन।":"No active requests right now."}</p>
            </div>
          ) : (
            <div className="cards-grid">
              {activeRequests.map(r => (
                <RequestCard key={r.id} r={r} t={t} showToast={showToast}
                  markReceived={markReceived} acceptRequest={acceptRequest}
                  seekerView={userRole==="seeker"} donorView={userRole==="donor"}/>
              ))}
            </div>
          )}
          <div style={{marginTop:"1.5rem",background:"var(--urgent-bg)",border:"1.5px solid var(--urgent-border)",borderRadius:12,padding:"1.25rem",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"1rem"}}>
            <div>
              <div style={{fontWeight:700,fontSize:"0.95rem",marginBottom:"4px"}}>{np?"रगत फेला परेन?":"Can't find blood?"}</div>
              <div style={{fontSize:"0.82rem",color:"var(--muted)"}}>{np?"अनुरोध पोस्ट गर्नुस् र नजिकका दाताहरूलाई सूचित गर्नुस्।":"Post a request and notify nearby donors via WhatsApp instantly."}</div>
            </div>
            <button className="btn-primary" onClick={() => guardedNav("create-request")}>🩸 {t("btnPost") || "Post Request"}</button>
          </div>
        </>
      )}
    </div>
  );
}
