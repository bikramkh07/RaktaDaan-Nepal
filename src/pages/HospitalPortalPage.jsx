// src/pages/HospitalPortalPage.jsx
import { useState, useEffect } from "react";
import { BLOOD_GROUPS, INITIAL_BLOOD_STOCK } from "../data/mockData";

const HOSP_SESSION_KEY = "raktadaan_hosp_session";
const HOSP_PASS_KEY    = "raktadaan_hosp_passwords"; // stores { email: hashedPassword }

// Simple hash (XOR obfuscation — for demo purposes only, not production)
const simpleHash = str => btoa(str.split("").map((c,i) => String.fromCharCode(c.charCodeAt(0)^(i%7+3))).join(""));

const loadHospSession = () => { try { return JSON.parse(localStorage.getItem(HOSP_SESSION_KEY)) || null; } catch { return null; } };
const saveHospSession = d => { try { localStorage.setItem(HOSP_SESSION_KEY, JSON.stringify(d)); } catch {} };
const clearHospSession = () => { try { localStorage.removeItem(HOSP_SESSION_KEY); } catch {} };
const loadHospPasswords = () => { try { return JSON.parse(localStorage.getItem(HOSP_PASS_KEY)) || {}; } catch { return {}; } };
const saveHospPasswords = d => { try { localStorage.setItem(HOSP_PASS_KEY, JSON.stringify(d)); } catch {} };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STOCK_COLOR = (n) => n > 5 ? "var(--green)" : n > 0 ? "#D4A843" : "var(--red)";

