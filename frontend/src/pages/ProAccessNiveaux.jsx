// ProAccessNiveaux.jsx
// ProAccessNiveaux.jsx
// Page de gestion des niveaux CyberPro — Progression sécurisée & persistante
// Règle : DÉBUTANT accessible dès le départ, suivants se débloquent par complétion

import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import ProProgressionService from "../services/ProProgressionService";

/* ─── Styles globaux ─────────────────────────────────────────────────────── */
const PAGE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  html,body,#root{height:100%;font-family:'Space Grotesk',sans-serif;}
  body{-webkit-font-smoothing:antialiased;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
  @keyframes lockShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(5deg)}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes skeletonPulse{0%,100%{opacity:0.4}50%{opacity:0.8}}
  @keyframes unlockBounce{0%{transform:scale(0.8) rotate(-10deg)}60%{transform:scale(1.2) rotate(5deg)}100%{transform:scale(1) rotate(0deg)}}
`;

/* ─── Constantes ─────────────────────────────────────────────────────────── */
const LEVEL_ORDER = ["debutant", "intermediaire", "expert"];

const LEVEL_ROUTES = {
  DEBUTANT:      "/DashboardProDebutant",
  INTERMEDIAIRE: "/DashboardProIntermediare",
  EXPERT:        "/DashboardProExpert",
};

const LEVELS = [
  {
    id: "debutant",
    key: "DEBUTANT",
    route: "/DashboardProDebutant",
    label: "Débutant",
    emoji: "🛡️",
    color: "#2563eb",
    grad: "linear-gradient(135deg,#1e3a8a 0%,#2563eb 60%,#60a5fa 100%)",
    bg: "#eff6ff",
    tag: "📘 Niveau 1",
    desc: "Fondamentaux de la cybersécurité professionnelle",
    topics: ["🔐 Politiques sécurité", "🌐 Sécurité réseau", "🦠 Analyse menaces", "📋 Conformité RGPD"],
    sessions: 4,
    xpMax: 500,
  },
  {
    id: "intermediaire",
    key: "INTERMEDIAIRE",
    route: "/DashboardProIntermediare",
    label: "Intermédiaire",
    emoji: "⚡",
    color: "#7c3aed",
    grad: "linear-gradient(135deg,#4c1d95 0%,#7c3aed 60%,#a78bfa 100%)",
    bg: "#f5f3ff",
    tag: "🚀 Niveau 2",
    desc: "Techniques avancées de défense et d'analyse",
    topics: ["🕵️ Threat Hunting", "🔍 Forensics", "🛡️ SOC & SIEM", "⚡ Incident Response"],
    sessions: 4,
    xpMax: 500,
  },
  {
    id: "expert",
    key: "EXPERT",
    route: "/DashboardProExpert",
    label: "Expert",
    emoji: "🏆",
    color: "#059669",
    grad: "linear-gradient(135deg,#064e3b 0%,#059669 60%,#34d399 100%)",
    bg: "#ecfdf5",
    tag: "💎 Niveau 3",
    desc: "Maîtrise totale : Red Team, pentest, architecture",
    topics: ["🎯 Red Team Ops", "🔓 Pentest avancé", "🏗️ Archi sécurisée", "🏆 CISSP & Certs"],
    sessions: 4,
    xpMax: 500,
  },
];

/* ─── Squelette de chargement ────────────────────────────────────────────── */
function SkeletonCard({ index }) {
  return (
    <div style={{
      borderRadius: 24, padding: "32px 28px",
      background: "rgba(255,255,255,0.7)", border: "2px solid #e5e7eb",
      animation: `fadeUp 0.4s ease ${0.1 * index}s both`,
    }}>
      {[80, 120, 60, 40].map((w, i) => (
        <div key={i} style={{
          height: i === 0 ? 48 : 16,
          width: `${w}%`,
          borderRadius: 8,
          background: "linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)",
          backgroundSize: "200% 100%",
          marginBottom: 16,
          animation: "skeletonPulse 1.4s ease-in-out infinite",
          animationDelay: `${i * 0.1}s`,
        }} />
      ))}
    </div>
  );
}

/* ─── Carte de niveau ─────────────────────────────────────────────────────── */
function LevelCard({ level, status, index, onClick }) {
  const [hovered, setHovered] = useState(false);

  const { unlocked: isUnlocked, completed: isCompleted, percentage: pct = 0, answered = 0 } = status;

  let statusLabel, statusColor, statusBg;
  if (!isUnlocked) {
    statusLabel = "🔒 Verrouillé";   statusColor = "#9ca3af"; statusBg = "#f3f4f6";
  } else if (isCompleted) {
    statusLabel = "✅ Complété";     statusColor = "#10b981"; statusBg = "#d1fae5";
  } else if (pct > 0) {
    statusLabel = "🎯 En cours";     statusColor = level.color; statusBg = level.bg;
  } else {
    statusLabel = "🔓 Débloqué";    statusColor = level.color; statusBg = `${level.color}18`;
  }

  return (
    <div
      onClick={() => isUnlocked && onClick(level.route)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 24, padding: "32px 28px",
        background: !isUnlocked ? "rgba(245,245,245,0.5)" : "rgba(255,255,255,0.97)",
        border: `2px solid ${!isUnlocked ? "#e5e7eb" : hovered ? level.color : level.color + "44"}`,
        cursor: !isUnlocked ? "not-allowed" : "pointer",
        opacity: !isUnlocked ? 0.55 : 1,
        transition: "transform 0.3s, box-shadow 0.3s, border-color 0.3s, opacity 0.3s",
        transform: isUnlocked && hovered ? "translateY(-10px) scale(1.015)" : "translateY(0) scale(1)",
        boxShadow: isUnlocked && hovered ? `0 24px 60px ${level.color}28` : "0 4px 24px rgba(0,0,0,0.07)",
        animation: `fadeUp 0.5s ease ${0.12 * index}s both`,
        position: "relative", overflow: "hidden",
      }}
    >
      {/* Décoration fond */}
      <div style={{ position:"absolute",right:-24,top:-24,width:160,height:160,borderRadius:"50%",background:`${level.color}06`,pointerEvents:"none" }} />
      <div style={{ position:"absolute",right:16,bottom:16,fontSize:"5rem",opacity:0.04,pointerEvents:"none" }}>{level.emoji}</div>

      {/* Badge top-right */}
      {!isUnlocked && (
        <div style={{ position:"absolute",top:16,right:16,width:34,height:34,borderRadius:"50%",background:"#f3f4f6",border:"2px solid #e5e7eb",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",animation:hovered?"lockShake 0.5s ease":"none" }}>🔒</div>
      )}
      {isCompleted && (
        <div style={{ position:"absolute",top:16,right:16,width:34,height:34,borderRadius:"50%",background:"#d1fae5",border:"2px solid #10b981",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",animation:"unlockBounce 0.5s ease" }}>✅</div>
      )}

      {/* En-tête */}
      <div style={{ display:"flex",alignItems:"center",gap:16,marginBottom:20 }}>
        <div style={{ width:60,height:60,borderRadius:16,flexShrink:0,background:!isUnlocked?"#e5e7eb":level.grad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.8rem",boxShadow:isUnlocked?`0 8px 20px ${level.color}44`:"none",animation:isUnlocked&&!isCompleted&&pct>0?"float 3s ease-in-out infinite":"none" }}>
          {!isUnlocked ? "🔒" : level.emoji}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"'Syne',sans-serif",fontSize:"1.4rem",fontWeight:800,color:!isUnlocked?"#d1d5db":level.color,lineHeight:1.1,marginBottom:6 }}>{level.label}</div>
          <div style={{ display:"inline-flex",alignItems:"center",padding:"3px 12px",borderRadius:99,background:statusBg,fontSize:"0.7rem",fontWeight:700,color:statusColor }}>{statusLabel}</div>
        </div>
      </div>

      <p style={{ fontSize:"0.84rem",color:!isUnlocked?"#d1d5db":"#555",fontWeight:500,marginBottom:16,lineHeight:1.6 }}>{level.desc}</p>

      <div style={{ display:"flex",flexWrap:"wrap",gap:6,marginBottom:20 }}>
        {level.topics.map((t, i) => (
          <span key={i} style={{ padding:"4px 10px",borderRadius:99,background:!isUnlocked?"#f3f4f6":`${level.color}12`,fontSize:"0.68rem",fontWeight:700,color:!isUnlocked?"#d1d5db":level.color,border:`1px solid ${!isUnlocked?"#e5e7eb":level.color+"2a"}` }}>{t}</span>
        ))}
      </div>

      {isUnlocked && (
        <>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
            <span style={{ fontSize:"0.7rem",fontWeight:700,color:"#999" }}>Progression</span>
            <span style={{ fontSize:"0.7rem",fontWeight:700,color:level.color }}>{pct}%</span>
          </div>
          <div style={{ height:7,background:"rgba(0,0,0,0.06)",borderRadius:99,overflow:"hidden",marginBottom:18 }}>
            <div style={{ width:`${pct}%`,height:"100%",background:level.grad,borderRadius:99,transition:"width 1.2s ease",boxShadow:pct>0?`0 0 10px ${level.color}55`:"none" }} />
          </div>
        </>
      )}

      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <span style={{ fontSize:"0.7rem",fontWeight:600,color:!isUnlocked?"#9ca3af":"#6b7280" }}>
          {answered}/{level.sessions} sessions · {answered}/{level.xpMax} XP
        </span>
        {isUnlocked ? (
          <div style={{ display:"flex",alignItems:"center",gap:6,padding:"9px 18px",borderRadius:99,background:level.grad,color:"#fff",fontFamily:"'Syne',sans-serif",fontSize:"0.85rem",fontWeight:700,boxShadow:`0 4px 16px ${level.color}44`,animation:!isCompleted&&pct>0&&pct<100?"pulse 2s ease-in-out infinite":"none" }}>
            {isCompleted ? "Réviser →" : pct > 0 ? "Continuer →" : "Démarrer →"}
          </div>
        ) : (
          <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,0.82)",borderRadius:24,color:"#6b7280",fontWeight:700,fontSize:"0.95rem",pointerEvents:"none",gap:8 }}>
            <span style={{ fontSize:"2rem" }}>🔒</span>
            <span>Niveau verrouillé</span>
            <span style={{ fontSize:"0.72rem",fontWeight:500,color:"#9ca3af",textAlign:"center",maxWidth:180 }}>Terminez le niveau précédent pour débloquer</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Composant principal ─────────────────────────────────────────────────── */
export default function ProAccessNiveaux() {
  const navigate = useNavigate();
  const tokenUser = getUserFromToken();

  const [proProgression, setProProgression] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const fetchProgression = useCallback(async () => {
    try {
      setError(null);
      const data = await ProProgressionService.getUserProgression();
      setProProgression(data);
    } catch (err) {
      console.error("Erreur chargement progression:", err);
      setError("Impossible de charger votre progression. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchProgression();

    // Rafraîchissement périodique (30s)
    const interval = setInterval(fetchProgression, 30_000);

    // Rafraîchissement au retour sur l'onglet
    const onVisible = () => {
      if (!document.hidden) {
        // Vérifier si la progression a été invalidée pendant l'absence
        const stale = localStorage.getItem('cyberpro_progression_stale');
        if (stale) {
          localStorage.removeItem('cyberpro_progression_stale');
          setLoading(true);
        }
        fetchProgression();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    // Écouter l'event custom émis par ProDashboardCore après complétion d'un niveau
    const onLevelCompleted = (e) => {
      console.log('[ProAccessNiveaux] Niveau complété:', e.detail?.niveau);
      // Mettre à jour le token si un nouveau est fourni
      if (e.detail?.newToken) {
        localStorage.setItem('accessToken', e.detail.newToken);
      }
      // Recharger immédiatement la progression
      setLoading(true);
      fetchProgression();
    };
    window.addEventListener('cyberpro:level-completed', onLevelCompleted);

    // Vérifier au montage si une progression stale existe (ex: retour depuis dashboard)
    const staleOnMount = localStorage.getItem('cyberpro_progression_stale');
    if (staleOnMount) {
      localStorage.removeItem('cyberpro_progression_stale');
    }

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener('cyberpro:level-completed', onLevelCompleted);
    };
  }, [fetchProgression, retryKey]);

  /* ── Statuts calculés ─────────────────────────────────────────────────── */
  // Règle : DÉBUTANT toujours accessible.
  //         INTERMÉDIAIRE débloqué si DÉBUTANT complété.
  //         EXPERT débloqué si INTERMÉDIAIRE complété.
  //         Niveaux complétés restent accessibles pour révision.
  const levelStatuses = useMemo(() => {
    // ✅ Fallback 1 : niveau du token JWT (mis à jour après completeLevelAndAdvance)
    const tokenNiveau = tokenUser?.niveau?.toUpperCase() || "DEBUTANT";
    const tokenInterUnlocked = ["INTERMEDIAIRE", "EXPERT"].includes(tokenNiveau);
    const tokenExpertUnlocked = tokenNiveau === "EXPERT";

    const defaults = {
      debutant:      { unlocked: true,              completed: false, percentage: 0, answered: 0 },
      intermediaire: { unlocked: tokenInterUnlocked, completed: false, percentage: 0, answered: 0 },
      expert:        { unlocked: tokenExpertUnlocked, completed: false, percentage: 0, answered: 0 },
    };
    if (!proProgression) return defaults;

    const debDone   = ProProgressionService.isLevelCompleted("DEBUTANT", proProgression);
    const interDone = ProProgressionService.isLevelCompleted("INTERMEDIAIRE", proProgression);
    const expDone   = ProProgressionService.isLevelCompleted("EXPERT", proProgression);

    // ✅ Fallback 2 : userNiveau retourné par l'API (champ du user en BDD)
    const apiNiveau = proProgression.userNiveau || tokenNiveau;
    const apiInterUnlocked = ["INTERMEDIAIRE", "EXPERT"].includes(apiNiveau);
    const apiExpertUnlocked = apiNiveau === "EXPERT";

    return {
      debutant:      { unlocked: true,                           completed: debDone,   percentage: ProProgressionService.getLevelProgress("DEBUTANT", proProgression),      answered: ProProgressionService.getLevelData("DEBUTANT", proProgression)?.answered || 0 },
      intermediaire: { unlocked: debDone || apiInterUnlocked,   completed: interDone, percentage: ProProgressionService.getLevelProgress("INTERMEDIAIRE", proProgression), answered: ProProgressionService.getLevelData("INTERMEDIAIRE", proProgression)?.answered || 0 },
      expert:        { unlocked: interDone || apiExpertUnlocked, completed: expDone,   percentage: ProProgressionService.getLevelProgress("EXPERT", proProgression),         answered: ProProgressionService.getLevelData("EXPERT", proProgression)?.answered || 0 },
    };
  }, [proProgression, tokenUser?.niveau]);

  const currentLevelId = useMemo(() => {
    if (!levelStatuses.debutant.completed) return "debutant";
    if (!levelStatuses.intermediaire.completed) return "intermediaire";
    return "expert";
  }, [levelStatuses]);

  // Note: on ne stocke plus userLevel ici pour ne pas écraser la valeur du quiz.
  // La navigation par carte utilise level.route directement (indépendant de localStorage).

  const returnRoute = LEVEL_ROUTES[currentLevelId.toUpperCase()] || "/DashboardProDebutant";

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div style={{ minHeight:"100vh",background:"linear-gradient(135deg,#f0f4ff 0%,#faf5ff 50%,#f0fdf4 100%)",fontFamily:"'Space Grotesk',sans-serif" }}>

        {/* Navbar */}
        <nav style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 32px",height:64,background:"rgba(255,255,255,0.85)",backdropFilter:"blur(12px)",borderBottom:"1px solid rgba(0,0,0,0.07)",position:"sticky",top:0,zIndex:100 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#2563eb,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.1rem" }}>🔐</div>
            <div>
              <div style={{ fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"0.95rem",color:"#1e293b" }}>CyberPro</div>
              <div style={{ fontSize:"0.65rem",color:"#94a3b8",fontWeight:600 }}>ACADEMY · MES NIVEAUX</div>
            </div>
          </div>
          <button onClick={() => navigate(returnRoute)} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:99,background:"rgba(0,0,0,0.05)",border:"1px solid rgba(0,0,0,0.08)",cursor:"pointer",fontSize:"0.82rem",fontWeight:600,color:"#64748b" }}>← Retour au dashboard</button>
          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            <div style={{ width:36,height:36,borderRadius:"50%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:"0.9rem" }}>{tokenUser?.firstName?.[0]||tokenUser?.email?.[0]?.toUpperCase()||"P"}</div>
            <div>
              <div style={{ fontSize:"0.82rem",fontWeight:700,color:"#1e293b" }}>{tokenUser?.firstName||"Pro"}</div>
              <div style={{ fontSize:"0.65rem",color:"#94a3b8",fontWeight:600,textTransform:"capitalize" }}>{currentLevelId}</div>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <div style={{ textAlign:"center",padding:"52px 24px 40px" }}>
          <div style={{ fontSize:"3rem",marginBottom:16,animation:"float 3s ease-in-out infinite" }}>🔐</div>
          <h1 style={{ fontFamily:"'Syne',sans-serif",fontSize:"clamp(1.8rem,4vw,2.8rem)",fontWeight:800,background:"linear-gradient(135deg,#2563eb,#7c3aed,#059669)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",marginBottom:12 }}>Mes Niveaux CyberPro</h1>
          <p style={{ fontSize:"1rem",color:"#64748b",maxWidth:520,margin:"0 auto",lineHeight:1.7 }}>Progressez à votre rythme. Vos cours et sessions précédents restent accessibles !</p>
        </div>

        {/* Stepper */}
        <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:0,marginBottom:48 }}>
          {LEVELS.map((lv, i) => {
            const st = levelStatuses[lv.id];
            const done = st.completed, active = !done && st.unlocked, locked = !st.unlocked;
            return (
              <div key={lv.id} style={{ display:"flex",alignItems:"center" }}>
                <div style={{ width:44,height:44,borderRadius:"50%",background:locked?"#e5e7eb":done?"#10b981":lv.grad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.2rem",boxShadow:active?`0 0 0 4px ${lv.color}30`:"none",transition:"all 0.3s",position:"relative" }}>
                  {locked?"🔒":done?"✅":lv.emoji}
                  {active && <div style={{ position:"absolute",top:-4,right:-4,width:14,height:14,borderRadius:"50%",background:lv.color,border:"2px solid #fff" }} />}
                </div>
                {i < LEVELS.length - 1 && (
                  <div style={{ width:80,height:3,borderRadius:99,background:levelStatuses[LEVELS[i].id].completed?"linear-gradient(90deg,#10b981,#059669)":"rgba(0,0,0,0.1)",transition:"background 0.3s" }} />
                )}
              </div>
            );
          })}
        </div>

        {/* Erreur */}
        {error && (
          <div style={{ maxWidth:600,margin:"0 auto 32px",padding:"16px 24px",background:"#fef2f2",border:"1px solid #fca5a5",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"space-between",gap:16 }}>
            <span style={{ fontSize:"0.88rem",color:"#b91c1c",fontWeight:500 }}>⚠️ {error}</span>
            <button onClick={() => { setLoading(true); setRetryKey(k => k+1); }} style={{ padding:"6px 14px",borderRadius:8,border:"none",background:"#b91c1c",color:"#fff",cursor:"pointer",fontSize:"0.8rem",fontWeight:700,flexShrink:0 }}>Réessayer</button>
          </div>
        )}

        {/* Grille */}
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24,maxWidth:1100,margin:"0 auto",padding:"0 24px 64px" }}>
          {loading
            ? LEVELS.map((_, i) => <SkeletonCard key={i} index={i} />)
            : LEVELS.map((lv, i) => (
                <LevelCard key={lv.id} level={lv} status={levelStatuses[lv.id]} index={i} onClick={(route) => navigate(route)} />
              ))
          }
        </div>

        {/* Badge tous complétés */}
        {!loading && levelStatuses.expert.completed && (
          <div style={{ textAlign:"center",padding:"0 24px 64px" }}>
            <div style={{ display:"inline-flex",flexDirection:"column",alignItems:"center",gap:12,padding:"24px 40px",background:"linear-gradient(135deg,#d1fae5,#a7f3d0)",borderRadius:20,border:"2px solid #10b981" }}>
              <span style={{ fontSize:"2.5rem" }}>🏆</span>
              <span style={{ fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"1.1rem",color:"#065f46" }}>Félicitations ! Tous les niveaux sont complétés</span>
              <span style={{ fontSize:"0.85rem",color:"#047857" }}>Vous pouvez réviser chaque niveau à tout moment</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
