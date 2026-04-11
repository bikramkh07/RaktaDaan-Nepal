// src/components/HeroCard.jsx
export default function HeroCard({ r, t, np, donationCount = 1 }) {
  return (
    <div className="hero-card">
      <div className="hero-card-photo">
        {r.donorPhoto
          ? <img src={r.donorPhoto} alt={r.donorName}/>
          : r.donorName?.[0] ?? "❤"
        }
      </div>
      <h3>{r.donorName}</h3>
      <p style={{fontSize:"0.8rem",color:"var(--muted)",marginTop:2}}>
        {r.blood} · {r.hospital}
      </p>
      <p style={{fontSize:"0.75rem",color:"var(--muted)",marginTop:2}}>
        {t("patient")}: {r.seeker?.name || "Unknown"} · {r.units} {t("units")}
      </p>
      <div className="hero-badge">{t("lifeSaved")}</div>
      {donationCount >= 3 && (
        <div style={{
          marginTop:"6px",background:"var(--ink2)",color:"var(--gold)",
          borderRadius:999,padding:"3px 10px",fontSize:"0.7rem",
          fontWeight:700,display:"inline-block",
        }}>
          {t("donations3badge")} · {donationCount} {np ? "दानहरू" : "donations"}
        </div>
      )}
    </div>
  );
}
