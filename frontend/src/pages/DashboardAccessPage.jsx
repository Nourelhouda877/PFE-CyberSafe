// ═══════════════════════════════════════════════════════════════
// DashboardAccessPage.jsx
// Page d'accès aux 3 dashboards enfant
// Accessible depuis la navbar de chaque dashboard
// ═══════════════════════════════════════════════════════════════

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import api from "../api/axios";

// ── CSS ─────────────────────────────────────────────────────────
const PAGE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800;900&family=Baloo+2:wght@700;800;900&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  html,body,#root{height:100%;font-family:'Nunito',sans-serif;}
  body{-webkit-font-smoothing:antialiased;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes mascotBop{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-10px) rotate(3deg)}}
  @keyframes pulseSoft{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
  @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
  @keyframes floatBadge{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes lockShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(5deg)}}
`;

// ── Helpers ──────────────────────────────────────────────────────
const LEVELS = [
  {
    id: "debutant",
    route: "/DashboardEnfantDebutant",
    label: "Débutant",
    emoji: "🐣",
    mascot: "🐣",
    color: "#ff6b9d",
    grad: "linear-gradient(135deg,#c2185b 0%,#ff6b9d 60%,#ffcce0 100%)",
    bg: "#fff0f7",
    border: "#ff6b9d",
    tag: "🌱 Niveau 1",
    desc: "Les bases de la cybersécurité en douceur",
    topics: ["🔑 Mots de passe", "🌐 Internet sûr", "🦠 Virus & menaces", "💝 Être gentil en ligne"],
    sessions: 4,
    xpMax: 380,
    badge: "🌟",
  },
  {
    id: "intermediaire",
    route: "/DashboardEnfantIntermediaire",
    label: "Intermédiaire",
    emoji: "🦊",
    mascot: "🦊",
    color: "#7c3aed",
    grad: "linear-gradient(135deg,#3b0764 0%,#7c3aed 60%,#a78bfa 100%)",
    bg: "#f5f0ff",
    border: "#7c3aed",
    tag: "🚀 Niveau 2",
    desc: "Techniques intermédiaires et mini-jeux avancés",
    topics: ["🛡️ Défense réseau", "🔐 Cryptographie", "🕵️ Détective cyber", "⚡ CTF Challenges"],
    sessions: 4,
    xpMax: 380,
    badge: "🚀",
  },
  {
    id: "expert",
    route: "/DashboardEnfantExpert",
    label: "Expert",
    emoji: "🦁",
    mascot: "🦁",
    color: "#059669",
    grad: "linear-gradient(135deg,#064e3b 0%,#059669 60%,#34d399 100%)",
    bg: "#ecfdf5",
    border: "#059669",
    tag: "⚡ Niveau 3",
    desc: "Maîtrise totale : pentest, CTF, cryptographie",
    topics: ["🎯 Pentest éthique", "🔓 CTF avancé", "🔐 Chiffrement", "🏆 Quiz Expert"],
    sessions: 4,
    xpMax: 380,
    badge: "🏆",
  },
];

// ── Level Card Component ─────────────────────────────────────────
function LevelCard({ level, currentLevelId, userXpByLevel, index, onClick }) {
  const [hovered, setHovered] = useState(false);

  // Determine access state
  const levelOrder = ["debutant", "intermediaire", "expert"];
  const currentIdx = levelOrder.indexOf(currentLevelId);
  const thisIdx = levelOrder.indexOf(level.id);

  // Unlock logic based on userLevel from DB (source of truth)
  // Levels <= currentIdx are accessible; levels > currentIdx are locked
  const isCurrentLevel = level.id === currentLevelId;
  const isPrevLevel = thisIdx < currentIdx;
  //const isNextLevel = thisIdx === currentIdx + 1;
  // LOCKED = any level strictly above the current one
  const isLocked = thisIdx > currentIdx;

  const xp = userXpByLevel?.[level.id] || 0;
  const pct = Math.min(Math.round((xp / level.xpMax) * 100), 100);

  let statusLabel = "";
  let statusColor = "#aaa";
  let statusBg = "#f0f0f0";
  if (isCurrentLevel) { statusLabel = "🎯 En cours";    statusColor = level.color; statusBg = level.bg; }
  else if (isPrevLevel) { statusLabel = "✅ Complété";  statusColor = "#10b981";   statusBg = "#d1fae5"; }
  else                  { statusLabel = "🔒 Verrouillé"; statusColor = "#ccc";      statusBg = "#f5f5f5"; }

  return (
    <div
      onClick={() => !isLocked && onClick(level.route)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 28,
        padding: "28px 26px",
        background: isLocked ? "rgba(245,245,245,0.6)" : "rgba(255,255,255,0.95)",
        border: `3px solid ${isLocked ? "#e5e7eb" : hovered ? level.color : level.color + "55"}`,
        cursor: isLocked ? "not-allowed" : "pointer",
        opacity: isLocked ? 0.55 : 1,
        transition: "transform 0.25s, box-shadow 0.25s, border-color 0.25s",
        transform: !isLocked && hovered ? "translateY(-8px) scale(1.01)" : "translateY(0) scale(1)",
        boxShadow: !isLocked && hovered
          ? `0 20px 50px ${level.color}30, 0 0 0 1px ${level.color}20`
          : `0 6px 20px rgba(0,0,0,0.08)`,
        animation: `fadeUp 0.5s ease ${0.1 * index}s both`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decoration */}
      <div style={{
        position: "absolute", right: -20, top: -20,
        width: 140, height: 140, borderRadius: "50%",
        background: `${level.color}08`,
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", right: 12, bottom: 12,
        fontSize: "6rem", opacity: 0.05,
        pointerEvents: "none",
        animation: !isLocked ? "mascotBop 4s ease-in-out infinite" : "none",
      }}>
        {level.mascot}
      </div>

      {/* Lock overlay */}
      {isLocked && (
        <div style={{
          position: "absolute", top: 14, right: 16,
          width: 36, height: 36, borderRadius: "50%",
          background: "#f5f5f5", border: "2px solid #e5e7eb",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.1rem",
          animation: hovered ? "lockShake 0.5s ease" : "none",
        }}>🔒</div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
        <div style={{
          width: 64, height: 64, borderRadius: 20, flexShrink: 0,
          background: isLocked ? "#e5e7eb" : level.grad,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2rem",
          boxShadow: !isLocked ? `0 6px 18px ${level.color}44` : "none",
          animation: !isLocked && isCurrentLevel ? "mascotBop 3s ease-in-out infinite" : "none",
        }}>
          {isLocked ? "🔒" : level.mascot}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'Baloo 2',cursive",
            fontSize: "1.35rem",
            color: isLocked ? "#ccc" : level.color,
            lineHeight: 1.1, marginBottom: 4,
          }}>
            {level.label}
          </div>
          <div style={{
            display: "inline-flex", alignItems: "center",
            padding: "3px 10px", borderRadius: 99,
            background: statusBg, fontSize: "0.72rem",
            fontWeight: 800, color: statusColor,
          }}>
            {statusLabel}
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{
        fontSize: "0.85rem", color: isLocked ? "#ccc" : "#666",
        fontWeight: 600, marginBottom: 14, lineHeight: 1.5,
      }}>
        {level.desc}
      </div>

      {/* Topics */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16,
      }}>
        {level.topics.map((t, i) => (
          <div key={i} style={{
            padding: "4px 10px", borderRadius: 99,
            background: isLocked ? "#f0f0f0" : `${level.color}14`,
            fontSize: "0.7rem", fontWeight: 700,
            color: isLocked ? "#ccc" : level.color,
            border: `1px solid ${isLocked ? "#e5e7eb" : level.color + "33"}`,
          }}>
            {t}
          </div>
        ))}
      </div>

      {/* XP progress (only for accessible levels) */}
      {!isLocked && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#888" }}>Progression</span>
            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: level.color }}>{pct}%</span>
          </div>
          <div style={{
            height: 8, background: "rgba(0,0,0,0.07)",
            borderRadius: 99, overflow: "hidden", marginBottom: 14,
          }}>
            <div style={{
              width: `${pct}%`, height: "100%",
              background: level.grad, borderRadius: 99,
              transition: "width 1s ease",
              boxShadow: `0 0 8px ${level.color}66`,
            }} />
          </div>
        </>
      )}

      {/* CTA */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{
          fontSize: "0.72rem", fontWeight: 700,
          color: isLocked ? "#ccc" : "#aaa",
        }}>
          {level.sessions} sessions · {level.xpMax} XP max
        </div>
        {!isLocked && (
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "8px 16px", borderRadius: 99,
            background: level.grad, color: "#fff",
            fontFamily: "'Fredoka One',cursive", fontSize: "0.88rem",
            boxShadow: `0 4px 14px ${level.color}44`,
            animation: isCurrentLevel ? "pulseSoft 2s ease-in-out infinite" : "none",
          }}>
            {isCurrentLevel ? "Continuer" : isPrevLevel ? "Réviser" : "Démarrer"}
            <span style={{ fontSize: "0.9rem" }}>➜</span>
          </div>
        )}
        {isLocked && (
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "8px 16px", borderRadius: 99,
            background: "#f0f0f0", color: "#ccc",
            fontFamily: "'Fredoka One',cursive", fontSize: "0.88rem",
          }}>
            Verrouillé 🔒
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────
export default function DashboardAccessPage() {
  const navigate = useNavigate();
  const tokenUser = getUserFromToken();
  const currentLevelId = localStorage.getItem("userLevel") || "debutant";

  // Dummy XP progress per level (in a real app you'd read from backend/localStorage)
  const userXpByLevel = {
    debutant: parseInt(localStorage.getItem("xp_debutant") || "0"),
    intermediaire: parseInt(localStorage.getItem("xp_intermediaire") || "0"),
    expert: parseInt(localStorage.getItem("xp_expert") || "0"),
  };

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [profile, setProfile] = useState({
    prenom: tokenUser?.prenom || tokenUser?.name || "",
    nom:    tokenUser?.nom    || tokenUser?.family_name || "",
    email:  tokenUser?.email  || "",
  });

  // ── Charger le vrai nom depuis la BDD ─────────────────────────
  useEffect(() => {
    api.get("/api/users/me")
      .then(res => {
        const d = res.data;
        setProfile({
          prenom: d.prenom || d.firstName || "",
          nom:    d.nom    || d.lastName  || "",
          email:  d.email  || "",
        });
      })
      .catch(err => console.warn("Profil non chargé:", err.message));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userLevel");
    navigate("/");
  };

  const levelOrder = ["debutant", "intermediaire", "expert"];
  const currentIdx = levelOrder.indexOf(currentLevelId);
  const currentLevelData = LEVELS.find(l => l.id === currentLevelId);

  return (
    <>
      <style>{PAGE_CSS}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#fdf4ff 0%,#ede9fe 30%,#dbeafe 65%,#d1fae5 100%)",
        fontFamily: "'Nunito',sans-serif",
        position: "relative",
      }}>

        {/* ── Decorative background blobs ── */}
        <div style={{
          position: "fixed", top: -100, left: -100,
          width: 400, height: 400, borderRadius: "50%",
          background: "rgba(255,107,157,0.08)", pointerEvents: "none",
        }} />
        <div style={{
          position: "fixed", bottom: -80, right: -80,
          width: 350, height: 350, borderRadius: "50%",
          background: "rgba(5,150,105,0.07)", pointerEvents: "none",
        }} />
        <div style={{
          position: "fixed", top: "40%", left: "60%",
          width: 250, height: 250, borderRadius: "50%",
          background: "rgba(124,58,237,0.05)", pointerEvents: "none",
        }} />

        {/* ── Topbar ── */}
        <div style={{
          position: "sticky", top: 0, zIndex: 100,
          background: "rgba(255,255,255,0.88)",
          backdropFilter: "blur(16px)",
          borderBottom: "2px solid rgba(255,255,255,0.7)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
          padding: "0 32px",
          height: 64,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          {/* Logo */}
          <div
            onClick={() => navigate(-1)}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              cursor: "pointer",
            }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.3rem",
              boxShadow: "0 4px 12px rgba(124,58,237,0.35)",
            }}>🛡️</div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.05rem", color: "#333", lineHeight: 1.1 }}>
                CyberKids
              </div>
              <div style={{ fontSize: "0.58rem", color: "#aaa", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Academy · Mes Niveaux
              </div>
            </div>
          </div>

          {/* Back + title */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "7px 16px", borderRadius: 99,
                border: "2px solid rgba(124,58,237,0.3)",
                background: "transparent",
                color: "#7c3aed",
                fontFamily: "'Fredoka One',cursive",
                fontSize: "0.85rem",
                cursor: "pointer",
                transition: "background 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(124,58,237,0.08)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              ← Retour
            </button>
            <div style={{
              padding: "7px 16px", borderRadius: 99,
              background: `${currentLevelData?.color}18`,
              border: `2px solid ${currentLevelData?.color}44`,
              fontSize: "0.8rem", fontWeight: 800,
              color: currentLevelData?.color,
              fontFamily: "'Fredoka One',cursive",
            }}>
              {currentLevelData?.mascot} Niveau actuel: {currentLevelData?.label}
            </div>
          </div>

          {/* Profile dropdown */}
          <div style={{ position: "relative" }}>
            <div
              onClick={() => setShowProfileMenu(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "7px 14px", borderRadius: 99,
                border: "2px solid rgba(0,0,0,0.08)",
                background: "rgba(255,255,255,0.9)",
                cursor: "pointer",
                transition: "box-shadow 0.2s",
                boxShadow: showProfileMenu ? "0 4px 18px rgba(0,0,0,0.1)" : "none",
              }}
            >
              <div style={{
                width: 34, height: 34, borderRadius: "50%",
                background: `linear-gradient(135deg,${currentLevelData?.color},${currentLevelData?.color}cc)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1rem", fontWeight: 900, color: "#fff", flexShrink: 0,
              }}>
                {profile?.prenom ? profile.prenom[0].toUpperCase() : "👤"}
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#333" }}>
                  {profile?.prenom || "Cyber Héros"}
                </div>
                <div style={{ fontSize: "0.62rem", color: "#aaa", fontWeight: 600 }}>
                  {currentLevelData?.label}
                </div>
              </div>
              <span style={{ fontSize: "0.7rem", color: "#aaa", marginLeft: 2 }}>
                {showProfileMenu ? "▲" : "▼"}
              </span>
            </div>

            {/* Dropdown */}
            {showProfileMenu && (
              <div style={{
                position: "absolute", top: "calc(100% + 10px)", right: 0,
                background: "#fff", borderRadius: 18,
                boxShadow: "0 16px 40px rgba(0,0,0,0.14)",
                border: "2px solid rgba(0,0,0,0.06)",
                minWidth: 200, padding: "10px 8px",
                animation: "fadeUp 0.2s ease both",
                zIndex: 200,
              }}>
                {/* User info */}
                <div style={{
                  padding: "10px 12px 12px",
                  borderBottom: "1px solid #f0f0f0",
                  marginBottom: 6,
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%",
                    background: `linear-gradient(135deg,${currentLevelData?.color},${currentLevelData?.color}cc)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "1.4rem", fontWeight: 900, color: "#fff",
                    margin: "0 auto 8px",
                  }}>
                    {profile?.prenom ? profile.prenom[0].toUpperCase() : "👤"}
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "#333" }}>
                      {profile?.prenom || ""} {profile?.nom || ""}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#aaa" }}>
                      {profile?.email || ""}
                    </div>
                    <div style={{
                      marginTop: 6,
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "3px 10px", borderRadius: 99,
                      background: `${currentLevelData?.color}18`,
                      color: currentLevelData?.color,
                      fontSize: "0.7rem", fontWeight: 800,
                    }}>
                      {currentLevelData?.mascot} {currentLevelData?.label}
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                {[
                  { icon: "👤", label: "Mon Profil", action: () => navigate("/profile") },
                  { icon: "🏅", label: "Mes Niveaux", action: () => setShowProfileMenu(false) },
                ].map((item, i) => (
                  <div
                    key={i}
                    onClick={() => { item.action(); setShowProfileMenu(false); }}
                    style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "9px 12px", borderRadius: 11,
                      cursor: "pointer", transition: "background 0.15s",
                      fontSize: "0.83rem", fontWeight: 700, color: "#444",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f5f5f8"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <span style={{ fontSize: "1rem" }}>{item.icon}</span>
                    {item.label}
                  </div>
                ))}

                {/* Divider */}
                <div style={{ height: 1, background: "#f0f0f0", margin: "6px 0" }} />

                {/* Logout */}
                <div
                  onClick={handleLogout}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 12px", borderRadius: 11,
                    cursor: "pointer", transition: "background 0.15s",
                    fontSize: "0.83rem", fontWeight: 700, color: "#ef4444",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#fff5f5"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <span style={{ fontSize: "1rem" }}>🔓</span>
                  Déconnecter
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Main Content ── */}
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 60px" }}>

          {/* Hero header */}
          <div style={{
            textAlign: "center",
            marginBottom: 48,
            animation: "fadeUp 0.5s ease both",
          }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 12, animation: "mascotBop 3s ease-in-out infinite" }}>
              🛡️
            </div>
            <h1 style={{
              fontFamily: "'Baloo 2',cursive",
              fontSize: "2.4rem",
              background: "linear-gradient(135deg,#ff6b9d,#7c3aed,#059669)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: 12,
              lineHeight: 1.15,
            }}>
              Mes Niveaux CyberKids
            </h1>
            <p style={{ fontSize: "1rem", color: "#888", fontWeight: 600, maxWidth: 520, margin: "0 auto" }}>
              Explore chaque niveau à ton rythme. Tes cours bonus et sessions précédentes restent accessibles!
            </p>

            {/* Progress steps */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: 0, marginTop: 28,
            }}>
              {LEVELS.map((level, i) => {
                const isDone = levelOrder.indexOf(level.id) < currentIdx;
                const isCurrent = level.id === currentLevelId;
                const isLocked = levelOrder.indexOf(level.id) > currentIdx;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center" }}>
                    <div style={{
                      width: 46, height: 46, borderRadius: "50%",
                      background: isDone
                        ? "linear-gradient(135deg,#10b981,#34d399)"
                        : isCurrent
                          ? level.grad
                          : "#e5e7eb",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "1.2rem",
                      border: isCurrent ? `3px solid ${level.color}` : "3px solid transparent",
                      boxShadow: isCurrent ? `0 0 14px ${level.color}55` : "none",
                      animation: isCurrent ? "pulseSoft 2s ease-in-out infinite" : "none",
                      position: "relative",
                    }}>
                      {isDone ? "✓" : isLocked ? "🔒" : level.mascot}
                      {isCurrent && (
                        <div style={{
                          position: "absolute", top: -6, right: -6,
                          width: 18, height: 18, borderRadius: "50%",
                          background: "#fbbf24",
                          border: "2px solid #fff",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "0.55rem", fontWeight: 900, color: "#fff",
                        }}>★</div>
                      )}
                    </div>
                    {i < LEVELS.length - 1 && (
                      <div style={{
                        width: 60, height: 4, borderRadius: 99,
                        background: isDone
                          ? "linear-gradient(90deg,#10b981,#34d399)"
                          : "#e5e7eb",
                        margin: "0 4px",
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Level Cards Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 24,
          }}>
            {LEVELS.map((level, i) => (
              <LevelCard
                key={level.id}
                level={level}
                currentLevelId={currentLevelId}
                userXpByLevel={userXpByLevel}
                index={i}
                onClick={(route) => navigate(route)}
              />
            ))}
          </div>

          {/* Info banner */}
          <div style={{
            marginTop: 40,
            padding: "20px 24px",
            borderRadius: 20,
            background: "rgba(255,255,255,0.8)",
            border: "2px solid rgba(124,58,237,0.2)",
            display: "flex", alignItems: "flex-start", gap: 16,
            animation: "fadeUp 0.5s ease 0.4s both",
          }}>
            <div style={{ fontSize: "2rem", flexShrink: 0 }}>💡</div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1rem", color: "#7c3aed", marginBottom: 6 }}>
                Comment fonctionne la progression?
              </div>
              <div style={{ fontSize: "0.82rem", color: "#666", lineHeight: 1.7 }}>
                • <strong>Niveaux précédents</strong> : toujours accessibles avec tous leurs cours bonus et sessions<br />
                • <strong>Niveau actuel</strong> : ton terrain de jeu principal — complète les sessions pour débloquer le suivant!<br />
                • <strong>Niveau suivant</strong> : se débloque après avoir réussi le Quiz Final du niveau actuel avec ≥70%<br />
                • <strong>Niveaux verrouillés</strong> : patience, tu y arriveras bientôt! 🚀
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}