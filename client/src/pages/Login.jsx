import React, { useState } from "react";
import { api, setToken } from "../api.js";

export default function Login({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await api.post("/api/auth/login", { email, password });
      setToken(res.data.token);
      onSuccess();
    } catch (e) {
      setMsg(e?.response?.data?.error || "Login failed");
    }
  }

  return (
    <form
      onSubmit={submit}
      style={{
        maxWidth: 360,
        margin: "40px auto",
        padding: 24,
        borderRadius: 12,
        background: "#fff",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
      }}
    >
      <h2 style={{ marginBottom: 20, textAlign: "center" }}>Login</h2>

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={inputStyle}
      />

      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={inputStyle}
      />

      <button style={buttonStyle}>Login</button>

      {msg && <p style={{ color: "crimson", marginTop: 10 }}>{msg}</p>}
    </form>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  marginBottom: 12,
  borderRadius: 8,
  border: "1px solid #ccc",
  fontSize: 14
};

const buttonStyle = {
  width: "100%",
  padding: 10,
  borderRadius: 8,
  border: "none",
  background: "#2563eb",
  color: "#fff",
  fontSize: 15,
  cursor: "pointer"
};
