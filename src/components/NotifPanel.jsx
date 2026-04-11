// src/components/NotifPanel.jsx
import { NOTIF_DATA } from "../data/mockData";

export default function NotifPanel({ open, setOpen, lang, t, notifications = [] }) {
  // Merge static notifications with dynamic ones
  const staticNotifs = NOTIF_DATA[lang] || [];
  const allNotifs = [...notifications, ...staticNotifs];

  return (
    <div className={`notif-panel ${open ? "open" : ""}`}>
      <div className="notif-header">
        <h3>{t("notifTitle")}</h3>
        <button className="close-btn" onClick={() => setOpen(false)}>✕</button>
      </div>

      {allNotifs.length === 0 ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🔔</div>
          <p>No notifications yet</p>
        </div>
      ) : (
        allNotifs.map(n => (
          <div key={n.id} className={`notif-item ${n.unread ? "unread" : ""}`}>
            <div className={`notif-icon ${n.type}`}>{n.icon}</div>
            <div className="notif-body">
              <strong>{n.title}</strong>
              <p>{n.body}</p>
              <div className="notif-time">{n.time}</div>
            </div>
          </div>
        ))
      )}

      <div style={{ padding: "1rem 1.25rem" }}>
        <div className="wa-banner" style={{ padding: "1rem", marginTop: 0 }}>
          <div className="wa-icon" style={{ fontSize: "1.5rem" }}>💬</div>
          <div className="wa-text">
            <h4 style={{ fontSize: "0.82rem" }}>{t("waNotifTitle")}</h4>
            <p style={{ fontSize: "0.74rem" }}>{t("waNotifDesc")}</p>
          </div>
          <button className="wa-btn" style={{ fontSize: "0.75rem", padding: "0.4rem 0.75rem" }}>
            {t("waActive")}
          </button>
        </div>
      </div>
    </div>
  );
}
