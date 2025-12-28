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

async function download(id) {
  setMsg("");

  try {
    const token = localStorage.getItem("token"); // or wherever your JWT is stored

    const res = await fetch(`${API_BASE}/api/files/${id}/download`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Download failed");
    }

    const blob = await res.blob();

    // Try to get the filename from Content-Disposition
    let filename = "file";
    const disposition = res.headers.get("Content-Disposition");
    if (disposition && disposition.includes("filename=")) {
      filename = disposition.split("filename=")[1].replace(/"/g, "");
    }

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);

  } catch (err) {
    console.error(err);
    setMsg(err.message || "Download failed");
  }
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
