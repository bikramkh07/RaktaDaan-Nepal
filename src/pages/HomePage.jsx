// src/pages/HomePage.jsx
import RequestCard from "../components/RequestCard";
import HeroCard    from "../components/HeroCard";
import WaBanner    from "../components/WaBanner";

export default function HomePage({ t, np, setPage, requestBloodNav, requests, heroes, markReceived, acceptRequest, showToast, donorUser, seekerUser }) {

  return (
    <>
      {/* ── HERO SECTION ── */}
      <div className="hero">
        <div className="hero-eyebrow">{t("eyebrow")}</div>
        <h1>{t("h1a")} <em>{t("h1b")}</em><br/>{t("h1c")}</h1>
        <p>{t("heroSub")}</p>
        <div className="hero-actions">
          {/* Find Blood Now → goes DIRECTLY to Find Blood page, no login required */}
          <button className="btn-primary" onClick={() => setPage("find-blood")}>
            {t("btnFind")}
          </button>
          {/* Request Blood → seeker login/register flow */}
          <button className="btn-secondary" onClick={() => requestBloodNav()}>
            {t("btnReq")}
          </button>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="stats-strip">
        {[["12,847",t("statDonors")],["2,341",t("statRequests")],["9,832",t("statLives")],["187",t("statHospitals")]].map(([n,l]) => (
          <div className="stat-item" key={l}>
            <span className="stat-num">{n}</span><span className="stat-label">{l}</span>
          </div>
        ))}
      </div>

      <div className="main">
        {/* ── URGENT REQUESTS ── */}
        <div className="section-header">
          <h2 className="section-title">🚨 <span>{t("urgentNear")}</span></h2>
          <button className="nav-btn" style={{color:"var(--red)",fontWeight:600}}
            onClick={() => setPage("find-blood")}>{t("viewAll")}</button>
        </div>
        <div className="cards-grid">
          {requests.filter(r => r.type==="urgent" && !r.received).slice(0,3).map(r => (
            <RequestCard key={r.id} r={r} t={t} showToast={showToast}
              markReceived={markReceived} acceptRequest={acceptRequest}
              seekerView={!!seekerUser} donorView={!!donorUser}/>
          ))}
        </div>

        {/* ── CTA BLOCKS ── */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"1rem",marginTop:"2rem",marginBottom:"1rem"}}>
          {/* Donor registration */}
          <div style={{background:"var(--ink2)",borderRadius:14,padding:"1.5rem",cursor:"pointer",border:"1.5px solid var(--red)"}}
            onClick={() => setPage("register")}>
            <div style={{fontSize:"2rem",marginBottom:"0.75rem"}}>❤️</div>
            <h3 style={{fontFamily:"Playfair Display, serif",color:"white",fontSize:"1.05rem",marginBottom:"0.5rem"}}>{t("ctaDonateTitle")}</h3>
            <p style={{color:"var(--muted)",fontSize:"0.82rem",lineHeight:1.6}}>{t("ctaDonateDesc")}</p>
            <div style={{color:"var(--red)",fontWeight:600,fontSize:"0.82rem",marginTop:"0.75rem"}}>{t("ctaDonateBtn")}</div>
          </div>
          {/* Seeker / need blood */}
          <div style={{background:"var(--urgent-bg)",borderRadius:14,padding:"1.5rem",cursor:"pointer",border:"1.5px solid var(--red)"}}
            onClick={() => requestBloodNav()}>
            <div style={{fontSize:"2rem",marginBottom:"0.75rem"}}>🏥</div>
            <h3 style={{fontFamily:"Playfair Display, serif",color:"var(--ink)",fontSize:"1.05rem",marginBottom:"0.5rem"}}>{t("ctaNeedTitle")}</h3>
            <p style={{color:"var(--muted)",fontSize:"0.82rem",lineHeight:1.6}}>{t("ctaNeedDesc")}</p>
            <div style={{color:"var(--red)",fontWeight:600,fontSize:"0.82rem",marginTop:"0.75rem"}}>{t("ctaNeedBtn")}</div>
          </div>
          {/* Hospital */}
          <div style={{background:"#EBF4FF",borderRadius:14,padding:"1.5rem",cursor:"pointer",border:"1.5px solid #BFDBFE"}}
            onClick={() => setPage("hospital-portal")}>
            <div style={{fontSize:"2rem",marginBottom:"0.75rem"}}>🏦</div>
            <h3 style={{fontFamily:"Playfair Display, serif",color:"var(--ink)",fontSize:"1.05rem",marginBottom:"0.5rem"}}>{t("ctaHospTitle")}</h3>
            <p style={{color:"var(--muted)",fontSize:"0.82rem",lineHeight:1.6}}>{t("ctaHospDesc")}</p>
            <div style={{color:"#2563EB",fontWeight:600,fontSize:"0.82rem",marginTop:"0.75rem"}}>{t("ctaHospBtn")}</div>
          </div>
        </div>

        {/* ── HEROES PREVIEW ── */}
        {heroes.filter(r=>r.donorName).length > 0 && (
          <>
            <div className="section-header" style={{marginTop:"2rem"}}>
              <h2 className="section-title">🏆 <span>{t("heroesTitle")}</span></h2>
              <button className="nav-btn" style={{color:"var(--gold)",fontWeight:600}}
                onClick={() => setPage("heroes")}>{t("viewHeroes")}</button>
            </div>
            <div className="heroes-grid">
              {heroes.filter(r=>r.donorName).slice(0,3).map(r=>(
                <HeroCard key={r.id} r={r} t={t} np={np}/>
              ))}
            </div>
          </>
        )}

        <WaBanner t={t} showToast={showToast}/>
      </div>
    </>
  );
}
