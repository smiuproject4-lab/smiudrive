import React, { useState } from "react";
import { api, API_BASE } from "../api.js";

export default function FileList({ files, onChanged }) {
  const [msg, setMsg] = useState("");

  async function remove(id) {
    setMsg("");
    try {
      await api.delete(`/api/files/${id}`);
      onChanged?.();
    } catch (e) {
      setMsg(e?.response?.data?.error || "Delete failed");
    }
  }

  function download(id) {
    // Browser will download because server sets Content-Disposition attachment
    window.location.href = `${API_BASE}/api/files/${id}/download`;
  }

  return (
    <div>
      {msg && <p style={{ color: "crimson" }}>{msg}</p>}
      {!files?.length ? (
        <p>No files yet.</p>
      ) : (
        <table width="100%" cellPadding="8" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th align="left">Name</th>
              <th align="left">Type</th>
              <th align="right">Size</th>
              <th align="left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f._id} style={{ borderTop: "1px solid #eee" }}>
                <td>{f.originalName}</td>
                <td>{f.mimeType}</td>
                <td align="right">{(f.size / 1024).toFixed(1)} KB</td>
                <td>
                  <button onClick={() => download(f._id)}>Download</button>{" "}
                  <button onClick={() => remove(f._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
