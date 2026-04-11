// src/components/RequestCard.jsx
export default function RequestCard({ r, t, showToast, markReceived, acceptRequest, donorView=false, seekerView=false, donorUser=null }) {
  const expiring = r.hours_left <= 2;

  if (r.received) {
    return (
      <div className="request-card received-card">
        <div className="card-header">
          <div className="blood-badge received">{r.blood}</div>
          <div className="card-badges">
            <span className="urgency-badge done">{t("receivedPublic")}</span>
          </div>
        </div>
        <div className="card-body">
          <h3>{r.hospital}</h3>
          <div className="card-detail">📍 {r.location}</div>
          <div className="card-detail">🧑 {t("reqBy")}: {r.seeker?.name || "Unknown"}</div>
          {r.patient_name && <div className="card-detail">🏥 Patient: {r.patient_name}</div>}
          {r.patient_ward && <div className="card-detail">🛏️ Ward: {r.patient_ward}</div>}
        </div>
        <div className="received-banner">
          <div className="received-donor-photo">
            {r.donor?.photo ? <img src={r.donor.photo} alt={r.donor.name}/> : r.donor?.name?.[0] ?? "❤"}
          </div>
          <div className="received-info">
            <strong>{t("donorCredited")} {r.donor?.name || "Anonymous"}</strong>
            <span>🩸 {r.blood} · {r.units} {r.units>1?t("unitN"):t("unit1")}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`request-card ${r.type}`}>
      <div className="card-header">
        <div className="blood-badge">{r.blood}</div>
        <div className="card-badges">
          <span className={`urgency-badge ${r.type}`}>
            {r.type==="urgent" ? t("tabUrgent") : t("tabNormal")}
          </span>
          <span className="timer-badge"
            style={expiring?{background:"#C8102E",color:"#fff",borderColor:"#C8102E"}:{}}>
            ⏱ {r.hours_left}{t("hLeft")}
          </span>
        </div>
      </div>

      <div className="card-body">
        <h3>{r.hospital}</h3>
        <div className="card-detail">📍 {r.location}</div>
        <div className="card-detail">🧑 {t("reqBy")}: {r.seeker?.name || "Unknown"}</div>
        {r.patient_name && <div className="card-detail">🏥 Patient: {r.patient_name}</div>}
        {r.patient_ward && <div className="card-detail">🛏️ Ward: {r.patient_ward}</div>}
        <div className="card-detail">🩸 {r.units} {r.units>1?t("unitN"):t("unit1")} · {r.condition}</div>
        <div className="card-detail">🕐 {t("postedAt")} {new Date(r.created_at).toLocaleDateString()}</div>
      </div>

      <div className="card-footer">
        <div style={{display:"flex",gap:"6px",flexWrap:"wrap",alignItems:"center"}}>
          <span style={{fontSize:"0.76rem",color:"var(--muted)"}}>📍 {r.distance} {t("km")}</span>
          {r.compensation>0 && <span className="comp-badge">💰 NPR {r.compensation} {t("travelAid")}</span>}
        </div>
        <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
          {donorView && (
            <button className="quick-call" style={{background:"var(--green)",fontSize:"0.78rem"}}
              onClick={() => {
                if (acceptRequest) acceptRequest(r.id);
                showToast(t("tAccepted"), "success");
              }}>
              {t("btnAccept")}
            </button>
          )}
          {seekerView && !r.received && (
            <button className="btn-received"
              onClick={() => {
                markReceived(r.id);
              }}>
              {t("btnReceived")}
            </button>
          )}
          <button className="quick-call"
            onClick={() => showToast(`${t("tCall")} ${r.seeker?.name || "Unknown"}...`,"info")}>
            {t("btnCall")}
          </button>
        </div>
      </div>
    </div>
  );
}
