import { useState } from "react";
import { getWorkloadSummary } from "../api/client";

export default function WorkloadSummary({ onClose }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getWorkloadSummary();
      setSummary(data.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Auto-load on mount
  useState(() => { load(); }, []);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>✦ Сводка нагрузки</h2>
          <button className="btn-ghost" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {loading && (
            <div style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
              <span className="spinner" style={{ width: 24, height: 24, borderWidth: 3 }} />
              <p style={{ marginTop: 12 }}>AI анализирует вашу нагрузку...</p>
            </div>
          )}
          {error && (
            <div>
              <p style={{ color: "var(--danger)", marginBottom: 12 }}>{error}</p>
              <button className="btn-secondary" onClick={load}>Повторить</button>
            </div>
          )}
          {summary && (
            <div>
              <div className="workload-summary-text">{summary}</div>
              <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                <button className="btn-secondary" onClick={load}>
                  {loading ? <span className="spinner" /> : "↻"} Обновить
                </button>
                <button className="btn-primary" onClick={onClose}>Закрыть</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
