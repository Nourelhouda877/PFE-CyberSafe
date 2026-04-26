import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await api.post("/auth/admin/login", form);
      localStorage.setItem("adminToken", res.data.token);
      localStorage.setItem("adminEmail", res.data.email);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
      fontFamily: "'Inter', sans-serif", position: "relative", overflow: "hidden"
    }}>
      {/* Background grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(99,102,241,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.08) 1px, transparent 1px)",
        backgroundSize: "40px 40px"
      }} />
      {/* Glow */}
      <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: 400, height: 400, background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)", borderRadius: "50%" }} />

      <div style={{
        position: "relative", zIndex: 1, width: "100%", maxWidth: 420, padding: "0 20px"
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.8rem", margin: "0 auto 16px",
            boxShadow: "0 0 40px rgba(99,102,241,0.4)"
          }}>🛡️</div>
          <h1 style={{ color: "#fff", fontSize: "1.6rem", fontWeight: 800, margin: "0 0 4px", letterSpacing: "-0.03em" }}>
            CyberKids Admin
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem", margin: 0 }}>
            Panneau d'administration
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "rgba(30,41,59,0.8)", backdropFilter: "blur(20px)",
          border: "1px solid rgba(99,102,241,0.2)", borderRadius: 24,
          padding: "36px 32px", boxShadow: "0 25px 50px rgba(0,0,0,0.5)"
        }}>
          <form onSubmit={handleLogin}>
            {error && (
              <div style={{
                background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 10, padding: "10px 14px", marginBottom: 20,
                color: "#f87171", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 8
              }}>
                ⚠️ {error}
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", color: "#94a3b8", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Email administrateur
              </label>
              <input
                type="email" value={form.email} required
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="admin@cyberkids.fr"
                style={{
                  width: "100%", padding: "12px 16px", borderRadius: 12,
                  background: "rgba(15,23,42,0.6)", border: "1px solid rgba(99,102,241,0.25)",
                  color: "#e2e8f0", fontSize: "0.95rem", outline: "none",
                  transition: "border-color 0.2s", boxSizing: "border-box"
                }}
                onFocus={e => e.target.style.borderColor = "#6366f1"}
                onBlur={e => e.target.style.borderColor = "rgba(99,102,241,0.25)"}
              />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ display: "block", color: "#94a3b8", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Mot de passe
              </label>
              <input
                type="password" value={form.password} required
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="••••••••"
                style={{
                  width: "100%", padding: "12px 16px", borderRadius: 12,
                  background: "rgba(15,23,42,0.6)", border: "1px solid rgba(99,102,241,0.25)",
                  color: "#e2e8f0", fontSize: "0.95rem", outline: "none",
                  transition: "border-color 0.2s", boxSizing: "border-box"
                }}
                onFocus={e => e.target.style.borderColor = "#6366f1"}
                onBlur={e => e.target.style.borderColor = "rgba(99,102,241,0.25)"}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                width: "100%", padding: "14px",
                background: loading ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none", borderRadius: 12, color: "#fff",
                fontSize: "1rem", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 8px 25px rgba(99,102,241,0.4)",
                transition: "all 0.2s", letterSpacing: "0.01em"
              }}
            >
              {loading ? "Connexion..." : "🔐 Accéder au Dashboard"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", color: "#334155", fontSize: "0.8rem", marginTop: 24 }}>
          CyberKids Academy — Administration
        </p>
      </div>
    </div>
  );
}