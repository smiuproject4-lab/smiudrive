import React, { useState } from "react";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { getToken, clearToken } from "./api.js";

export default function App() {
  const [view, setView] = useState(getToken() ? "dashboard" : "login");

  function logout() {
    clearToken();
    setView("login");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        fontFamily: "system-ui"
      }}
    >
      <div style={{ maxWidth: 980, margin: "0 auto", padding: 20 }}>
        {/* Top Bar */}
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              📦 Cloud Storage Portal
            </div>
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>
              Upload & download files securely (S3)
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            {view !== "dashboard" ? (
              <>
                <button
                  onClick={() => setView("login")}
                  style={view === "login" ? primaryBtn : ghostBtn}
                >
                  Login
                </button>
                <button
                  onClick={() => setView("register")}
                  style={view === "register" ? primaryBtn : ghostBtn}
                >
                  Register
                </button>
              </>
            ) : (
              <button onClick={logout} style={dangerBtn}>
                Logout
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div style={{ marginTop: 20 }}>
          {view === "login" && <Login onSuccess={() => setView("dashboard")} />}
          {view === "register" && <Register onSuccess={() => setView("dashboard")} />}
          {view === "dashboard" && <Dashboard />}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 20, textAlign: "center", color: "#6b7280", fontSize: 12 }}>
          © {new Date().getFullYear()} SMiU Project — File Storage System
        </div>
      </div>
    </div>
  );
}

const primaryBtn = {
  padding: "10px 14px",
  borderRadius: 10,
  border: "none",
  background: "#2563eb",
  color: "#fff",
  fontSize: 14,
  cursor: "pointer"
};

const ghostBtn = {
  padding: "10px 14px",
  borderRadius: 10,
  border: "1px solid #e5e7eb",
  background: "#fff",
  color: "#111827",
  fontSize: 14,
  cursor: "pointer"
};

const dangerBtn = {
  padding: "10px 14px",
  borderRadius: 10,
  border: "none",
  background: "#dc2626",
  color: "#fff",
  fontSize: 14,
  cursor: "pointer"
};
