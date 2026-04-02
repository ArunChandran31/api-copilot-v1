import React, { useState } from "react";
import axios from "axios";

const EXAMPLES = [
  "401 Unauthorized: invalid token",
  "500 Internal Server Error",
  "CORS policy blocked the request",
  "Connection refused on port 8000",
];

const s = {
  heading: {
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "#7dd3fc",
    letterSpacing: "0.06em",
    marginBottom: "0.4rem",
  },
  sub: { fontSize: "0.8rem", color: "#64748b", marginBottom: "1.5rem" },
  label: {
    fontSize: "0.72rem",
    color: "#64748b",
    letterSpacing: "0.07em",
    marginBottom: "0.4rem",
    textTransform: "uppercase",
  },
  textarea: {
    width: "100%",
    background: "#0a0c10",
    border: "1px solid #1e2330",
    borderRadius: "7px",
    padding: "0.75rem 1rem",
    color: "#e2e8f0",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    outline: "none",
    resize: "vertical",
    minHeight: "80px",
    boxSizing: "border-box",
    marginBottom: "0.75rem",
  },
  examples: { display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1rem" },
  chip: {
    background: "#1e2330",
    border: "none",
    borderRadius: "20px",
    padding: "0.3rem 0.75rem",
    fontSize: "0.72rem",
    color: "#94a3b8",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  btn: (disabled) => ({
    background: disabled ? "#1e2330" : "linear-gradient(135deg, #ef4444, #f97316)",
    color: disabled ? "#475569" : "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "0.6rem 1.5rem",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    fontWeight: "700",
    cursor: disabled ? "not-allowed" : "pointer",
    letterSpacing: "0.05em",
    marginBottom: "1.5rem",
  }),
  result: {
    background: "#0a0c10",
    border: "1px solid #1e2330",
    borderRadius: "9px",
    padding: "1.25rem 1.5rem",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
  },
  block: (color) => ({
    background: "#0d0f14",
    border: `1px solid ${color}33`,
    borderRadius: "7px",
    padding: "1rem",
  }),
  blockTitle: (color) => ({
    fontSize: "0.65rem",
    color,
    fontWeight: "700",
    letterSpacing: "0.1em",
    marginBottom: "0.5rem",
    textTransform: "uppercase",
  }),
  blockBody: { fontSize: "0.8rem", color: "#cbd5e1", lineHeight: "1.6" },
  error: {
    background: "#1a0f0f",
    border: "1px solid #7f1d1d",
    borderRadius: "8px",
    padding: "1rem 1.5rem",
    fontSize: "0.8rem",
    color: "#fca5a5",
    marginTop: "0.5rem",
  },
};

export default function DebugAssistant() {
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");

  const analyse = async () => {
    const text = errorText.trim();
    if (!text) return;
    setLoading(true);
    setResult(null);
    setErr("");
    try {
      const res = await axios.post("http://localhost:8000/debug", { error: text });
      setResult(res.data);
    } catch (e) {
      setErr(e.response?.data?.detail || "Request failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={s.heading}>▸ DEBUG ASSISTANT</div>
      <div style={s.sub}>
        Paste an API error message and get an instant diagnosis and fix suggestion.
      </div>

      <div style={s.label}>Quick examples</div>
      <div style={s.examples}>
        {EXAMPLES.map((ex) => (
          <button key={ex} style={s.chip} onClick={() => setErrorText(ex)}>{ex}</button>
        ))}
      </div>

      <div style={s.label}>Error message</div>
      <textarea
        style={s.textarea}
        placeholder="Paste your error here…"
        value={errorText}
        onChange={(e) => setErrorText(e.target.value)}
      />

      <button
        style={s.btn(loading || !errorText.trim())}
        disabled={loading || !errorText.trim()}
        onClick={analyse}
      >
        {loading ? "ANALYSING…" : "DIAGNOSE →"}
      </button>

      {result && (
        <div style={s.result}>
          <div style={s.block("#ef4444")}>
            <div style={s.blockTitle("#ef4444")}>🔍 Issue</div>
            <div style={s.blockBody}>{result.issue}</div>
          </div>
          <div style={s.block("#4ade80")}>
            <div style={s.blockTitle("#4ade80")}>💡 Suggestion</div>
            <div style={s.blockBody}>{result.suggestion}</div>
          </div>
        </div>
      )}
      {err && <div style={s.error}>⚠ {err}</div>}
    </div>
  );
}
