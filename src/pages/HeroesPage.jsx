// src/pages/HeroesPage.jsx
import HeroCard from "../components/HeroCard";

// Only donors who have donated 3+ times appear here
const HEROES_THRESHOLD = 3;

export default function HeroesPage({ t, np, heroes, donorDonations }) {
  // donorDonations: { donorName -> count }
  const qualifiedHeroes = heroes.filter(r => {
    const count = donorDonations?.[r.donorName] ?? 1;
    return count >= HEROES_THRESHOLD;
  });

  return (
    <div className="main">
      <div className="section-header">
        <h2 className="section-title">🏆 <span>{t("heroesTitle")}</span></h2>
        <span style={{fontSize:"0.82rem",color:"var(--muted)"}}>{t("heroesDesc")}</span>
      </div>

      {/* Requirement note */}
      <div style={{background:"#FBF5E7",border:"1px solid #F0DDA8",borderRadius:10,padding:"0.875rem 1rem",marginBottom:"1.5rem",fontSize:"0.82rem",color:"var(--gold)",display:"flex",alignItems:"center",gap:"8px"}}>
        🏆 {t("heroRequirement")}
      </div>

      {qualifiedHeroes.length === 0 ? (
        <div style={{textAlign:"center",padding:"4rem 2rem",color:"var(--muted)"}}>
          <div style={{fontSize:"3rem",marginBottom:"1rem"}}>🩸</div>
          <p style={{fontSize:"0.95rem"}}>{t("noHeroes")}</p>
        </div>
      ) : (
        <div className="heroes-grid">
          {qualifiedHeroes.map(r => (
            <HeroCard
              key={r.id} r={r} t={t} np={np}
              donationCount={donorDonations?.[r.donorName] ?? 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
