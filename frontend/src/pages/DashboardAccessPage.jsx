/// DashboardAccessPage.jsx — CyberPro Academy · Mes Niveaux PRO
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import ProProgressionService from "../services/ProProgressionService";

/* ─────────────────── CSS GLOBAL ─────────────────── */
const PAGE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,700&family=DM+Mono:wght@400;500&family=Bebas+Neue&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; }
  body { -webkit-font-smoothing: antialiased; font-family: 'DM Sans', sans-serif; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(28px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50%       { transform: scale(1.07); }
  }
  @keyframes glow {
    0%, 100% { opacity: 0.7; }
    50%       { opacity: 1; }
  }
  @keyframes lockBounce {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    30%       { transform: translateY(-5px) rotate(-8deg); }
    60%       { transform: translateY(-3px) rotate(6deg); }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes ping {
    0%        { transform: scale(1); opacity: 1; }
    75%, 100% { transform: scale(2.2); opacity: 0; }
  }

  .pro-card {
    transition: transform .35s cubic-bezier(.23,1,.32,1),
                box-shadow .35s cubic-bezier(.23,1,.32,1),
                border-color .3s ease;
  }
  .pro-card.unlocked:hover { transform: translateY(-10px) scale(1.015); }
  .pro-card.locked { cursor: not-allowed; }
  .pro-card.locked:hover .lock-shake { animation: lockBounce .5s ease; }

  .cta-btn {
    transition: transform .2s ease, filter .2s ease, box-shadow .2s ease;
    cursor: pointer;
    border: none;
  }
  .cta-btn:hover { transform: scale(1.06); filter: brightness(1.12); }
  .cta-btn:active { transform: scale(.96); }

  .back-btn {
    transition: background .2s, color .2s;
    cursor: pointer;
    border: none;
    background: none;
  }
  .back-btn:hover { background: rgba(255,255,255,.1) !important; color: #f9fafb !important; }

  .ping-dot { animation: ping 1.5s cubic-bezier(0,0,.2,1) infinite; }
`;

/* ─────────────────── CONFIG NIVEAUX ─────────────────── */
const LEVELS = [
  {
    id: "debutant",
    apiKey: "DEBUTANT",
    route: "/DashboardProDebutant",
    label: "Débutant",
    num: "01",
    icon: "🛡️",
    hex: "#6366f1",
    rgb: "99,102,241",
    grad: "linear-gradient(135deg,#4338ca 0%,#6366f1 55%,#818cf8 100%)",
    tag: "NIVEAU 01",
    desc: "Fondamentaux de la cybersécurité professionnelle. Posez des bases solides avant d'aller plus loin.",
    topics: ["Politiques sécurité", "Sécurité réseau", "Analyse des menaces", "Conformité RGPD"],
    xpMax: 500,
    hint: "Ce niveau est toujours accessible — commencez ici.",
  },
  {
    id: "intermediaire",
    apiKey: "INTERMEDIAIRE",
    route: "/DashboardProIntermediare",
    label: "Intermédiaire",
    num: "02",
    icon: "⚡",
    hex: "#8b5cf6",
    rgb: "139,92,246",
    grad: "linear-gradient(135deg,#6d28d9 0%,#8b5cf6 55%,#a78bfa 100%)",
    tag: "NIVEAU 02",
    desc: "Techniques avancées de défense, forensics et réponse aux incidents. Montez en puissance.",
    topics: ["Threat Hunting", "Digital Forensics", "SOC & SIEM", "Incident Response"],
    xpMax: 500,
    hint: "Terminez le quiz final du niveau Débutant pour débloquer.",
  },
  {
    id: "expert",
    apiKey: "EXPERT",
    route: "/DashboardProExpert",
    label: "Expert",
    num: "03",
    icon: "🏆",
    hex: "#0ea5e9",
    rgb: "14,165,233",
    grad: "linear-gradient(135deg,#0369a1 0%,#0ea5e9 55%,#38bdf8 100%)",
    tag: "NIVEAU 03",
    desc: "Maîtrise totale : Red Team, pentesting avancé, architecture sécurisée, certifications.",
    topics: ["Red Team Ops", "Pentest avancé", "Archi sécurisée", "CISSP & Certs"],
    xpMax: 500,
    hint: "Terminez le quiz final du niveau Intermédiaire pour débloquer.",
  },
];

/* ─────────────────── CARD ─────────────────── */
function LevelCard({ level, isUnlocked, isCompleted, isCurrent, pct, answered, total, index, onNavigate }) {
  const [hovered, setHovered] = useState(false);
  const isLocked = !isUnlocked;

  const badge = isLocked
    ? { label: "Verrouillé",  bg: "rgba(255,255,255,.05)", color: "#4b5563" }
    : isCompleted
    ? { label: "Complété ✓",  bg: "rgba(52,211,153,.14)",  color: "#34d399" }
    : isCurrent
    ? { label: "En cours",    bg: `rgba(${level.rgb},.18)`, color: level.hex }
    : { label: "Disponible",  bg: `rgba(${level.rgb},.12)`, color: level.hex };

  const ctaLabel = isCompleted ? "Réviser →" : isCurrent ? "Continuer →" : "Démarrer →";

  return (
    <div
      className={`pro-card ${isLocked ? "locked" : "unlocked"}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => !isLocked && onNavigate(level.route)}
      style={{
        position: "relative",
        borderRadius: 20,
        padding: "36px 30px",
        background: isLocked ? "rgba(255,255,255,.025)" : "rgba(255,255,255,.055)",
        border: `1.5px solid ${
          isLocked ? "rgba(255,255,255,.07)" : hovered ? level.hex : `rgba(${level.rgb},.3)`
        }`,
        cursor: isLocked ? "not-allowed" : "pointer",
        opacity: isLocked ? 0.52 : 1,
        boxShadow: !isLocked && hovered
          ? `0 28px 64px rgba(${level.rgb},.22), 0 0 0 1px rgba(${level.rgb},.1) inset`
          : "0 4px 28px rgba(0,0,0,.28)",
        animation: `fadeUp .55s cubic-bezier(.23,1,.32,1) ${index * 0.12 + 0.08}s both`,
        overflow: "hidden",
      }}
    >
      {/* Watermark number */}
      <div style={{
        position: "absolute", right: -4, bottom: -28,
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "9rem", lineHeight: 1,
        color: isLocked ? "rgba(255,255,255,.025)" : `rgba(${level.rgb},.07)`,
        pointerEvents: "none", userSelect: "none", letterSpacing: "-4px",
      }}>{level.num}</div>

      {/* Ambient glow */}
      {!isLocked && (
        <div style={{
          position: "absolute", top: -50, right: -50,
          width: 200, height: 200, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(${level.rgb},.16) 0%, transparent 70%)`,
          pointerEvents: "none",
        }} />
      )}

      {/* Lock icon OR active ping */}
      {isLocked && (
        <div className="lock-shake" style={{
          position: "absolute", top: 18, right: 18,
          width: 32, height: 32, borderRadius: "50%",
          background: "rgba(255,255,255,.06)",
          border: "1px solid rgba(255,255,255,.1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: ".85rem",
        }}>🔒</div>
      )}
      {isCurrent && !isCompleted && !isLocked && (
        <div style={{ position: "absolute", top: 22, right: 22 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: level.hex, position: "relative" }}>
            <div className="ping-dot" style={{
              position: "absolute", inset: 0, borderRadius: "50%", background: level.hex,
            }} />
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 18 }}>
        <div style={{
          width: 54, height: 54, borderRadius: 14, flexShrink: 0,
          background: isLocked ? "rgba(255,255,255,.07)" : level.grad,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.5rem",
          boxShadow: !isLocked ? `0 8px 24px rgba(${level.rgb},.38)` : "none",
        }}>
          {isLocked ? "🔒" : level.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'DM Mono', monospace", fontSize: ".6rem", letterSpacing: "2.5px",
            color: isLocked ? "#374151" : level.hex, marginBottom: 5,
          }}>{level.tag}</div>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.85rem", lineHeight: 1,
            color: isLocked ? "#374151" : "#f9fafb", letterSpacing: "1.5px", marginBottom: 8,
          }}>{level.label}</div>
          <span style={{
            display: "inline-flex", alignItems: "center",
            padding: "3px 10px", borderRadius: 99, background: badge.bg,
            fontFamily: "'DM Mono', monospace", fontSize: ".63rem", letterSpacing: ".5px",
            color: badge.color,
          }}>{badge.label}</span>
        </div>
      </div>

      {/* Description */}
      <p style={{
        fontSize: ".82rem", lineHeight: 1.75,
        color: isLocked ? "#374151" : "#9ca3af", marginBottom: 16,
      }}>{level.desc}</p>

      {/* Topics chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 22 }}>
        {level.topics.map((t, i) => (
          <span key={i} style={{
            padding: "4px 11px", borderRadius: 7,
            background: isLocked ? "rgba(255,255,255,.03)" : `rgba(${level.rgb},.1)`,
            border: `1px solid ${isLocked ? "rgba(255,255,255,.07)" : `rgba(${level.rgb},.22)`}`,
            fontFamily: "'DM Mono', monospace", fontSize: ".65rem", letterSpacing: ".3px",
            color: isLocked ? "#374151" : level.hex,
          }}>{t}</span>
        ))}
      </div>

      {/* Progress OR unlock hint */}
      {!isLocked ? (
        <div style={{ marginBottom: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
            <span style={{ fontFamily: "'DM Mono',monospace", fontSize: ".65rem", color: "#6b7280" }}>
              Progression
            </span>
            <span style={{
              fontFamily: "'DM Mono',monospace", fontSize: ".65rem", fontWeight: 500,
              color: pct === 100 ? "#34d399" : level.hex,
            }}>{pct}%</span>
          </div>
          <div style={{ height: 5, background: "rgba(255,255,255,.07)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{
              height: "100%", width: `${pct}%`,
              background: pct === 100 ? "linear-gradient(90deg,#10b981,#34d399)" : level.grad,
              borderRadius: 99, boxShadow: `0 0 8px rgba(${level.rgb},.55)`,
              transition: "width 1.4s cubic-bezier(.23,1,.32,1)",
            }} />
          </div>
        </div>
      ) : (
        <div style={{
          marginBottom: 22, padding: "10px 14px", borderRadius: 10,
          background: "rgba(255,255,255,.03)", border: "1px dashed rgba(255,255,255,.09)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ fontSize: ".8rem" }}>💡</span>
          <span style={{ fontSize: ".72rem", color: "#6b7280", lineHeight: 1.55 }}>{level.hint}</span>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: ".65rem", color: "#4b5563" }}>
          {isUnlocked ? `${answered}/${total} questions · ${level.xpMax} XP` : "— / —"}
        </span>
        {!isLocked ? (
          <button
            className="cta-btn"
            onClick={(e) => { e.stopPropagation(); onNavigate(level.route); }}
            style={{
              padding: "10px 20px", borderRadius: 10,
              background: isCompleted ? "rgba(255,255,255,.08)" : level.grad,
              color: "#fff", fontFamily: "'DM Sans', sans-serif",
              fontSize: ".82rem", fontWeight: 700,
              boxShadow: isCompleted ? "none" : `0 4px 18px rgba(${level.rgb},.42)`,
              animation: isCurrent && !isCompleted ? "pulse 2.6s ease-in-out infinite" : "none",
              letterSpacing: ".3px",
            }}
          >{ctaLabel}</button>
        ) : (
          <div style={{
            padding: "10px 20px", borderRadius: 10, background: "rgba(255,255,255,.04)",
            fontFamily: "'DM Sans', sans-serif", fontSize: ".82rem", fontWeight: 600, color: "#374151",
          }}>Verrouillé 🔒</div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────── STEPPER ─────────────────── */
function Stepper({ levelsState, currentLevelId }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 52 }}>
      {LEVELS.map((lv, i) => {
        const { isUnlocked, isCompleted } = levelsState[lv.id];
        const isActive = isUnlocked && !isCompleted && lv.id === currentLevelId;
        return (
          <div key={lv.id} style={{ display: "flex", alignItems: "center" }}>
            <div style={{
              width: 46, height: 46, borderRadius: "50%",
              background: !isUnlocked
                ? "rgba(255,255,255,.06)"
                : isCompleted
                ? "linear-gradient(135deg,#10b981,#34d399)"
                : lv.grad,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem",
              border: `2px solid ${!isUnlocked ? "rgba(255,255,255,.09)" : isCompleted ? "#10b981" : lv.hex}`,
              boxShadow: isActive ? `0 0 0 5px rgba(${lv.rgb},.22)` : "none",
              position: "relative", transition: "all .35s",
              animation: isActive ? "glow 2s ease-in-out infinite" : "none",
            }}>
              {!isUnlocked ? "🔒" : isCompleted ? "✓" : lv.icon}
              {isActive && (
                <div style={{
                  position: "absolute", top: -3, right: -3, width: 12, height: 12,
                  borderRadius: "50%", background: lv.hex, border: "2px solid #0a0a18",
                }} />
              )}
            </div>
            {i < LEVELS.length - 1 && (
              <div style={{
                width: 72, height: 2,
                background: isCompleted ? "linear-gradient(90deg,#10b981,#34d399)" : "rgba(255,255,255,.08)",
                transition: "background .5s",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────── PAGE PRINCIPALE ─────────────────── */
export default function DashboardAccessPage() {
  const navigate  = useNavigate();
  const tokenUser = getUserFromToken();

  const [proProgression, setProProgression] = useState(null);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);

  useEffect(() => {
    const fetchProgression = async () => {
      try {
        setError(null);
        const data = await ProProgressionService.getUserProgression();
        setProProgression(data);
      } catch (err) {
        console.warn("Progression API indisponible:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProgression();
    const interval = setInterval(fetchProgression, 30_000);

    const onVis = () => {
      if (!document.hidden) {
        const stale = localStorage.getItem('cyberpro_progression_stale');
        if (stale) localStorage.removeItem('cyberpro_progression_stale');
        fetchProgression();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    // Écouter le niveau complété depuis ProDashboardCore ou DashboardProIntermediare
    const onLevelCompleted = async (e) => {
      if (e.detail?.newToken) {
        localStorage.setItem('accessToken', e.detail.newToken);
      }
      // Attendre un court délai pour que le backend ait fini de persister
      await new Promise(resolve => setTimeout(resolve, 500));
      fetchProgression();
    };
    window.addEventListener('cyberpro:level-completed', onLevelCompleted);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener('cyberpro:level-completed', onLevelCompleted);
    };
  }, []);

  /* ── Calcul des états depuis l'API ── */
  const levelsState = useMemo(() => {
    const debutantCompleted      = ProProgressionService.isLevelCompleted("DEBUTANT",      proProgression);
    const intermediaireCompleted = ProProgressionService.isLevelCompleted("INTERMEDIAIRE", proProgression);
    const expertCompleted        = ProProgressionService.isLevelCompleted("EXPERT",        proProgression);

    // ✅ Fallback sur le niveau du token JWT si l'API est indisponible
    const tokenNiveau = tokenUser?.niveau?.toUpperCase() || "DEBUTANT";
    const tokenInterUnlocked = ["INTERMEDIAIRE", "EXPERT"].includes(tokenNiveau);
    const tokenExpertUnlocked = tokenNiveau === "EXPERT";

    const intermediaireUnlocked = proProgression
      ? (proProgression.unlocked?.INTERMEDIAIRE === true || debutantCompleted)
      : tokenInterUnlocked;
    const expertUnlocked = proProgression
      ? (proProgression.unlocked?.EXPERT === true || intermediaireCompleted)
      : tokenExpertUnlocked;

    const ld = (key) => ProProgressionService.getLevelData(key, proProgression);

    return {
      debutant: {
        isUnlocked: true,
        isCompleted: debutantCompleted,
        pct: ProProgressionService.getLevelProgress("DEBUTANT", proProgression),
        answered: ld("DEBUTANT").answered || 0,
        total:    ld("DEBUTANT").total    || 0,
      },
      intermediaire: {
        isUnlocked: intermediaireUnlocked,
        isCompleted: intermediaireCompleted,
        pct: ProProgressionService.getLevelProgress("INTERMEDIAIRE", proProgression),
        answered: ld("INTERMEDIAIRE").answered || 0,
        total:    ld("INTERMEDIAIRE").total    || 0,
      },
      expert: {
        isUnlocked: expertUnlocked,
        isCompleted: expertCompleted,
        pct: ProProgressionService.getLevelProgress("EXPERT", proProgression),
        answered: ld("EXPERT").answered || 0,
        total:    ld("EXPERT").total    || 0,
      },
    };
  }, [proProgression, tokenUser?.niveau]);

  const currentLevelId = useMemo(() => {
    if (!levelsState.debutant.isCompleted)      return "debutant";
    if (!levelsState.intermediaire.isCompleted) return "intermediaire";
    return "expert";
  }, [levelsState]);

  const initials  = (tokenUser?.email?.[0] || "P").toUpperCase();
  const userName  = tokenUser?.email?.split("@")[0] || "Pro";
  const userNiveau = tokenUser?.niveau
    ? tokenUser.niveau.charAt(0) + tokenUser.niveau.slice(1).toLowerCase()
    : currentLevelId.charAt(0).toUpperCase() + currentLevelId.slice(1);

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div style={{
        minHeight: "100vh", background: "#0a0a18",
        fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden",
      }}>
        {/* Background */}
        <div style={{
          position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
          background:
            "radial-gradient(ellipse 70% 50% at 15% 20%, rgba(99,102,241,.13) 0%, transparent 60%)," +
            "radial-gradient(ellipse 50% 40% at 85% 80%, rgba(14,165,233,.09) 0%, transparent 60%)," +
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(139,92,246,.06) 0%, transparent 70%)",
        }} />
        <div style={{
          position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,.032) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }} />

        {/* NAVBAR */}
        <nav style={{
          position: "sticky", top: 0, zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 40px", height: 62,
          background: "rgba(10,10,24,.9)", backdropFilter: "blur(18px)",
          borderBottom: "1px solid rgba(255,255,255,.07)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg,#4338ca,#8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1rem", boxShadow: "0 4px 14px rgba(99,102,241,.45)",
            }}>🔐</div>
            <div>
              <div style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.05rem", letterSpacing: "2px", color: "#f9fafb", lineHeight: 1,
              }}>CyberPro</div>
              <div style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: ".57rem", color: "#4b5563", letterSpacing: "2.5px",
              }}>ACADEMY · MES NIVEAUX</div>
            </div>
          </div>

          <button
            className="back-btn"
            onClick={() => navigate("/dashboard")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 18px", borderRadius: 99,
              background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)",
              fontFamily: "'DM Sans', sans-serif", fontSize: ".82rem", fontWeight: 500, color: "#9ca3af",
            }}
          >← Retour au dashboard</button>

          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "5px 14px 5px 5px", borderRadius: 99,
            background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.08)",
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "linear-gradient(135deg,#4338ca,#8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: ".84rem",
            }}>{initials}</div>
            <div>
              <div style={{ fontSize: ".8rem", fontWeight: 600, color: "#f9fafb", lineHeight: 1.2 }}>{userName}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: ".58rem", color: "#6b7280", lineHeight: 1.2 }}>{userNiveau}</div>
            </div>
          </div>
        </nav>

        {/* CONTENU */}
        <div style={{ position: "relative", zIndex: 1, padding: "0 24px 80px" }}>

          {/* Hero */}
          <div style={{ textAlign: "center", padding: "60px 0 44px" }}>
            <div style={{
              display: "inline-block", fontFamily: "'DM Mono', monospace",
              fontSize: ".62rem", letterSpacing: "3px", color: "#6366f1",
              padding: "4px 14px", borderRadius: 99,
              background: "rgba(99,102,241,.1)", border: "1px solid rgba(99,102,241,.22)", marginBottom: 18,
            }}>Parcours de formation PRO</div>
            <h1 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(2.8rem,6vw,5rem)", letterSpacing: "3px", lineHeight: .95,
              color: "#f9fafb", marginBottom: 18,
            }}>
              Mes Niveaux{" "}
              <span style={{
                background: "linear-gradient(135deg,#6366f1,#8b5cf6,#0ea5e9)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              }}>CyberPro</span>
            </h1>
            <p style={{ fontSize: ".95rem", color: "#6b7280", lineHeight: 1.8, maxWidth: 500, margin: "0 auto" }}>
              Progressez à votre rythme. Vos cours et sessions précédents restent accessibles à tout moment.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "32px 0 52px" }}>
              <div style={{
                width: 34, height: 34, border: "3px solid rgba(99,102,241,.18)",
                borderTopColor: "#6366f1", borderRadius: "50%", margin: "0 auto 12px",
                animation: "spin 1s linear infinite",
              }} />
              <p style={{ fontFamily: "'DM Mono', monospace", fontSize: ".72rem", color: "#4b5563" }}>
                Chargement de la progression…
              </p>
            </div>
          )}

          {/* Error banner */}
          {error && !loading && (
            <div style={{
              maxWidth: 560, margin: "0 auto 32px", padding: "12px 18px", borderRadius: 12,
              background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)",
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span>⚠️</span>
                <span style={{ fontSize: ".78rem", color: "#f87171" }}>
                  Impossible de charger votre progression. Vérifiez votre connexion.
                </span>
              </div>
              <button
                onClick={async () => {
                  setLoading(true);
                  setError(null);
                  try {
                    const data = await ProProgressionService.getUserProgression();
                    setProProgression(data);
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                style={{
                  padding: "7px 16px", borderRadius: 8, border: "none", cursor: "pointer",
                  background: "#ef4444", color: "#fff", fontWeight: 700, fontSize: ".75rem",
                  flexShrink: 0,
                }}
              >Réessayer</button>
            </div>
          )}

          {/* Stepper */}
          {!loading && <Stepper levelsState={levelsState} currentLevelId={currentLevelId} />}

          {/* Cards */}
          {!loading && (
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
              gap: 24, maxWidth: 1140, margin: "0 auto",
            }}>
              {LEVELS.map((lv, i) => {
                const s = levelsState[lv.id];
                return (
                  <LevelCard
                    key={lv.id}
                    level={lv}
                    isUnlocked={s.isUnlocked}
                    isCompleted={s.isCompleted}
                    isCurrent={lv.id === currentLevelId}
                    pct={s.pct}
                    answered={s.answered}
                    total={s.total}
                    index={i}
                    onNavigate={(route) => navigate(route)}
                  />
                );
              })}
            </div>
          )}

          {!loading && (
            <p style={{
              textAlign: "center", marginTop: 48,
              fontFamily: "'DM Mono', monospace", fontSize: ".62rem", color: "#1f2937", letterSpacing: ".5px",
            }}>
              CyberPro Academy · Progression synchronisée automatiquement
            </p>
          )}
        </div>
      </div>
    </>
  );
}





