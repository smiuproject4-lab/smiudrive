import React, { useState } from "react";
import { api } from "../api.js";

export default function FileUploader({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);

      await api.post("/api/files/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setFile(null);
      onUploaded?.();
      setMsg("✅ Uploaded");
    } catch (e) {
      setMsg(e?.response?.data?.error || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button disabled={!file || busy} onClick={upload} style={{ marginLeft: 8 }}>
        {busy ? "Uploading..." : "Upload"}
      </button>
      {msg && <div style={{ marginTop: 8 }}>{msg}</div>}
    </div>
  );
}