export default function HospitalPortalPage({ t, bloodStock, setBloodStock }) {
  // Check if hospital session exists on load
  const savedSession = loadHospSession();

  const [view,       setView]       = useState(savedSession ? "portal" : "login");
  const [email,      setEmail]      = useState(savedSession?.email || "");
  const [password,   setPassword]   = useState("");
  const [newPass,    setNewPass]     = useState("");
  const [confirmPass,setConfirmPass] = useState("");
  const [rememberMe, setRememberMe]  = useState(false);
  const [showPass,   setShowPass]    = useState(false);
  const [hospName,   setHospName]    = useState(savedSession?.name || "");
  const [loggedEmail,setLoggedEmail] = useState(savedSession?.email || "");
  const [error,      setError]       = useState("");
  const [history,    setHistory]     = useState([]);
  const [saved,      setSaved]       = useState(false);
  const [adjustments,setAdjustments] = useState(Object.fromEntries(BLOOD_GROUPS.map(bg=>[bg,""])));

  // Derive hospitalId from email (use "h_" + encoded email as a key)
  const emailToId = em => "h_" + simpleHash(em.toLowerCase()).slice(0,8);

  // ── LOGIN ──────────────────────────────────────────────────
  const handleLogin = () => {
    setError("");
    if (!EMAIL_RE.test(email.trim())) { setError("❌ Please enter a valid email address."); return; }
    if (!password) { setError("❌ Please enter your password."); return; }

    const passwords = loadHospPasswords();
    const id = emailToId(email.trim());
    const stored = passwords[id];

    if (!stored) { setError(t("hospErrEmail")); return; }
    if (stored !== simpleHash(password)) { setError(t("hospErrPass")); return; }

    // Login success
    const name = passwords[id + "_name"] || email.split("@")[0];
    const session = { email: email.trim(), name, id };
    if (rememberMe) saveHospSession(session);
    setHospName(name);
    setLoggedEmail(email.trim());
    setView("portal");
    setPassword("");
    setError("");

    // Ensure stock exists for this id
    if (!bloodStock[id]) {
      setBloodStock(prev => ({ ...prev, [id]: { ...INITIAL_BLOOD_STOCK.h1 } }));
    }
  };

  // ── FIRST-TIME CHECK ───────────────────────────────────────
  const checkEmail = () => {
    setError("");
    if (!EMAIL_RE.test(email.trim())) { setError("❌ Please enter a valid email address."); return; }
    const passwords = loadHospPasswords();
    const id = emailToId(email.trim());
    if (passwords[id]) {
      setView("login-pass");
    } else {
      setView("first-time");
    }
  };

  // ── FIRST-TIME PASSWORD SETUP ──────────────────────────────
  const handleSetPassword = () => {
    setError("");
    if (newPass.length < 6) { setError(t("hospErrPassShort")); return; }
    if (newPass !== confirmPass) { setError(t("hospErrPassMismatch")); return; }

    const passwords = loadHospPasswords();
    const id = emailToId(email.trim());
    const name = email.split("@")[0].replace(/[._]/g," ").replace(/\b\w/g,c=>c.toUpperCase());
    passwords[id]          = simpleHash(newPass);
    passwords[id+"_name"]  = name;
    saveHospPasswords(passwords);

    const session = { email: email.trim(), name, id };
    if (rememberMe) saveHospSession(session);
    setHospName(name);
    setLoggedEmail(email.trim());
    setView("portal");

    if (!bloodStock[id]) {
      setBloodStock(prev => ({ ...prev, [id]: { ...INITIAL_BLOOD_STOCK.h1 } }));
    }
  };

  const handleLogout = () => {
    clearHospSession();
    setView("login");
    setEmail(""); setPassword(""); setNewPass(""); setConfirmPass("");
    setHospName(""); setLoggedEmail(""); setError("");
  };

  const applyChanges = () => {
    const id = emailToId(loggedEmail);
    const current = bloodStock[id] || {};
    const newStock = { ...current };
    const newHistory = [...history];

    BLOOD_GROUPS.forEach(bg => {
      const val = parseInt(adjustments[bg], 10);
      if (isNaN(val) || val === 0) return;
      const prev = current[bg] ?? 0;
      const next = Math.max(0, prev + val);
      newStock[bg] = next;
      newHistory.unshift({ time: new Date().toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"}), bg, change:val, from:prev, to:next });
    });

    setBloodStock(prev => ({ ...prev, [id]: newStock }));
    setHistory(newHistory.slice(0,20));
    setAdjustments(Object.fromEntries(BLOOD_GROUPS.map(bg=>[bg,""])));
    setSaved(true);
    setTimeout(()=>setSaved(false), 2500);
  };

  // ──────────────────────────────────────────────────────────
  // VIEWS
  // ──────────────────────────────────────────────────────────

  // ── EMAIL ENTRY ────────────────────────────────────────────
  if (view === "login") return (
    <div className="main" style={{ maxWidth:480 }}>
      <div className="form-card">
        <div style={{ textAlign:"center",marginBottom:"1.75rem" }}>
          <div style={{ fontSize:"3rem",marginBottom:"0.5rem" }}>🏥</div>
          <h2 className="form-title">{t("hospLoginTitle")}</h2>
          <p className="form-subtitle" style={{ marginBottom:0 }}>{t("hospPortalSub")}</p>
        </div>
        {error && <div style={{ background:"var(--urgent-bg)",border:"1px solid var(--urgent-border)",borderRadius:8,padding:"0.75rem",marginBottom:"1rem",fontSize:"0.85rem",color:"var(--red-dark)",fontWeight:500 }}>{error}</div>}
        <div className="form-group full" style={{ marginBottom:"1rem" }}>
          <label>{t("hospEmailLbl")}</label>
          <input type="email" value={email} onChange={e=>{setEmail(e.target.value);setError("");}}
            placeholder={t("hospEmailPH")} onKeyDown={e=>e.key==="Enter"&&checkEmail()}/>
        </div>
        <div style={{ marginBottom:"1rem",fontSize:"0.78rem",color:"var(--muted)",background:"var(--surface)",borderRadius:8,padding:"0.75rem",border:"1px solid var(--border)" }}>
          💡 Enter any valid hospital email. First time? You'll be asked to create a password.
          <br/><br/>
          <strong style={{ color:"var(--gray)" }}>Demo:</strong>{" "}
          <span style={{ color:"var(--red)",cursor:"pointer" }} onClick={()=>setEmail("blood@birhospital.com")}>blood@birhospital.com</span>
        </div>
        <button className="form-submit" onClick={checkEmail}>Continue →</button>
      </div>
    </div>
  );

  // ── PASSWORD ENTRY (returning user) ───────────────────────
  if (view === "login-pass") return (
    <div className="main" style={{ maxWidth:480 }}>
      <div className="form-card">
        <div style={{ textAlign:"center",marginBottom:"1.75rem" }}>
          <div style={{ fontSize:"2.5rem",marginBottom:"0.5rem" }}>🏥</div>
          <h2 className="form-title">{t("hospLoginTitle")}</h2>
          <p style={{ fontSize:"0.85rem",color:"var(--muted)",marginTop:4 }}>{email}</p>
        </div>
        {error && <div style={{ background:"var(--urgent-bg)",border:"1px solid var(--urgent-border)",borderRadius:8,padding:"0.75rem",marginBottom:"1rem",fontSize:"0.85rem",color:"var(--red-dark)",fontWeight:500 }}>{error}</div>}
        <div className="form-group full" style={{ marginBottom:"1rem" }}>
          <label>{t("hospPassLbl")}</label>
          <div style={{ position:"relative" }}>
            <input type={showPass?"text":"password"} value={password}
              onChange={e=>{setPassword(e.target.value);setError("");}}
              placeholder={t("hospPassPH")} onKeyDown={e=>e.key==="Enter"&&handleLogin()}
              style={{ width:"100%",paddingRight:"3rem" }}/>
            <button type="button" onClick={()=>setShowPass(s=>!s)}
              style={{ position:"absolute",right:"0.75rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:"1rem",color:"var(--muted)" }}>
              {showPass?"🙈":"👁️"}
            </button>
          </div>
        </div>
        <label style={{ display:"flex",alignItems:"center",gap:"10px",cursor:"pointer",fontSize:"0.875rem",color:"var(--gray)",marginBottom:"1rem",userSelect:"none" }}>
          <input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)}
            style={{ width:16,height:16,accentColor:"var(--red)" }}/>
          {t("rememberMeHosp")}
        </label>
        <button className="form-submit" onClick={handleLogin}>{t("btnHospLogin")}</button>
        <button onClick={()=>setView("login")} style={{ width:"100%",background:"none",border:"none",cursor:"pointer",marginTop:"0.75rem",fontSize:"0.82rem",color:"var(--muted)",fontFamily:"inherit" }}>← Use different email</button>
      </div>
    </div>
  );

  // ── FIRST-TIME PASSWORD CREATION ──────────────────────────
  if (view === "first-time") return (
    <div className="main" style={{ maxWidth:480 }}>
      <div className="form-card">
        <div style={{ textAlign:"center",marginBottom:"1.75rem" }}>
          <div style={{ fontSize:"2.5rem",marginBottom:"0.5rem" }}>🔐</div>
          <h2 className="form-title">{t("hospFirstTimeTitle")}</h2>
          <p style={{ fontSize:"0.85rem",color:"var(--muted)",marginTop:4 }}>{email}</p>
          <p className="form-subtitle" style={{ marginBottom:0 }}>{t("hospFirstTimeSub")}</p>
        </div>
        {error && <div style={{ background:"var(--urgent-bg)",border:"1px solid var(--urgent-border)",borderRadius:8,padding:"0.75rem",marginBottom:"1rem",fontSize:"0.85rem",color:"var(--red-dark)",fontWeight:500 }}>{error}</div>}
        <div className="form-group full" style={{ marginBottom:"1rem" }}>
          <label>{t("hospNewPass")}</label>
          <div style={{ position:"relative" }}>
            <input type={showPass?"text":"password"} value={newPass}
              onChange={e=>{setNewPass(e.target.value);setError("");}}
              placeholder="Min 6 characters" style={{ width:"100%",paddingRight:"3rem" }}/>
            <button type="button" onClick={()=>setShowPass(s=>!s)}
              style={{ position:"absolute",right:"0.75rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:"1rem",color:"var(--muted)" }}>
              {showPass?"🙈":"👁️"}
            </button>
          </div>
        </div>
        <div className="form-group full" style={{ marginBottom:"1rem" }}>
          <label>{t("hospConfirmPass")}</label>
          <input type={showPass?"text":"password"} value={confirmPass}
            onChange={e=>{setConfirmPass(e.target.value);setError("");}}
            placeholder="Re-enter password"/>
        </div>
        <label style={{ display:"flex",alignItems:"center",gap:"10px",cursor:"pointer",fontSize:"0.875rem",color:"var(--gray)",marginBottom:"1rem",userSelect:"none" }}>
          <input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)}
            style={{ width:16,height:16,accentColor:"var(--red)" }}/>
          {t("rememberMeHosp")}
        </label>
        <button className="form-submit" onClick={handleSetPassword}>{t("btnHospSetPass")}</button>
        <button onClick={()=>setView("login")} style={{ width:"100%",background:"none",border:"none",cursor:"pointer",marginTop:"0.75rem",fontSize:"0.82rem",color:"var(--muted)",fontFamily:"inherit" }}>← Use different email</button>
      </div>
    </div>
  );

  // ── PORTAL ─────────────────────────────────────────────────
  const id      = emailToId(loggedEmail);
  const current = bloodStock[id] || Object.fromEntries(BLOOD_GROUPS.map(bg=>[bg,0]));
  const total   = Object.values(current).reduce((s,v)=>s+(v??0),0);

  return (
    <div className="main">
      <div className="section-header">
        <div>
          <h2 className="section-title">🏥 <span>{hospName || loggedEmail.split("@")[0]}</span></h2>
          <p style={{ fontSize:"0.82rem",color:"var(--muted)",marginTop:4 }}>
            {t("hospLoggedIn")} · {t("totalUnits")}: <strong>{total}</strong>
          </p>
        </div>
        <button onClick={handleLogout}
          style={{ background:"none",border:"1.5px solid var(--border)",borderRadius:8,padding:"0.5rem 1rem",cursor:"pointer",fontSize:"0.82rem",color:"var(--muted)",fontFamily:"inherit" }}>
          {t("hospLogout")}
        </button>
      </div>

      {saved && (
        <div style={{ background:"var(--green-bg)",border:"1.5px solid var(--green)",borderRadius:10,padding:"0.875rem 1.25rem",marginBottom:"1.25rem",color:"var(--green)",fontWeight:600,display:"flex",alignItems:"center",gap:"8px" }}>
          ✅ {t("stockUpdated")}
        </div>
      )}

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.5rem" }}>
        {/* Current stock */}
        <div>
          <h3 style={{ fontFamily:"Playfair Display, serif",fontSize:"1.15rem",fontWeight:700,marginBottom:"1rem" }}>📊 {t("bloodStockTitle")}</h3>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem" }}>
            {BLOOD_GROUPS.map(bg=>(
              <div key={bg} style={{ background:"white",border:`2px solid ${STOCK_COLOR(current[bg]??0)}33`,borderRadius:12,padding:"1rem",textAlign:"center" }}>
                <div style={{ fontFamily:"Playfair Display, serif",fontWeight:900,fontSize:"1.6rem",color:"var(--red)",lineHeight:1 }}>{bg}</div>
                <div style={{ fontWeight:700,fontSize:"1.4rem",color:STOCK_COLOR(current[bg]??0),margin:"6px 0 4px" }}>{current[bg]??0}</div>
                <div style={{ fontSize:"0.68rem",fontWeight:600,color:STOCK_COLOR(current[bg]??0),textTransform:"uppercase",letterSpacing:"0.05em" }}>
                  {(current[bg]??0)===0?t("outOfStock"):(current[bg]??0)<=5?t("lowStock"):t("unitsLabel")}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Adjust stock */}
        <div>
          <h3 style={{ fontFamily:"Playfair Display, serif",fontSize:"1.15rem",fontWeight:700,marginBottom:"0.5rem" }}>✏️ {t("bloodStockSub")}</h3>
          <p style={{ fontSize:"0.78rem",color:"var(--muted)",marginBottom:"1rem" }}>Enter + to add units, − to remove (e.g. +5 or -2).</p>
          <div style={{ display:"flex",flexDirection:"column",gap:"0.6rem" }}>
            {BLOOD_GROUPS.map(bg=>(
              <div key={bg} style={{ display:"flex",alignItems:"center",gap:"0.75rem",background:"white",borderRadius:10,padding:"0.6rem 0.875rem",border:"1.5px solid var(--border)" }}>
                <div style={{ fontFamily:"Playfair Display, serif",fontWeight:700,fontSize:"1.05rem",color:"var(--red)",width:36,flexShrink:0 }}>{bg}</div>
                <div style={{ flex:1,fontSize:"0.8rem",color:"var(--muted)" }}>
                  Current: <strong style={{ color:STOCK_COLOR(current[bg]??0) }}>{current[bg]??0}</strong>
                </div>
                <div style={{ display:"flex",gap:"4px",alignItems:"center" }}>
                  <button onClick={()=>setAdjustments(a=>({...a,[bg]:String((parseInt(a[bg])||0)-1)}))}
                    style={{ width:28,height:28,borderRadius:6,border:"1.5px solid var(--border)",background:"var(--surface)",cursor:"pointer",fontWeight:700,fontSize:"1rem",display:"flex",alignItems:"center",justifyContent:"center" }}>−</button>
                  <input type="number" value={adjustments[bg]}
                    onChange={e=>setAdjustments(a=>({...a,[bg]:e.target.value}))}
                    placeholder="0" style={{ width:60,textAlign:"center",border:"1.5px solid var(--border)",borderRadius:6,padding:"4px",fontFamily:"inherit",fontSize:"0.875rem",outline:"none" }}/>
                  <button onClick={()=>setAdjustments(a=>({...a,[bg]:String((parseInt(a[bg])||0)+1)}))}
                    style={{ width:28,height:28,borderRadius:6,border:"1.5px solid var(--green)",background:"var(--green-bg)",cursor:"pointer",fontWeight:700,fontSize:"1rem",color:"var(--green)",display:"flex",alignItems:"center",justifyContent:"center" }}>+</button>
                </div>
              </div>
            ))}
          </div>
          <button className="form-submit" onClick={applyChanges} style={{ marginTop:"1.25rem" }}>{t("btnUpdateStock")}</button>
          <div style={{ marginTop:"1rem",display:"flex",gap:"0.5rem",flexWrap:"wrap" }}>
            <button onClick={()=>setAdjustments(Object.fromEntries(BLOOD_GROUPS.map(bg=>[bg,""])))}
              style={{ fontSize:"0.75rem",padding:"0.35rem 0.75rem",borderRadius:6,border:"1.5px solid var(--border)",background:"var(--surface)",cursor:"pointer",fontFamily:"inherit" }}>Clear All</button>
            <button onClick={()=>setAdjustments(Object.fromEntries(BLOOD_GROUPS.map(bg=>[bg,"5"])))}
              style={{ fontSize:"0.75rem",padding:"0.35rem 0.75rem",borderRadius:6,border:"1.5px solid var(--green)",background:"var(--green-bg)",cursor:"pointer",fontFamily:"inherit",color:"var(--green)",fontWeight:600 }}>+5 All Groups</button>
            <button onClick={()=>setAdjustments(Object.fromEntries(BLOOD_GROUPS.map(bg=>[bg,String(-(current[bg]??0))])))}
              style={{ fontSize:"0.75rem",padding:"0.35rem 0.75rem",borderRadius:6,border:"1.5px solid var(--red)",background:"var(--red-light)",cursor:"pointer",fontFamily:"inherit",color:"var(--red-dark)",fontWeight:600 }}>Zero Out All</button>
          </div>
        </div>
      </div>

      {history.length>0 && (
        <div style={{ marginTop:"1.75rem" }}>
          <h3 style={{ fontFamily:"Playfair Display, serif",fontSize:"1.1rem",fontWeight:700,marginBottom:"0.875rem" }}>🕐 {t("stockHistory")}</h3>
          <div style={{ background:"white",borderRadius:12,border:"1.5px solid var(--border)",overflow:"hidden" }}>
            {history.map((h,i)=>(
              <div key={i} style={{ display:"flex",alignItems:"center",gap:"1rem",padding:"0.75rem 1rem",borderBottom:i<history.length-1?"1px solid var(--border)":"none",fontSize:"0.82rem" }}>
                <div style={{ color:"var(--muted)",flexShrink:0 }}>{h.time}</div>
                <div style={{ fontFamily:"Playfair Display, serif",fontWeight:700,color:"var(--red)",flexShrink:0 }}>{h.bg}</div>
                <div style={{ flex:1 }}>
                  <span style={{ fontWeight:600,color:h.change>0?"var(--green)":"var(--red)" }}>
                    {h.change>0?`+${h.change}`:h.change} {h.change>0?t("addedUnits"):t("removedUnits")}
                  </span>
                  <span style={{ color:"var(--muted)" }}> · {h.from} → {h.to} units</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
