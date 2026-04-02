import React, { useState } from "react";
import Upload from "./components/Upload";
import Chat from "./components/Chat";
import TestCases from "./components/TestCases";
import DebugAssistant from "./components/DebugAssistant";

const NAV = [
  { id: "upload", label: "Upload APIs", icon: "⬆" },
  { id: "chat", label: "Query APIs", icon: "💬" },
  { id: "testcases", label: "Test Cases", icon: "🧪" },
  { id: "debug", label: "Debug", icon: "🐛" },
];

const styles = {
  root: {
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
    background: "#0d0f14",
    minHeight: "100vh",
    color: "#e2e8f0",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    borderBottom: "1px solid #1e2330",
    padding: "0 2rem",
    display: "flex",
    alignItems: "center",
    gap: "2rem",
    background: "#0a0c10",
    height: "56px",
  },
  logo: {
    fontSize: "1rem",
    fontWeight: "700",
    letterSpacing: "0.08em",
    color: "#7dd3fc",
    textTransform: "uppercase",
    flexShrink: 0,
  },
  logoAccent: { color: "#f472b6" },
  nav: { display: "flex", gap: "0.25rem", flex: 1 },
  navBtn: (active) => ({
    background: active ? "#1e2330" : "transparent",
    border: "none",
    color: active ? "#7dd3fc" : "#64748b",
    padding: "0.4rem 1rem",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "0.78rem",
    letterSpacing: "0.06em",
    fontFamily: "inherit",
    fontWeight: active ? "700" : "400",
    transition: "all 0.15s",
  }),
  statusDot: (ready) => ({
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: ready ? "#4ade80" : "#6b7280",
    flexShrink: 0,
    boxShadow: ready ? "0 0 8px #4ade80" : "none",
  }),
  statusLabel: {
    fontSize: "0.72rem",
    color: "#64748b",
    letterSpacing: "0.05em",
  },
  main: {
    flex: 1,
    maxWidth: "900px",
    width: "100%",
    margin: "0 auto",
    padding: "2.5rem 1.5rem",
  },
};

export default function App() {
  const [tab, setTab] = useState("upload");
  const [apiReady, setApiReady] = useState(false);

  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <div style={styles.logo}>
          API <span style={styles.logoAccent}>Copilot</span> Lite
        </div>
        <nav style={styles.nav}>
          {NAV.map((n) => (
            <button
              key={n.id}
              style={styles.navBtn(tab === n.id)}
              onClick={() => setTab(n.id)}
            >
              {n.icon} {n.label}
            </button>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={styles.statusDot(apiReady)} />
          <span style={styles.statusLabel}>
            {apiReady ? "APIS LOADED" : "NO APIS"}
          </span>
        </div>
      </header>
      <main style={styles.main}>
        {tab === "upload" && <Upload onUploadSuccess={() => setApiReady(true)} />}
        {tab === "chat" && <Chat />}
        {tab === "testcases" && <TestCases />}
        {tab === "debug" && <DebugAssistant />}
      </main>
    </div>
  );
}
