import React, { useState, useRef } from "react";
import axios from "axios";

const s = {
  section: { animation: "fadeIn 0.3s ease" },
  heading: {
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "#7dd3fc",
    letterSpacing: "0.06em",
    marginBottom: "0.4rem",
  },
  sub: { fontSize: "0.8rem", color: "#64748b", marginBottom: "2rem" },
  dropzone: (drag) => ({
    border: `2px dashed ${drag ? "#7dd3fc" : "#1e2330"}`,
    borderRadius: "10px",
    padding: "3rem 2rem",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    background: drag ? "#0f1520" : "transparent",
    marginBottom: "1.5rem",
  }),
  dropIcon: { fontSize: "2.5rem", marginBottom: "0.75rem" },
  dropText: { fontSize: "0.85rem", color: "#94a3b8" },
  dropHint: { fontSize: "0.72rem", color: "#475569", marginTop: "0.4rem" },
  fileInput: { display: "none" },
  btn: (disabled) => ({
    background: disabled ? "#1e2330" : "linear-gradient(135deg, #0ea5e9, #6366f1)",
    color: disabled ? "#475569" : "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "0.6rem 1.5rem",
    fontSize: "0.82rem",
    fontFamily: "inherit",
    fontWeight: "700",
    letterSpacing: "0.06em",
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "opacity 0.2s",
  }),
  fileChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#1e2330",
    borderRadius: "6px",
    padding: "0.4rem 0.8rem",
    fontSize: "0.78rem",
    color: "#7dd3fc",
    marginBottom: "1rem",
  },
  result: {
    background: "#0f1520",
    border: "1px solid #1e2330",
    borderRadius: "8px",
    padding: "1.25rem 1.5rem",
    marginTop: "1.5rem",
    fontSize: "0.8rem",
  },
  resultTitle: { color: "#4ade80", fontWeight: "700", marginBottom: "0.75rem" },
  tag: {
    display: "inline-block",
    background: "#1e2330",
    borderRadius: "4px",
    padding: "0.2rem 0.6rem",
    marginRight: "0.4rem",
    marginBottom: "0.4rem",
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  error: {
    background: "#1a0f0f",
    border: "1px solid #7f1d1d",
    borderRadius: "8px",
    padding: "1rem 1.5rem",
    marginTop: "1.5rem",
    fontSize: "0.8rem",
    color: "#fca5a5",
  },
};

export default function Upload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const handleFile = (f) => {
    if (f && f.name.endsWith(".json")) {
      setFile(f);
      setError("");
    } else {
      setError("Please select a valid .json file.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError("");
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await axios.post("http://localhost:8000/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
      onUploadSuccess && onUploadSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.section}>
      <div style={s.heading}>▸ API INGESTION</div>
      <div style={s.sub}>
        Upload a JSON file containing your API definitions to get started.
      </div>

      <div
        style={s.dropzone(drag)}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
      >
        <div style={s.dropIcon}>📂</div>
        <div style={s.dropText}>Drop your JSON file here or click to browse</div>
        <div style={s.dropHint}>Accepts: .json — max 5 MB</div>
        <input
          ref={inputRef}
          type="file"
          accept=".json"
          style={s.fileInput}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {file && (
        <div style={s.fileChip}>
          📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)
        </div>
      )}

      <button
        style={s.btn(!file || loading)}
        disabled={!file || loading}
        onClick={handleUpload}
      >
        {loading ? "UPLOADING…" : "UPLOAD & INDEX"}
      </button>

      {result && (
        <div style={s.result}>
          <div style={s.resultTitle}>✓ {result.message}</div>
          <div>
            {result.endpoints?.map((ep) => (
              <span key={ep} style={s.tag}>{ep}</span>
            ))}
          </div>
        </div>
      )}
      {error && <div style={s.error}>⚠ {error}</div>}
    </div>
  );
}
