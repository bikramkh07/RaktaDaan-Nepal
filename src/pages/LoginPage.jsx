// src/pages/LoginPage.jsx
// Unified login page with tab switcher: Donor | Seeker
// Called from Navbar "Login" button, or from "Request Blood" returning-user path.

import { useState } from "react";
import { loginAPI } from "../services/api";

export default function LoginPage({ t, setPage, handleDonorLogin, handleSeekerLogin, showToast, initialTab = "seeker", context = "" }) {
  const [tab,        setTab]        = useState(initialTab); // "donor" | "seeker"
  const [identifier, setIdentifier] = useState("");
  const [password,   setPassword]   = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error,      setError]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const [showPass,   setShowPass]   = useState(false);

  // Clear form when switching tab
  const switchTab = t => { setTab(t); setIdentifier(""); setPassword(""); setError(""); };

  const submit = async () => {
    setError("");
    if (!identifier.trim() || !password.trim()) { setError(t("loginErrEmpty")); return; }
    setLoading(true);

    try {
        const response = await loginAPI({
            phone: identifier.trim(),
            password,
            role: tab
        });
        
        if (tab === "donor") {
            handleDonorLogin(response.user, response.token, rememberMe);
            showToast(`${t("tLogin")} ${response.user.name}`, "success");
        } else {
            handleSeekerLogin(response.user, response.token, rememberMe, context === "request" ? "create-request" : null); 
            showToast(`${t("tLogin")} ${response.user.name}`, "success");
        }
    } catch (e) {
        if (e.response?.data?.message) {
            setError(e.response.data.message);
        } else {
            setError(t("loginErrCredentials") || "Invalid credentials.");
        }
    } finally {
        setLoading(false);
    }
  };

  const isRequestContext = context === "request";

  return (
    <div className="main" style={{ maxWidth: 520 }}>
      <div className="form-card">
        {/* Tab switcher: Hide when requesting blood */}
        {!isRequestContext && (
          <div style={{ display:"flex", gap:"0.5rem", marginBottom:"1.75rem" }}>
            <button
              className={`tab ${tab==="seeker"?"active":""}`}
              style={{ flex:1, padding:"0.75rem", fontSize:"0.9rem" }}
              onClick={() => switchTab("seeker")}>
              🏥 Seeker Login
            </button>
            <button
              className={`tab ${tab==="donor"?"active":""}`}
              style={{ flex:1, padding:"0.75rem", fontSize:"0.9rem" }}
              onClick={() => switchTab("donor")}>
              ❤️ Donor Login
            </button>
          </div>
        )}

        {/* Header */}
        <div style={{ textAlign:"center", marginBottom:"1.5rem" }}>
          <div style={{ fontSize:"2.5rem", marginBottom:"0.5rem" }}>
            {tab === "donor" ? "❤️" : "🏥"}
          </div>
          <h2 className="form-title">
            {isRequestContext ? "Request Blood" : t("loginTitle")}
          </h2>
          <p className="form-subtitle" style={{ marginBottom:0 }}>
            {isRequestContext 
              ? "Sign in to post an urgent or normal blood request."
              : (tab === "donor"
                  ? "Sign in to access your donor dashboard and accept requests."
                  : "Sign in to find blood or post a blood request.")}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background:"var(--urgent-bg)", border:"1px solid var(--urgent-border)", borderRadius:8, padding:"0.75rem 1rem", marginBottom:"1.25rem", fontSize:"0.85rem", color:"var(--red-dark)", fontWeight:500 }}>
            {error}
          </div>
        )}

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div className="form-group full">
            <label>{t("loginIdentifier")}</label>
            <input value={identifier} onChange={e => { setIdentifier(e.target.value); setError(""); }}
              onKeyDown={e => e.key==="Enter" && submit()}
              placeholder={t("loginIdentifierPH")} type="text" autoComplete="username"/>
          </div>

          <div className="form-group full">
            <label>{t("loginPass")}</label>
            <div style={{ position:"relative" }}>
              <input value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
                onKeyDown={e => e.key==="Enter" && submit()}
                placeholder={t("loginPassPH")} type={showPass?"text":"password"}
                autoComplete="current-password" style={{ width:"100%", paddingRight:"3rem" }}/>
              <button type="button" onClick={() => setShowPass(s=>!s)}
                style={{ position:"absolute",right:"0.75rem",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:"1rem",color:"var(--muted)" }}>
                {showPass?"🙈":"👁️"}
              </button>
            </div>
          </div>

          <label style={{ display:"flex",alignItems:"center",gap:"8px",cursor:"pointer",fontSize:"0.875rem",color:"var(--gray)",userSelect:"none" }}>
            <input type="checkbox" checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)}
              style={{ width:16,height:16,accentColor:"var(--red)",cursor:"pointer" }}/>
            {t("rememberMe")}
          </label>

          <button className="form-submit" onClick={submit} disabled={loading}
            style={{ marginTop:"0.25rem", opacity:loading?0.7:1, cursor:loading?"not-allowed":"pointer" }}>
            {loading ? "⏳ Signing in..." : t("btnLogin")}
          </button>
        </div>

        {/* Register link */}
        <p style={{ textAlign:"center", marginTop:"1.25rem", fontSize:"0.85rem", color:"var(--muted)" }}>
          {tab === "donor" ? (
            <>Don't have an account?{" "}
              <span style={{ color:"var(--red)",cursor:"pointer",fontWeight:600 }}
                onClick={() => setPage("register")}>Register as Donor →</span></>
          ) : (
            <>New here?{" "}
              <span style={{ color:"var(--red)",cursor:"pointer",fontWeight:600 }}
                onClick={() => setPage("register-seeker")}>Register as Seeker →</span></>
          )}
        </p>
      </div>
    </div>


  );
}
