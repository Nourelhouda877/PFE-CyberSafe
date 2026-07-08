// ProAccessNiveaux.jsx — Corrigé :
// ✅ Fix 1 : sessions/total dynamiques depuis l'API (plus de hardcode à 4)
// ✅ Fix 2 : statut "Complété" correct pour les niveaux précédents (Intermédiaire si currentLevel=Expert)
// ✅ Fix 3 : Expert déverrouillé correctement selon user.niveau BDD
// ✅ Fix 4 : noms des sessions chargés depuis la BDD

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import api from "../api/axios";

const PAGE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  html,body,#root{height:100%;font-family:'Plus Jakarta Sans',sans-serif;}
  body{-webkit-font-smoothing:antialiased;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes iconFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-10px) rotate(2deg)}}
  @keyframes pulseSoft{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
  @keyframes lockShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(5deg)}}
`;

// Données statiques par niveau (sans sessions ni sessionNames — chargés depuis l'API)
const LEVELS = [
  {
    id: "debutant",
    route: "/DashboardProDebutant",
    label: "Débutant",
    emoji: "🛡️", mascot: "🛡️",
    color: "#2563eb",
    grad: "linear-gradient(135deg,#1e3a8a 0%,#2563eb 60%,#93c5fd 100%)",
    bg: "#eff6ff",
    desc: "Fondamentaux de la cybersécurité professionnelle",
    topics: ["🔐 Politiques sécurité", "🌐 Sécurité réseau", "🦠 Analyse menaces", "📋 Conformité RGPD"],
    xpMax: 500,
  },
  {
    id: "intermediaire",
    route: "/DashboardProIntermediare",
    label: "Intermédiaire",
    emoji: "⚡", mascot: "⚡",
    color: "#7c3aed",
    grad: "linear-gradient(135deg,#4c1d95 0%,#7c3aed 60%,#c4b5fd 100%)",
    bg: "#f5f3ff",
    desc: "Techniques avancées de défense et d'analyse",
    topics: ["🕵️ Threat Hunting", "🔍 Forensics", "🛡️ SOC & SIEM", "⚡ Incident Response"],
    xpMax: 500,
  },
  {
    id: "expert",
    route: "/DashboardProExpert",
    label: "Expert",
    emoji: "🔥", mascot: "🔥",
    color: "#dc2626",
    grad: "linear-gradient(135deg,#7f1d1d 0%,#dc2626 60%,#fca5a5 100%)",
    bg: "#fef2f2",
    desc: "Maîtrise totale : Red Team, pentest, architecture sécurisée",
    topics: ["🎯 Red Team Ops", "🔓 Pentest avancé", "🏗️ Archi sécurisée", "🏆 CISSP & Certs"],
    xpMax: 500,
  },
];

const LEVEL_ORDER = ["debutant", "intermediaire", "expert"];
const NIV_MAP     = { debutant: "DEBUTANT", intermediaire: "INTERMEDIAIRE", expert: "EXPERT" };

// ── SessionList dynamique (noms depuis la BDD) ────────────────────────────────
function SessionList({ sessionNames, sessionsCompleted, total, isLocked, color }) {
  const names = sessionNames && sessionNames.length > 0
    ? sessionNames
    : Array.from({ length: total }, (_, i) => `Session ${i + 1}`);

  return (
    <div style={{ marginBottom: 14 }}>
      {names.map((name, i) => {
        const done    = i < sessionsCompleted;
        const current = i === sessionsCompleted;
        const locked  = isLocked || i > sessionsCompleted;
        return (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "5px 0",
            borderBottom: i < names.length - 1 ? `1px solid ${color}18` : "none",
          }}>
            <div style={{
              width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.65rem", fontWeight: 900,
              background: done    ? "linear-gradient(135deg,#10b981,#34d399)"
                        : current ? `linear-gradient(135deg,${color},${color}cc)`
                        : isLocked ? "#e5e7eb" : "#f3f4f6",
              color: done || current ? "#fff" : "#ccc",
              boxShadow: current ? `0 2px 8px ${color}44` : "none",
            }}>
              {done ? "✓" : locked && !current ? "🔒" : i + 1}
            </div>
            <span style={{
              fontSize: "0.73rem",
              fontWeight: done ? 700 : current ? 800 : 600,
              color: done ? "#10b981" : current ? color : isLocked ? "#ccc" : "#999",
              flex: 1, lineHeight: 1.3,
            }}>
              {name}
            </span>
            {current && !isLocked && (
              <span style={{
                fontSize: "0.6rem", fontWeight: 800, padding: "2px 7px",
                borderRadius: 99, background: `${color}18`, color,
              }}>En cours</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── LevelCard — logique de statut corrigée ────────────────────────────────────
function LevelCard({ level, currentLevelId, progressByLevel, index, onClick }) {
  const [hovered,  setHovered]  = useState(false);
  const [expanded, setExpanded] = useState(false);

  const currentIdx     = LEVEL_ORDER.indexOf(currentLevelId);
  const thisIdx        = LEVEL_ORDER.indexOf(level.id);

  const prog              = progressByLevel[level.id] || { sessions: 0, xp: 0, total: 0, unlocked: false, completed: false, sessionNames: [] };
  const sessionsCompleted = prog.sessions || 0;
  const xp                = prog.xp || 0;
  // ✅ Fix 1 : utiliser total dynamique depuis l'API
  const totalSessions     = prog.total > 0 ? prog.total : 4;
  const sessionNames      = prog.sessionNames || [];

  // ✅ Fix : statut basé sur unlocked BDD + position relative + quiz final LS
  const isUnlocked = Boolean(prog.unlocked);
  const isLocked   = !isUnlocked;

  // "Complété" si :
  // - l'API dit completed
  // - OU ce niveau est STRICTEMENT avant le niveau actuel
  // - OU le quiz final de ce niveau est passé en localStorage
  // ✅ completed vient uniquement de l'API
  const isCompleted    = Boolean(prog.completed);
  const isCurrentLevel = level.id === currentLevelId && !isCompleted;

  const pct = totalSessions > 0
    ? Math.min(Math.round((sessionsCompleted / totalSessions) * 100), 100)
    : 0;

  // Statut affiché
  let statusLabel = "🔒 Verrouillé", statusColor = "#ccc", statusBg = "#f5f5f5";
  if (isCompleted)     { statusLabel = "✅ Complété"; statusColor = "#10b981"; statusBg = "#d1fae5"; }
  else if (isCurrentLevel) { statusLabel = "🎯 En cours"; statusColor = level.color; statusBg = level.bg; }

  const actionLabel = isCompleted ? "Réviser" : isCurrentLevel ? "Continuer" : "Démarrer";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 28, padding: "28px 26px",
        background: isLocked ? "rgba(245,245,245,0.6)" : "rgba(255,255,255,0.95)",
        border: `3px solid ${isLocked ? "#e5e7eb" : hovered ? level.color : level.color + "55"}`,
        cursor: isLocked ? "not-allowed" : "pointer", opacity: isLocked ? 0.55 : 1,
        transition: "transform 0.25s, box-shadow 0.25s",
        transform: !isLocked && hovered ? "translateY(-8px) scale(1.01)" : "none",
        boxShadow: !isLocked && hovered ? `0 20px 50px ${level.color}30` : "0 6px 20px rgba(0,0,0,0.08)",
        animation: `fadeUp 0.5s ease ${0.1 * index}s both`,
        position: "relative", overflow: "hidden",
      }}>

      {isLocked && (
        <div style={{
          position: "absolute", top: 14, right: 16,
          width: 36, height: 36, borderRadius: "50%",
          background: "#f5f5f5", border: "2px solid #e5e7eb",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem",
          animation: hovered ? "lockShake 0.5s ease" : "none",
        }}>🔒</div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
        <div style={{
          width: 64, height: 64, borderRadius: 20, flexShrink: 0,
          background: isLocked ? "#e5e7eb" : level.grad,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem",
          boxShadow: !isLocked ? `0 6px 18px ${level.color}44` : "none",
          animation: !isLocked && isCurrentLevel ? "iconFloat 3s ease-in-out infinite" : "none",
        }}>
          {isLocked ? "🔒" : level.mascot}
        </div>
        <div>
          <div style={{
            fontFamily: "'Syne', sans-serif", fontSize: "1.35rem", fontWeight: 800,
            color: isLocked ? "#ccc" : level.color, lineHeight: 1.1, marginBottom: 4,
          }}>
            {level.label}
          </div>
          <div style={{
            display: "inline-flex", padding: "3px 10px", borderRadius: 99,
            background: statusBg, fontSize: "0.72rem", fontWeight: 800, color: statusColor,
          }}>
            {statusLabel}
          </div>
        </div>
      </div>

      <div style={{ fontSize: "0.85rem", color: isLocked ? "#ccc" : "#666", fontWeight: 600, marginBottom: 14, lineHeight: 1.5 }}>
        {level.desc}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {level.topics.map((t, i) => (
          <div key={i} style={{
            padding: "4px 10px", borderRadius: 99,
            background: isLocked ? "#f0f0f0" : `${level.color}14`,
            fontSize: "0.7rem", fontWeight: 700,
            color: isLocked ? "#ccc" : level.color,
            border: `1px solid ${isLocked ? "#e5e7eb" : level.color + "33"}`,
          }}>{t}</div>
        ))}
      </div>

      {/* Sessions toggle — ✅ Fix 1 : total et noms dynamiques */}
      {!isLocked && (
        <div
          onClick={e => { e.stopPropagation(); setExpanded(v => !v); }}
          style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "8px 12px", borderRadius: 12, marginBottom: 12,
            background: `${level.color}0d`, border: `1px solid ${level.color}22`,
            cursor: "pointer", userSelect: "none",
          }}>
          <span style={{ fontSize: "0.73rem", fontWeight: 800, color: level.color }}>
            📋 {sessionsCompleted}/{totalSessions} sessions complétées
          </span>
          <span style={{ fontSize: "0.7rem", color: level.color, fontWeight: 700 }}>
            {expanded ? "▲ Masquer" : "▼ Voir les sessions"}
          </span>
        </div>
      )}

      {!isLocked && expanded && (
        <SessionList
          sessionNames={sessionNames}
          sessionsCompleted={sessionsCompleted}
          total={totalSessions}
          isLocked={isLocked}
          color={level.color}
        />
      )}

      {!isLocked && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#888" }}>Progression</span>
            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: level.color }}>{pct}%</span>
          </div>
          <div style={{ height: 8, background: "rgba(0,0,0,0.07)", borderRadius: 99, overflow: "hidden", marginBottom: 14 }}>
            <div style={{
              width: `${pct}%`, height: "100%", background: level.grad,
              borderRadius: 99, transition: "width 1s ease",
              boxShadow: `0 0 8px ${level.color}66`,
            }} />
          </div>
        </>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: isLocked ? "#ccc" : "#aaa" }}>
          {sessionsCompleted}/{totalSessions} sessions · {xp}/{level.xpMax} XP
        </div>
        {!isLocked && (
          <div
            onClick={() => onClick(level.route)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 99,
              background: level.grad, color: "#fff",
              fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "0.88rem",
              boxShadow: `0 4px 14px ${level.color}44`,
              animation: isCurrentLevel ? "pulseSoft 2s ease-in-out infinite" : "none",
              cursor: "pointer",
            }}>
            {actionLabel} <span>➜</span>
          </div>
        )}
        {isLocked && (
          <div style={{
            padding: "8px 16px", borderRadius: 99, background: "#f0f0f0",
            color: "#ccc", fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "0.88rem",
          }}>
            Verrouillé 🔒
          </div>
        )}
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function ProAccessNiveaux() {
  const navigate  = useNavigate();
  const tokenUser = getUserFromToken();

  const [currentLevelId, setCurrentLevelId] = useState(
    () => (localStorage.getItem("userLevel") || "debutant").toLowerCase()
  );
  const currentIdx       = LEVEL_ORDER.indexOf(currentLevelId);
  const currentLevelData = LEVELS.find(l => l.id === currentLevelId);

  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [profile, setProfile] = useState({
    prenom: tokenUser?.prenom || tokenUser?.name || localStorage.getItem("userPrenom") || "",
    nom:    tokenUser?.nom    || tokenUser?.family_name || localStorage.getItem("userNom") || "",
    email:  tokenUser?.email  || "",
  });

  // ✅ Fix : progressByLevel inclut maintenant total (sessions réelles) et sessionNames
  const [progressByLevel, setProgressByLevel] = useState({
    debutant:      { sessions: 0, xp: 0, total: 0, completed: false, unlocked: true,  sessionNames: [] },
    intermediaire: { sessions: 0, xp: 0, total: 0, completed: false, unlocked: false, sessionNames: [] },
    expert:        { sessions: 0, xp: 0, total: 0, completed: false, unlocked: false, sessionNames: [] },
  });

  useEffect(() => {
    const loadAll = async () => {
      try {
        // 1. Profil utilisateur
        const meRes  = await api.get("/api/users/me");
        const me     = meRes.data;
        const userId = me.id || me.userId;

        setProfile(p => ({
          ...p,
          prenom: me.prenom || me.firstName || p.prenom || "",
          nom:    me.nom    || me.lastName  || p.nom    || "",
          email:  me.email  || p.email || "",
        }));

        // 2. Charger les noms de sessions depuis la BDD (pour chaque niveau)
        const sessionNamesByLevel = { debutant: [], intermediaire: [], expert: [] };
        try {
          const [debRes, interRes, expRes] = await Promise.allSettled([
            api.get("/api/sessions", { params: { niveau: "DEBUTANT",      profil: "PROFESSIONNEL" } }),
            api.get("/api/sessions", { params: { niveau: "INTERMEDIAIRE", profil: "PROFESSIONNEL" } }),
            api.get("/api/sessions", { params: { niveau: "EXPERT",        profil: "PROFESSIONNEL" } }),
          ]);
          if (debRes.status   === "fulfilled") sessionNamesByLevel.debutant      = (debRes.value.data   || []).sort((a,b)=>(a.ordre||0)-(b.ordre||0)).map(s => s.title || `Session ${s.id}`);
          if (interRes.status === "fulfilled") sessionNamesByLevel.intermediaire = (interRes.value.data || []).sort((a,b)=>(a.ordre||0)-(b.ordre||0)).map(s => s.title || `Session ${s.id}`);
          if (expRes.status   === "fulfilled") sessionNamesByLevel.expert        = (expRes.value.data   || []).sort((a,b)=>(a.ordre||0)-(b.ordre||0)).map(s => s.title || `Session ${s.id}`);
        } catch (e) {
          console.warn("[ProAccessNiveaux] Erreur chargement sessions:", e.message);
        }

        // 3. Progression via /api/sessions/pro/progression (source de vérité BDD)
        let proProgression = null;
        try {
          const proRes = await api.get("/api/sessions/pro/progression");
          proProgression = proRes.data;
        } catch (e) {
          console.warn("[ProAccessNiveaux] /api/sessions/pro/progression:", e.message);
        }

        // Niveau effectif = currentLevel retourné par l'API (source de vérité unique)
        // Le localStorage n'est utilisé qu'en dernier recours si l'API échoue
        let effectiveLevel = (me.niveau || "debutant").toLowerCase();
        if (proProgression?.currentLevel) {
          effectiveLevel = proProgression.currentLevel.toLowerCase();
        }

        localStorage.setItem("userLevel", effectiveLevel);
        setCurrentLevelId(effectiveLevel);

        // 4. Construire progressByLevel avec total dynamique depuis l'API
        const newProgress = {};

        LEVEL_ORDER.forEach((levelId, i) => {
          const NIV_KEY = NIV_MAP[levelId];
          let sessionsCompleted = 0, xp = 0, total = sessionNamesByLevel[levelId].length || 4;
          let completed = false, unlockedFromApi = (levelId === "debutant");

          if (proProgression && proProgression[NIV_KEY]) {
            const d = proProgression[NIV_KEY];
            total             = (d.total > 0 ? d.total : total);
            sessionsCompleted = Math.min(d.answered || 0, total);
            xp                = d.xp || 0;
            completed         = Boolean(d.completed);
          }

          // ✅ Fix : unlocked depuis l'API (source de vérité BDD)
          if (proProgression?.unlocked) {
            unlockedFromApi = Boolean(proProgression.unlocked[NIV_KEY]);
          }

          // ✅ unlocked vient UNIQUEMENT de l'API (source de vérité = BDD)
          // Débutant toujours unlocked, les autres uniquement si l'API le confirme
          if (levelId === "debutant") unlockedFromApi = true;

          // ✅ completed : uniquement ce que l'API retourne
          // On ne force pas completed depuis localStorage pour éviter les faux déblocages

          // Si complété → sessions = total (cohérence visuelle 100%)
          if (completed) sessionsCompleted = total;

          newProgress[levelId] = {
            sessions: sessionsCompleted,
            xp,
            total,
            completed,
            unlocked: unlockedFromApi,
            sessionNames: sessionNamesByLevel[levelId],
          };
        });

        setProgressByLevel(newProgress);

      } catch (err) {
        console.warn("[ProAccessNiveaux] Erreur globale:", err.message);
      }
    };

    loadAll();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userLevel");
    navigate("/");
  };

  const displayName = profile?.prenom
    ? `${profile.prenom}${profile.nom ? " " + profile.nom : ""}`
    : "Professionnel";

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#eff6ff 0%,#ede9fe 35%,#faf5ff 65%,#fef2f2 100%)",
        fontFamily: "'Plus Jakarta Sans', sans-serif", position: "relative",
      }}>

        {/* Blobs décoratifs */}
        {[
          { t: -100, l: -100, s: 400, c: "rgba(37,99,235,0.07)" },
          { b: -80,  r: -80,  s: 350, c: "rgba(220,38,38,0.06)" },
        ].map((b, i) => (
          <div key={i} style={{
            position: "fixed", top: b.t, left: b.l, bottom: b.b, right: b.r,
            width: b.s, height: b.s, borderRadius: "50%",
            background: b.c, pointerEvents: "none",
          }} />
        ))}

        {/* ── Topbar ── */}
        <div style={{
          position: "sticky", top: 0, zIndex: 100,
          background: "rgba(255,255,255,0.88)", backdropFilter: "blur(16px)",
          borderBottom: "2px solid rgba(255,255,255,0.7)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
          padding: "0 32px", height: 64,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>

          <div onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: "linear-gradient(135deg,#2563eb,#7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem",
              boxShadow: "0 4px 12px rgba(37,99,235,0.35)",
            }}>🔐</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "1.05rem", fontWeight: 800, color: "#333" }}>CyberPro</div>
              <div style={{ fontSize: "0.58rem", color: "#aaa", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Academy · Mes Niveaux
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "7px 16px", borderRadius: 99,
                border: "2px solid rgba(37,99,235,0.3)",
                background: "transparent", color: "#2563eb",
                fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(37,99,235,0.08)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              ← Retour
            </button>
            <div style={{
              padding: "7px 16px", borderRadius: 99,
              background: `${currentLevelData?.color}18`,
              border: `2px solid ${currentLevelData?.color}44`,
              fontSize: "0.8rem", fontWeight: 800, color: currentLevelData?.color,
              fontFamily: "'Syne', sans-serif",
            }}>
              {currentLevelData?.mascot} Niveau actuel : {currentLevelData?.label}
            </div>
          </div>

          {/* Profil */}
          <div style={{ position: "relative" }}>
            <div
              onClick={() => setShowProfileMenu(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "7px 14px",
                borderRadius: 99, border: "2px solid rgba(0,0,0,0.08)",
                background: "rgba(255,255,255,0.9)", cursor: "pointer",
              }}>
              <div style={{
                width: 34, height: 34, borderRadius: "50%",
                background: `linear-gradient(135deg,${currentLevelData?.color},${currentLevelData?.color}cc)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1rem", fontWeight: 900, color: "#fff",
              }}>
                {profile?.prenom ? profile.prenom[0].toUpperCase() : "P"}
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#333" }}>
                  {profile?.prenom || "Professionnel"}
                </div>
                <div style={{ fontSize: "0.62rem", color: "#aaa", fontWeight: 600 }}>
                  {currentLevelData?.label}
                </div>
              </div>
              <span style={{ fontSize: "0.7rem", color: "#aaa" }}>{showProfileMenu ? "▲" : "▼"}</span>
            </div>

            {showProfileMenu && (
              <div style={{
                position: "absolute", top: "calc(100% + 10px)", right: 0,
                background: "#fff", borderRadius: 18,
                boxShadow: "0 16px 40px rgba(0,0,0,0.14)",
                border: "2px solid rgba(0,0,0,0.06)",
                minWidth: 200, padding: "10px 8px",
                animation: "fadeUp 0.2s ease both", zIndex: 200,
              }}>
                <div style={{ padding: "10px 12px 12px", borderBottom: "1px solid #f0f0f0", marginBottom: 6 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%",
                    background: `linear-gradient(135deg,${currentLevelData?.color},${currentLevelData?.color}cc)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "1.4rem", fontWeight: 900, color: "#fff", margin: "0 auto 8px",
                  }}>
                    {profile?.prenom ? profile.prenom[0].toUpperCase() : "P"}
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "#333" }}>
                      {profile?.prenom || ""} {profile?.nom || ""}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#aaa" }}>{profile?.email}</div>
                  </div>
                </div>
                {[
                  { icon: "👤", label: "Mon Profil",  action: () => navigate("/profile") },
                  { icon: "🏅", label: "Mes Niveaux", action: () => setShowProfileMenu(false) },
                ].map((item, i) => (
                  <div
                    key={i}
                    onClick={() => { item.action(); setShowProfileMenu(false); }}
                    style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "9px 12px",
                      borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#444",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f5f5f8"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span>{item.icon}</span>{item.label}
                  </div>
                ))}
                <div style={{ height: 1, background: "#f0f0f0", margin: "6px 0" }} />
                <div
                  onClick={handleLogout}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "9px 12px",
                    borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#ef4444",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#fff5f5"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <span>🔓</span> Déconnecter
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Main ── */}
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 60px" }}>

          {/* Hero */}
          <div style={{ textAlign: "center", marginBottom: 48, animation: "fadeUp 0.5s ease both" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 12, animation: "iconFloat 3s ease-in-out infinite" }}>🔐</div>
            <h1 style={{
              fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "2.4rem",
              background: "linear-gradient(135deg,#2563eb,#7c3aed,#dc2626)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text", marginBottom: 8, lineHeight: 1.15,
            }}>
              Mes Niveaux CyberPro
            </h1>
            <p style={{ fontSize: "1rem", color: "#888", fontWeight: 600, maxWidth: 520, margin: "0 auto 4px" }}>
              Bienvenue, <strong style={{ color: "#7c3aed" }}>{displayName}</strong> 👋
            </p>
            <p style={{ fontSize: "0.88rem", color: "#aaa", fontWeight: 600, maxWidth: 520, margin: "0 auto" }}>
              Progressez à votre rythme. Vos cours et sessions précédents restent accessibles !
            </p>

            {/* Stepper — ✅ Fix : basé sur completed + unlocked */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: 28 }}>
              {LEVELS.map((level, i) => {
                const prog      = progressByLevel[level.id] || {};
                const isUnlocked = Boolean(prog.unlocked);
                const isDone    = Boolean(prog.completed);
                const isCurrent = level.id === currentLevelId && !isDone;
                const isLocked  = !isUnlocked;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center" }}>
                    <div style={{
                      width: 46, height: 46, borderRadius: "50%",
                      background: isDone    ? "linear-gradient(135deg,#10b981,#34d399)"
                                : isCurrent ? level.grad : "#e5e7eb",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem",
                      border: isCurrent ? `3px solid ${level.color}` : "3px solid transparent",
                      boxShadow: isCurrent ? `0 0 14px ${level.color}55` : "none",
                      animation: isCurrent ? "pulseSoft 2s ease-in-out infinite" : "none",
                    }}>
                      {isDone ? "✓" : isLocked ? "🔒" : level.mascot}
                    </div>
                    {i < LEVELS.length - 1 && (
                      <div style={{
                        width: 60, height: 4, borderRadius: 99, margin: "0 4px",
                        background: isDone ? "linear-gradient(90deg,#10b981,#34d399)" : "#e5e7eb",
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grille cartes */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {LEVELS.map((level, i) => (
              <LevelCard
                key={level.id} level={level}
                currentLevelId={currentLevelId}
                progressByLevel={progressByLevel}
                index={i}
                onClick={route => navigate(route)}
              />
            ))}
          </div>

          {/* Info box */}
          <div style={{
            marginTop: 40, padding: "20px 24px", borderRadius: 20,
            background: "rgba(255,255,255,0.8)", border: "2px solid rgba(37,99,235,0.2)",
            display: "flex", alignItems: "flex-start", gap: 16,
            animation: "fadeUp 0.5s ease 0.4s both",
          }}>
            <div style={{ fontSize: "2rem", flexShrink: 0 }}>💡</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "1rem", color: "#2563eb", marginBottom: 6 }}>
                Comment fonctionne la progression ?
              </div>
              <div style={{ fontSize: "0.82rem", color: "#666", lineHeight: 1.7 }}>
                • <strong>Niveaux précédents</strong> : toujours accessibles avec tous vos cours et sessions<br />
                • <strong>Niveau actuel</strong> : complétez les sessions pour débloquer le niveau suivant<br />
                • <strong>Niveau suivant</strong> : se débloque après avoir réussi le Quiz Final avec ≥ 70%<br />
                • <strong>Niveaux verrouillés</strong> : continuez votre progression pour y accéder 🚀
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

