// src/pages/DonorDashboard.jsx
import RequestCard from "../components/RequestCard";
import WaBanner from "../components/WaBanner";

export default function DonorDashboard({ t, np, requests, markReceived, acceptRequest, showToast, donorAvail, setDonorAvail, donorPhoto, donorName, donorBlood, donorDonations, donorUser }) {
  const daysSince = d => Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  const lastDonationDate = donorUser?.lastDonation || "2024-10-15";
  const eligPct   = Math.min(100, (daysSince(lastDonationDate) / 90) * 100);
  const eligLeft  = Math.max(0, 90 - daysSince(lastDonationDate));
  const displayName = donorName || "Donor";
  const displayBlood = donorBlood || "O+";
  const totalDonations = donorDonations || 0;
  // FIX: Use actual donor data instead of hardcoded values
  const displayCity = donorUser?.city || "Unknown";
  const displayDistrict = donorUser?.district || "Unknown";
  const displayPhone = donorUser?.phone ? `+977-${donorUser.phone}` : "";
  const displayRating = donorUser?.rating || 5.0;

  return (
    <div className="main">
      {/* Profile hero */}
      <div className="profile-hero">
        <div className="profile-avatar-lg">
          {donorPhoto ? <img src={donorPhoto} alt="profile"/> : displayName.split(" ").map(w=>w[0]).join("")}
        </div>
        <div className="profile-info">
          <h2>{displayName}</h2>
          <p>📍 {displayCity}, {displayDistrict} {displayPhone && `· ${displayPhone}`}</p>
          <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
            <span className="chip green">{t("dbAvail")}</span>
            <span className="chip blue">{t("dbRating")} {displayRating}</span>
            <span className="chip red">{totalDonations} {t("dbDonations")}</span>
            {totalDonations >= 3 && (
              <span className="chip" style={{background:"var(--ink2)",color:"var(--gold)"}}>🏆 Hero</span>
            )}
          </div>
        </div>
        <div className="profile-blood">{displayBlood}</div>
      </div>

      {/* Stats */}
      <div className="profile-stats">
        {[[String(totalDonations), t("dbTotal")], ["3 mo", t("dbNextElig")], [String(Math.max(0, totalDonations - 1)), t("dbLives")]].map(([n,l]) => (
          <div key={l} className="pstat"><div className="pstat-num">{n}</div><div className="pstat-label">{l}</div></div>
        ))}
      </div>

      {/* Eligibility bar */}
      <div className="elig-bar">
        <div className="elig-title">
          {t("dbEligTitle")}
          <span style={{marginLeft:"auto",fontSize:"0.72rem",fontWeight:400,color:"var(--muted)"}}>
            {t("dbLastDon")} {new Date(lastDonationDate).toLocaleDateString("en-US", {month:"short", day:"numeric", year:"numeric"})}
          </span>
        </div>
        <div className="elig-track">
          <div className="elig-fill" style={{width:`${eligPct}%`, background: eligPct>80?"var(--green)":eligPct>50?"var(--gold)":"var(--red)"}}/>
        </div>
        <div className="elig-meta">
          <span>{eligPct>=100 ? t("dbEligOk") : `⏳ ${eligLeft} ${t("dbDaysLeft")}`}</span>
          <span>{t("dbDayRule")}</span>
        </div>
      </div>

      {/* Heroes progress */}
      {totalDonations < 3 && (
        <div style={{background:"#FBF5E7",border:"1px solid #F0DDA8",borderRadius:10,padding:"0.875rem 1rem",marginBottom:"1rem",fontSize:"0.82rem",color:"#8B6000",display:"flex",alignItems:"center",gap:"8px"}}>
          🏆 <strong>{3 - totalDonations} more donation{3-totalDonations!==1?"s":""}</strong> until you appear in Blood Heroes!
        </div>
      )}

      {/* Availability toggle */}
      <div className="toggle-wrap" style={{marginBottom:"1rem"}}>
        <div>
          <div className="toggle-label">{donorAvail?t("dbAvailOn"):t("dbAvailOff")}</div>
          <div style={{fontSize:"0.76rem",color:"var(--muted)"}}>{donorAvail?t("dbAvailOnDesc"):t("dbAvailOffDesc")}</div>
        </div>
        <button className={`toggle ${donorAvail?"on":"off"}`}
          onClick={() => { setDonorAvail(a=>!a); showToast(donorAvail?t("tAvailOff"):t("tAvailOn"), donorAvail?"info":"success"); }}/>
      </div>

      {/* Nearby requests */}
      <div className="section-header">
        <h2 className="section-title">
          {np ? <>नजिकका <span>अनुरोधहरू</span></> : <>Requests <span>Near You</span></>}
        </h2>
      </div>
      <div className="cards-grid">
        {requests.filter(r => !r.received && !r.accepted).slice(0,4).map(r => (
          <RequestCard key={r.id} r={r} t={t} showToast={showToast}
            markReceived={markReceived} acceptRequest={acceptRequest} donorView donorUser={donorUser}/>
        ))}
      </div>

      <div className="wa-banner" style={{marginTop:"1.5rem"}}>
        <div className="wa-icon">💬</div>
        <div className="wa-text"><h4>{t("waAlertTitle")}</h4><p>{t("waAlertDesc")}</p></div>
        <button className="wa-btn" onClick={() => showToast(t("tWaOpen"),"info")}>{t("btnOpenWa")}</button>
      </div>
    </div>
  );
}
