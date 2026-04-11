// src/components/WaBanner.jsx

export default function WaBanner({ t, showToast, style = {} }) {
  return (
    <div className="wa-banner" style={style}>
      <div className="wa-icon">💬</div>
      <div className="wa-text">
        <h4>{t("waBannerTitle")}</h4>
        <p>{t("waBannerDesc")}</p>
      </div>
      <button className="wa-btn" onClick={() => showToast(t("tWa"), "info")}>
        {t("waActive")}
      </button>
    </div>
  );
}
