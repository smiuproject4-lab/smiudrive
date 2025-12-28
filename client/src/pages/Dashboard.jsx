import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import FileUploader from "../components/FileUploader.jsx";
import FileList from "../components/FileList.jsx";

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState("");

  async function load() {
    setMsg("");
    try {
      const res = await api.get("/api/files");
      setFiles(res.data.files || []);
    } catch (e) {
      setMsg(e?.response?.data?.error || "Failed to load files");
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div
      style={{
        background: "#f9fafb",
        padding: 24,
        borderRadius: 12,
        boxShadow: "0 10px 30px rgba(0,0,0,0.05)"
      }}
    >
      <h2 style={{ marginBottom: 16 }}>📁 My Files</h2>

      <FileUploader onUploaded={load} />

      <div style={{ marginTop: 24 }}>
        <FileList files={files} onChanged={load} />
      </div>

      {msg && (
        <p style={{ marginTop: 12, color: "crimson", fontSize: 14 }}>{msg}</p>
      )}
    </div>
  );
}
