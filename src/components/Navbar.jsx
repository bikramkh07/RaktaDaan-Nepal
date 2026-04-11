// src/components/Navbar.jsx
import { useState, useRef, useEffect } from "react";
import { NOTIF_DATA } from "../data/mockData";

export default function Navbar({ page, setPage, lang, setLang, donorUser, seekerUser, notifOpen, setNotifOpen, handleSignOut, t, notifCount = 0 }) {
  const [loginDropdown, setLoginDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const staticUnread = NOTIF_DATA[lang].filter(n => n.unread).length;
  const unreadCount = staticUnread + notifCount;
  const anyUser = donorUser || seekerUser;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = e => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setLoginDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <nav className="nav">
      {/* Logo */}
      <div className="nav-logo" onClick={() => setPage("home")}>
        <div className="nav-logo-icon">🩸</div>
        <div className="nav-logo-text">Rakta<span>Daan</span></div>
      </div>

      {/* Nav links — Heroes, Dashboard, Hospital Portal */}
      <div className="nav-links">
        <button className={`nav-btn ${page==="heroes"?"active":""}`}
          onClick={() => setPage("heroes")}
          style={{ color: page==="heroes" ? "" : "var(--gold)" }}>
          🏆 {t("navHeroes")}
        </button>

        {(donorUser || seekerUser) && (
          <button
            className={`nav-btn ${(page==="dashboard-donor"||page==="dashboard-seeker")?"active":""}`}
            onClick={() => setPage(donorUser ? "dashboard-donor" : "dashboard-seeker")}>
            {t("navDashboard")}
          </button>
        )}

        <button className={`nav-btn ${page==="hospital-portal"?"active":""}`}
          onClick={() => setPage("hospital-portal")}
          style={{ color: page==="hospital-portal" ? "" : "#2563EB" }}>
          🏥 {t("navHospital")}
        </button>
      </div>

      {/* Right side */}
      <div className="nav-right">
        {/* Language */}
        <div className="lang-toggle">
          <button className={`lang-btn ${lang==="en"?"active":""}`} onClick={() => setLang("en")}>EN</button>
          <div className="lang-sep"/>
          <button className={`lang-btn ${lang==="np"?"active":""}`} onClick={() => setLang("np")}>नेपाली</button>
        </div>

        <button className="nav-notif" onClick={() => setNotifOpen(o=>!o)}>
          🔔{unreadCount>0&&<span className="notif-badge">{unreadCount}</span>}
        </button>

        {/* User pill when logged in */}
        {anyUser && (
          <div style={{ fontSize:"0.72rem",color:"var(--muted)",background:"rgba(255,255,255,0.08)",borderRadius:6,padding:"0.3rem 0.6rem",maxWidth:110,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>
            {donorUser ? `❤️ ${donorUser.name.split(" ")[0]}` : `🏥 ${seekerUser.name.split(" ")[0]}`}
          </div>
        )}

        {/* Login dropdown / Sign Out */}
        {!anyUser ? (
          <div style={{ position:"relative" }} ref={dropdownRef}>
            <button className="nav-cta" onClick={() => setLoginDropdown(d=>!d)}>
              {t("navLogin")} ▾
            </button>
            {loginDropdown && (
              <div style={{
                position:"absolute", top:"calc(100% + 8px)", right:0,
                background:"var(--ink)", borderRadius:10, overflow:"hidden",
                border:"1px solid rgba(255,255,255,0.12)", minWidth:180,
                boxShadow:"0 8px 32px rgba(0,0,0,0.35)", zIndex:200,
              }}>
                {/* Seeker Login */}
                <button onClick={() => {
                  setLoginDropdown(false);
                  window.dispatchEvent(new CustomEvent("set-login-tab",{detail:"seeker"}));
                  setPage("login");
                }}
                  style={{ width:"100%", background:"none", border:"none", color:"var(--white)", cursor:"pointer", padding:"0.875rem 1.25rem", textAlign:"left", fontFamily:"inherit", fontSize:"0.875rem", fontWeight:500, display:"flex", alignItems:"center", gap:"10px", borderBottom:"1px solid rgba(255,255,255,0.08)", transition:"background 0.15s" }}
                  onMouseEnter={e=>e.currentTarget.style.background="rgba(200,16,46,0.2)"}
                  onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  <span style={{ fontSize:"1.1rem" }}>🏥</span>
                  <div>
                    <div style={{ fontWeight:600 }}>Seeker Login</div>
                    <div style={{ fontSize:"0.72rem", color:"var(--muted)", marginTop:1 }}>Find blood / Post requests</div>
                  </div>
                </button>
                {/* Donor Login */}
                <button onClick={() => {
                  setLoginDropdown(false);
                  window.dispatchEvent(new CustomEvent("set-login-tab",{detail:"donor"}));
                  setPage("login");
                }}
                  style={{ width:"100%", background:"none", border:"none", color:"var(--white)", cursor:"pointer", padding:"0.875rem 1.25rem", textAlign:"left", fontFamily:"inherit", fontSize:"0.875rem", fontWeight:500, display:"flex", alignItems:"center", gap:"10px", transition:"background 0.15s" }}
                  onMouseEnter={e=>e.currentTarget.style.background="rgba(200,16,46,0.2)"}
                  onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  <span style={{ fontSize:"1.1rem" }}>❤️</span>
                  <div>
                    <div style={{ fontWeight:600 }}>Donor Login</div>
                    <div style={{ fontSize:"0.72rem", color:"var(--muted)", marginTop:1 }}>Access your donor dashboard</div>
                  </div>
                </button>
              </div>
            )}
          </div>

        ) : (
          <button className="nav-cta" onClick={handleSignOut}>{t("navSignOut")}</button>
        )}
      </div>
    </nav>
  );
}
