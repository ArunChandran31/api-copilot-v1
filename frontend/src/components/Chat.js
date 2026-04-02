import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const s = {
  heading: {
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "#7dd3fc",
    letterSpacing: "0.06em",
    marginBottom: "0.4rem",
  },
  sub: { fontSize: "0.8rem", color: "#64748b", marginBottom: "1.5rem" },
  history: {
    background: "#0a0c10",
    border: "1px solid #1e2330",
    borderRadius: "8px",
    padding: "1rem",
    minHeight: "260px",
    maxHeight: "400px",
    overflowY: "auto",
    marginBottom: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  empty: {
    color: "#334155",
    fontSize: "0.8rem",
    textAlign: "center",
    marginTop: "5rem",
  },
  bubble: (role) => ({
    alignSelf: role === "user" ? "flex-end" : "flex-start",
    maxWidth: "80%",
    background: role === "user" ? "#1e3a4a" : "#12192a",
    border: `1px solid ${role === "user" ? "#0ea5e9" : "#1e2330"}`,
    borderRadius: "8px",
    padding: "0.75rem 1rem",
    fontSize: "0.8rem",
    lineHeight: "1.5",
  }),
  bubbleLabel: (role) => ({
    fontSize: "0.65rem",
    color: role === "user" ? "#0ea5e9" : "#f472b6",
    letterSpacing: "0.08em",
    fontWeight: "700",
    marginBottom: "0.35rem",
  }),
  resultGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0.5rem",
    marginTop: "0.5rem",
  },
  resultCell: {
    background: "#0d0f14",
    borderRadius: "5px",
    padding: "0.5rem 0.75rem",
    fontSize: "0.75rem",
  },
  cellKey: { color: "#64748b", fontSize: "0.65rem", marginBottom: "0.2rem" },
  cellVal: { color: "#e2e8f0" },
  usageBox: {
    marginTop: "0.5rem",
    background: "#0d0f14",
    borderRadius: "5px",
    padding: "0.5rem 0.75rem",
    fontSize: "0.75rem",
    color: "#94a3b8",
    borderLeft: "2px solid #6366f1",
  },
  row: { display: "flex", gap: "0.5rem" },
  input: {
    flex: 1,
    background: "#0a0c10",
    border: "1px solid #1e2330",
    borderRadius: "7px",
    padding: "0.6rem 1rem",
    color: "#e2e8f0",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    outline: "none",
  },
  btn: (loading) => ({
    background: "linear-gradient(135deg, #6366f1, #ec4899)",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "0 1.2rem",
    fontSize: "0.8rem",
    fontFamily: "inherit",
    fontWeight: "700",
    cursor: loading ? "not-allowed" : "pointer",
    opacity: loading ? 0.6 : 1,
    letterSpacing: "0.05em",
  }),
  suggestions: { display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.75rem" },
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
};

const SUGGESTIONS = [
  "What does /login do?",
  "Which API creates a user?",
  "How do I update a record?",
  "Show me all GET endpoints",
];

export default function Chat() {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const send = async (q) => {
    const text = (q || query).trim();
    if (!text) return;
    setHistory((h) => [...h, { role: "user", text }]);
    setQuery("");
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:8000/query", { query: text });
      setHistory((h) => [...h, { role: "assistant", data: res.data }]);
    } catch (err) {
      const msg = err.response?.data?.detail || "Request failed. Is the backend running?";
      setHistory((h) => [...h, { role: "error", text: msg }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div>
      <div style={s.heading}>▸ NATURAL LANGUAGE QUERY</div>
      <div style={s.sub}>
        Ask anything about your uploaded APIs. The system uses semantic search to find the best match.
      </div>
      <div style={s.suggestions}>
        {SUGGESTIONS.map((q) => (
          <button key={q} style={s.chip} onClick={() => send(q)}>{q}</button>
        ))}
      </div>
      <div style={s.history}>
        {history.length === 0 && (
          <div style={s.empty}>No queries yet — ask something above ↑</div>
        )}
        {history.map((msg, i) => {
          if (msg.role === "user") return (
            <div key={i} style={s.bubble("user")}>
              <div style={s.bubbleLabel("user")}>YOU</div>
              {msg.text}
            </div>
          );
          if (msg.role === "error") return (
            <div key={i} style={{ ...s.bubble("assistant"), borderColor: "#7f1d1d", color: "#fca5a5" }}>
              <div style={{ ...s.bubbleLabel("assistant"), color: "#ef4444" }}>ERROR</div>
              {msg.text}
            </div>
          );
          const d = msg.data;
          return (
            <div key={i} style={s.bubble("assistant")}>
              <div style={s.bubbleLabel("assistant")}>COPILOT</div>
              <div style={s.resultGrid}>
                {[["ENDPOINT", d.endpoint], ["METHOD", d.method]].map(([k, v]) => (
                  <div key={k} style={s.resultCell}>
                    <div style={s.cellKey}>{k}</div>
                    <div style={s.cellVal}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "0.5rem", fontSize: "0.78rem", color: "#cbd5e1" }}>
                {d.description}
              </div>
              <div style={s.usageBox}>{d.usage}</div>
            </div>
          );
        })}
        {loading && (
          <div style={{ ...s.bubble("assistant"), color: "#475569" }}>
            <div style={s.bubbleLabel("assistant")}>COPILOT</div>
            Thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div style={s.row}>
        <input
          style={s.input}
          placeholder="Ask about your APIs…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKey}
        />
        <button style={s.btn(loading)} disabled={loading} onClick={() => send()}>
          ASK →
        </button>
      </div>
    </div>
  );
}
