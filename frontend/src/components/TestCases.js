import React, { useState } from "react";
import axios from "axios";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];

const s = {
  heading: {
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "#7dd3fc",
    letterSpacing: "0.06em",
    marginBottom: "0.4rem",
  },
  sub: { fontSize: "0.8rem", color: "#64748b", marginBottom: "1.5rem" },
  row: { display: "flex", gap: "0.6rem", marginBottom: "1rem", alignItems: "center", flexWrap: "wrap" },
  input: {
    flex: 1,
    minWidth: "180px",
    background: "#0a0c10",
    border: "1px solid #1e2330",
    borderRadius: "7px",
    padding: "0.6rem 1rem",
    color: "#e2e8f0",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    outline: "none",
  },
  select: {
    background: "#0a0c10",
    border: "1px solid #1e2330",
    borderRadius: "7px",
    padding: "0.6rem 0.75rem",
    color: "#e2e8f0",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    outline: "none",
  },
  btn: (disabled) => ({
    background: disabled ? "#1e2330" : "linear-gradient(135deg, #10b981, #0ea5e9)",
    color: disabled ? "#475569" : "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "0.6rem 1.4rem",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    fontWeight: "700",
    cursor: disabled ? "not-allowed" : "pointer",
    letterSpacing: "0.05em",
  }),
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
    marginTop: "1.5rem",
  },
  card: (color) => ({
    background: "#0a0c10",
    border: `1px solid ${color}`,
    borderRadius: "9px",
    padding: "1.1rem 1.25rem",
    fontSize: "0.8rem",
    lineHeight: "1.6",
  }),
  cardTitle: (color) => ({
    fontSize: "0.65rem",
    color,
    fontWeight: "700",
    letterSpacing: "0.1em",
    marginBottom: "0.5rem",
    textTransform: "uppercase",
  }),
  cardBody: { color: "#cbd5e1" },
  error: {
    background: "#1a0f0f",
    border: "1px solid #7f1d1d",
    borderRadius: "8px",
    padding: "1rem 1.5rem",
    marginTop: "1rem",
    fontSize: "0.8rem",
    color: "#fca5a5",
  },
};

const CARDS = [
  { key: "valid",          label: "✓ Valid Request",    color: "#4ade80" },
  { key: "missing_fields", label: "⚠ Missing Fields",   color: "#facc15" },
  { key: "invalid_data",   label: "✗ Invalid Data",     color: "#f97316" },
  { key: "unauthorized",   label: "🔒 Unauthorized",    color: "#f472b6" },
];

export default function TestCases() {
  const [endpoint, setEndpoint] = useState("/login");
  const [method, setMethod] = useState("POST");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!endpoint.trim()) return;
    setLoading(true);
    setResult(null);
    setError("");
    try {
      const res = await axios.get("http://localhost:8000/testcases", {
        params: { endpoint: endpoint.trim(), method },
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Request failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={s.heading}>▸ TEST CASE GENERATOR</div>
      <div style={s.sub}>
        Generate structured test scenarios for any API endpoint — valid, edge-case, and failure paths.
      </div>
      <div style={s.row}>
        <select
          style={s.select}
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          {METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
        <input
          style={s.input}
          placeholder="/endpoint"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generate()}
        />
        <button style={s.btn(loading || !endpoint.trim())} disabled={loading || !endpoint.trim()} onClick={generate}>
          {loading ? "GENERATING…" : "GENERATE"}
        </button>
      </div>

      {result && (
        <div>
          <div style={{ fontSize: "0.72rem", color: "#475569", marginBottom: "0.5rem" }}>
            Test cases for <span style={{ color: "#7dd3fc" }}>{result.method} {result.endpoint}</span>
          </div>
          <div style={s.grid}>
            {CARDS.map(({ key, label, color }) => (
              <div key={key} style={s.card(color)}>
                <div style={s.cardTitle(color)}>{label}</div>
                <div style={s.cardBody}>{result.test_cases?.[key] || "—"}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {error && <div style={s.error}>⚠ {error}</div>}
    </div>
  );
}
