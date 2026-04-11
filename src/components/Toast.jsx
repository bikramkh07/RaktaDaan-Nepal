// src/components/Toast.jsx
export default function Toast({ toast }) {
  return (
    <div className={`toast ${toast.show ? "show" : ""} ${toast.type}`}>
      {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"} {toast.msg}
    </div>
  );
}
