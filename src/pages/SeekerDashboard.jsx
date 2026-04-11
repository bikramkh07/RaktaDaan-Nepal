// src/pages/SeekerDashboard.jsx
import RequestCard from "../components/RequestCard";

export default function SeekerDashboard({ t, np, requests, donors, markReceived, acceptRequest, showToast, setPage }) {
  const renderStars = r => "★".repeat(Math.floor(r)) + (r%1>=0.5?"½":"");

  return (
    <div className="main">
      <div className="section-header">
        <h2 className="section-title">
          {np ? <>मेरा <span>अनुरोधहरू</span></> : <>My <span>Requests</span></>}
        </h2>
        <button className="btn-primary" style={{padding:"0.5rem 1rem",fontSize:"0.875rem"}}
          onClick={() => setPage("create-request")}>{t("btnNewReq")}</button>
      </div>

      <div className="cards-grid">
        {requests.filter(r => !r.accepted).map(r => (
          <RequestCard key={r.id} r={r} t={t} showToast={showToast}
            markReceived={markReceived} acceptRequest={acceptRequest} seekerView/>
        ))}
      </div>

      <div className="section-header" style={{marginTop:"2rem"}}>
        <h2 className="section-title">
          {np ? <>दाताहरू <span>खोज्नुस्</span></> : <>Find <span>Donors</span></>}
        </h2>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"0.75rem"}}>
        {donors.slice(0,5).map(d => (
          <div key={d.id} className="donor-card">
            <div className="donor-photo">
              {d.photo ? <img src={d.photo} alt={d.name}/> : d.avatar}
            </div>
            <div className="donor-info">
              <div className="donor-name"><span className={`avail-dot ${d.available?"on":"off"}`}/>{d.name}</div>
              <div className="donor-meta">
                {d.blood} · {d.district} · {d.distance} {t("km")} ·{" "}
                <span className="stars">{renderStars(d.rating)}</span> {d.rating}
              </div>
            </div>
            <button className="quick-call"
              onClick={() => showToast(`${t("tCall")} ${d.name}...`,"info")}>{t("btnCall")}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
