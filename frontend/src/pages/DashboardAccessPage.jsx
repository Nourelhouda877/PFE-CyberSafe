// DashboardAccessPage.jsx — version with DB progression loading

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import api from "../api/axios";

const PAGE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800;900&family=Baloo+2:wght@700;800;900&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  html,body,#root{height:100%;font-family:'Nunito',sans-serif;}
  body{-webkit-font-smoothing:antialiased;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes mascotBop{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-10px) rotate(3deg)}}
  @keyframes pulseSoft{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
  @keyframes lockShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(5deg)}}
`;

const LEVELS = [
  {
    id: "debutant",
    route: "/DashboardEnfantDebutant",
    label: "Débutant",
    emoji: "🐣", mascot: "🐣",
    color: "#ff6b9d",
    grad: "linear-gradient(135deg,#c2185b 0%,#ff6b9d 60%,#ffcce0 100%)",
    bg: "#fff0f7",
    desc: "Les bases de la cybersécurité en douceur",
    topics: ["🔑 Mots de passe", "🌐 Internet sûr", "🦠 Virus & menaces", "💝 Être gentil en ligne"],
    sessions: 6,
    xpMax: 570,
    sessionNames: [
      "Les Mots de Passe Magiques",
      "Internet : Sûr ou Dangereux ?",
      "Les Virus et les Méchants",
      "Être Gentil en Ligne",
      "Mon Téléphone et moi",
      "L'Intelligence Artificielle et toi",
    ],
  },
  {
    id: "intermediaire",
    route: "/DashboardEnfantIntermediaire",
    label: "Intermédiaire",
    emoji: "🦊", mascot: "🦊",
    color: "#7c3aed",
    grad: "linear-gradient(135deg,#3b0764 0%,#7c3aed 60%,#a78bfa 100%)",
    bg: "#f5f0ff",
    desc: "Techniques intermédiaires et mini-jeux avancés",
    topics: ["🛡️ Défense réseau", "🔐 Cryptographie", "🕵️ Détective cyber", "⚡ CTF Challenges"],
    sessions: 6,
    xpMax: 570,
    sessionNames: [
      "Réseaux Sociaux et Vie Privée",
      "Le Chiffrement et les Codes Secrets",
      "Détectif Anti-Arnaque",
      "Réseaux WiFi, VPN et Protection",
      "Droit Numérique et RGPD",
      "Sécurité des Objets Connectés IoT",
    ],
  },
  {
    id: "expert",
    route: "/DashboardEnfantExpert",
    label: "Expert",
    emoji: "🦁", mascot: "🦁",
    color: "#059669",
    grad: "linear-gradient(135deg,#064e3b 0%,#059669 60%,#34d399 100%)",
    bg: "#ecfdf5",
    desc: "Maîtrise totale : pentest, CTF, cryptographie",
    topics: ["🎯 Pentest éthique", "🔓 CTF avancé", "🔐 Chiffrement", "🏆 Quiz Expert"],
    sessions: 6,
    xpMax: 570,
    sessionNames: [
      "Introduction au Hacking Éthique",
      "Cryptographie et Sécurité des Données",
      "Sécurité des Applications Web",
      "CTF et Défis de Cybersécurité",
      "Ingénierie Sociale Avancée",
      "Forensics Numérique",
    ],
  },
];

const STORAGE_KEYS = {
  debutant:      "cyberkids_debutant_progress",
  intermediaire: "cyberkids_intermediaire_progress",
  expert:        "cyberkids_expert_progress",
};

function getLocalProgress(levelId) {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEYS[levelId]) || "{}");
    const level = LEVELS.find(l => l.id === levelId);
    const totalSessions = level?.sessions || 6;
    const sessArr = Array.isArray(d.sessions) ? d.sessions : [];
    const completedCount = sessArr.filter(idx => typeof idx === "number" && idx < totalSessions).length;
    // levelUpUnlocked depuis localStorage = uniquement pour affichage initial avant chargement BDD
    // La vérification réelle se fait dans useEffect via /api/progression
    const finalQuizDone  = Boolean(d.finalQuizDone);
    const finalQuizScore = d.finalQuizScore || 0;
    const finalQuizTotal = d.finalQuizTotal || 1;
    const levelUpUnlocked = finalQuizDone && finalQuizTotal > 0 && (finalQuizScore / finalQuizTotal) >= 0.7;
    return { sessions: completedCount, xp: d.xp || 0, levelUpUnlocked };
  } catch { return { sessions: 0, xp: 0, levelUpUnlocked: false }; }
}

function SessionList({ level, sessionsCompleted, isLocked }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {level.sessionNames.map((name, i) => {
        const done = i < sessionsCompleted;
        const current = i === sessionsCompleted;
        const locked = isLocked || i > sessionsCompleted;
        return (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "5px 0",
            borderBottom: i < level.sessionNames.length - 1 ? `1px solid ${level.color}18` : "none",
          }}>
            <div style={{
              width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.65rem", fontWeight: 900,
              background: done ? "linear-gradient(135deg,#10b981,#34d399)"
                : current ? level.grad
                : isLocked ? "#e5e7eb" : "#f3f4f6",
              color: done || current ? "#fff" : "#ccc",
              boxShadow: current ? `0 2px 8px ${level.color}44` : "none",
            }}>
              {done ? "✓" : locked && !current ? "🔒" : i + 1}
            </div>
            <span style={{
              fontSize: "0.73rem", fontWeight: done ? 700 : current ? 800 : 600,
              color: done ? "#10b981" : current ? level.color : isLocked ? "#ccc" : "#999",
              flex: 1, lineHeight: 1.3,
            }}>
              {name}
            </span>
            {current && !isLocked && (
              <span style={{
                fontSize: "0.6rem", fontWeight: 800, padding: "2px 7px",
                borderRadius: 99, background: `${level.color}18`, color: level.color,
              }}>En cours</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function LevelCard({ level, currentLevelId, progressByLevel, index, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const levelOrder = ["debutant", "intermediaire", "expert"];
  const currentIdx = levelOrder.indexOf(currentLevelId);
  const thisIdx    = levelOrder.indexOf(level.id);
  const isCurrentLevel = level.id === currentLevelId;
  const isPrevLevel    = thisIdx < currentIdx;
  const isLocked       = thisIdx > currentIdx;

  const prog = progressByLevel[level.id] || { sessions: 0, xp: 0 };
  const sessionsCompleted = prog.sessions;
  const xp                = prog.xp;
  // Expert (le dernier niveau) est "Complété" si son quiz final est passé
  const isExpertCompleted = isCurrentLevel && level.id === "expert" && Boolean(prog.levelUpUnlocked);
  const pct = level.sessions > 0
    ? Math.min(Math.round((sessionsCompleted / level.sessions) * 100), 100)
    : 0;

  let statusLabel = "🔒 Verrouillé", statusColor = "#ccc", statusBg = "#f5f5f5";
  if (isExpertCompleted)  { statusLabel = "✅ Complété"; statusColor = "#10b981";   statusBg = "#d1fae5"; }
  else if (isCurrentLevel){ statusLabel = "🎯 En cours";  statusColor = level.color; statusBg = level.bg; }
  else if (isPrevLevel)   { statusLabel = "✅ Complété"; statusColor = "#10b981";   statusBg = "#d1fae5"; }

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
          position: "absolute", top: 14, right: 16, width: 36, height: 36, borderRadius: "50%",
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
          animation: !isLocked && isCurrentLevel ? "mascotBop 3s ease-in-out infinite" : "none",
        }}>
          {isLocked ? "🔒" : level.mascot}
        </div>
        <div>
          <div style={{
            fontFamily: "'Baloo 2',cursive", fontSize: "1.35rem",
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

      {/* Sessions list toggle */}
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
            📋 {sessionsCompleted}/{level.sessions} sessions complétées
          </span>
          <span style={{ fontSize: "0.7rem", color: level.color, fontWeight: 700 }}>
            {expanded ? "▲ Masquer" : "▼ Voir les sessions"}
          </span>
        </div>
      )}

      {!isLocked && expanded && (
        <SessionList
          level={level}
          sessionsCompleted={sessionsCompleted}
          isLocked={isLocked}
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
          {sessionsCompleted}/{level.sessions} sessions · {xp}/{level.xpMax} XP
        </div>
        {!isLocked && (
          <div
            onClick={() => onClick(level.route)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 99,
              background: level.grad, color: "#fff",
              fontFamily: "'Fredoka One',cursive", fontSize: "0.88rem",
              boxShadow: `0 4px 14px ${level.color}44`,
              animation: isCurrentLevel ? "pulseSoft 2s ease-in-out infinite" : "none",
            }}>
            {isCurrentLevel ? "Continuer" : isPrevLevel ? "Réviser" : "Démarrer"} <span>➜</span>
          </div>
        )}
        {isLocked && (
          <div style={{
            padding: "8px 16px", borderRadius: 99, background: "#f0f0f0",
            color: "#ccc", fontFamily: "'Fredoka One',cursive", fontSize: "0.88rem",
          }}>
            Verrouillé 🔒
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardAccessPage() {
  const navigate       = useNavigate();
  const tokenUser      = getUserFromToken();
  // Initialize from localStorage; will be overridden by DB value in useEffect
  const [currentLevelId, setCurrentLevelId] = useState(
    () => (localStorage.getItem("userLevel") || "debutant").toLowerCase()
  );
  const levelOrder     = ["debutant", "intermediaire", "expert"];
  const currentIdx     = levelOrder.indexOf(currentLevelId);
  const currentLevelData = LEVELS.find(l => l.id === currentLevelId);

  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Same profile loading logic as the dashboards
  const [profile, setProfile] = useState({
    prenom: tokenUser?.prenom || tokenUser?.name || localStorage.getItem("userPrenom") || "",
    nom:    tokenUser?.nom    || tokenUser?.family_name || localStorage.getItem("userNom") || "",
    email:  tokenUser?.email  || "",
  });

  const [progressByLevel, setProgressByLevel] = useState(() => ({
    debutant:      getLocalProgress("debutant"),
    intermediaire: getLocalProgress("intermediaire"),
    expert:        getLocalProgress("expert"),
  }));

  useEffect(() => {
    const loadAll = async () => {
      try {
        // ── 1. Charger le profil utilisateur ────────────────────────────────
        const meRes = await api.get("/api/users/me");
        const me = meRes.data;
        const lsPrenom = localStorage.getItem("userPrenom") || "";
        const lsNom    = localStorage.getItem("userNom")    || "";
        setProfile(p => ({
          ...p,
          prenom: me.prenom || me.firstName || lsPrenom || p.prenom || "",
          nom:    me.nom    || me.lastName  || lsNom    || p.nom    || "",
          email:  me.email  || p.email || "",
          profession: me.profession || p.profession || "",
        }));

        // ── 2. Charger les progressions des 3 niveaux en parallèle ──────────
        const niveaux = ["DEBUTANT", "INTERMEDIAIRE", "EXPERT"];
        const progResults = await Promise.allSettled(
          niveaux.map(niv => api.get(`/api/progression/${niv}`))
        );

        // Extraire finalQuizDone + score ≥70% pour chaque niveau depuis la BDD
        const finalQuizPassed = {}; // { debutant: bool, intermediaire: bool, expert: bool }
        const newProgress = {};

        niveaux.forEach((niv, i) => {
          const levelId = levelOrder[i];
          const totalSessions = LEVELS[i].sessions;
          const localProg = getLocalProgress(levelId);

          let sessionsCompleted = localProg.sessions;
          let xp = localProg.xp;
          let passed = false;

          if (progResults[i].status === "fulfilled") {
            const d = progResults[i].value.data;
            if (d && Object.keys(d).length > 0) {
              const sessArr = Array.isArray(d.completedSessions) ? d.completedSessions : [];
              const sessionsFromDB = sessArr.filter(idx => typeof idx === "number" && idx < totalSessions).length;
              sessionsCompleted = Math.max(sessionsFromDB, localProg.sessions);
              xp = Math.max(d.xp || 0, localProg.xp);

              // ── RÈGLE STRICTE : quiz final validé seulement si score ≥ 70% ──
              const finalQuizDone  = Boolean(d.finalQuizDone);
              const finalQuizScore = d.finalQuizScore || 0;
              const finalQuizTotal = d.finalQuizTotal || 1;
              passed = finalQuizDone && finalQuizTotal > 0 && (finalQuizScore / finalQuizTotal) >= 0.7;
            }
          }

          // Fallback : vérifier localStorage uniquement si BDD ne confirme pas
          if (!passed) passed = localProg.levelUpUnlocked;

          finalQuizPassed[levelId] = passed;
          newProgress[levelId] = { sessions: sessionsCompleted, xp, levelUpUnlocked: passed };
        });

        setProgressByLevel(newProgress);

        // ── 3. Calculer le vrai niveau accessible selon les quiz finaux ──────
        // Règle : accès au niveau N+1 seulement si quiz final du niveau N ≥ 70%
        let effectiveLevel = "debutant";
        if (finalQuizPassed["debutant"])      effectiveLevel = "intermediaire";
        if (finalQuizPassed["intermediaire"]) effectiveLevel = "expert";

        // Recouper avec ce que la BDD dit (ne jamais monter au-delà de ce qu'elle autorise)
        const dbLevel = me.niveau ? me.niveau.toLowerCase() : "debutant";
        const dbIdx   = levelOrder.indexOf(dbLevel);
        const calcIdx = levelOrder.indexOf(effectiveLevel);

        // Prendre le minimum : on ne peut pas être à un niveau que la BDD n'a pas validé
        const safeIdx = Math.min(dbIdx, calcIdx);
        const safeLevel = levelOrder[safeIdx] || "debutant";

        localStorage.setItem("userLevel", safeLevel);
        setCurrentLevelId(safeLevel);

      } catch (err) {
        console.warn("[DashboardAccessPage] Erreur chargement:", err.message);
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
    : "Cyber Héros";

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#fdf4ff 0%,#ede9fe 30%,#dbeafe 65%,#d1fae5 100%)",
        fontFamily: "'Nunito',sans-serif", position: "relative",
      }}>

        {/* Blobs */}
        {[
          { t: -100, l: -100, s: 400, c: "rgba(255,107,157,0.08)" },
          { b: -80,  r: -80,  s: 350, c: "rgba(5,150,105,0.07)" },
        ].map((b, i) => (
          <div key={i} style={{
            position: "fixed", top: b.t, left: b.l, bottom: b.b, right: b.r,
            width: b.s, height: b.s, borderRadius: "50%",
            background: b.c, pointerEvents: "none",
          }} />
        ))}

        {/* Topbar */}
        <div style={{
          position: "sticky", top: 0, zIndex: 100,
          background: "rgba(255,255,255,0.88)", backdropFilter: "blur(16px)",
          borderBottom: "2px solid rgba(255,255,255,0.7)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
          padding: "0 32px", height: 64,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>

          {/* Logo — CyberSafe */}
          <div onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem",
              boxShadow: "0 4px 12px rgba(124,58,237,0.35)",
            }}>🛡️</div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.05rem", color: "#333" }}>CyberSafe</div>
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
                border: "2px solid rgba(124,58,237,0.3)",
                background: "transparent", color: "#7c3aed",
                fontFamily: "'Fredoka One',cursive", fontSize: "0.85rem", cursor: "pointer",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(124,58,237,0.08)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              ← Retour
            </button>
            <div style={{
              padding: "7px 16px", borderRadius: 99,
              background: `${currentLevelData?.color}18`,
              border: `2px solid ${currentLevelData?.color}44`,
              fontSize: "0.8rem", fontWeight: 800, color: currentLevelData?.color,
              fontFamily: "'Fredoka One',cursive",
            }}>
              {currentLevelData?.mascot} Niveau actuel: {currentLevelData?.label}
            </div>
          </div>

          {/* Profile — same as dashboards */}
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
                    {profile?.prenom ? profile.prenom[0].toUpperCase() : "👤"}
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "#333" }}>
                      {profile?.prenom || ""} {profile?.nom || ""}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#aaa" }}>{profile?.email}</div>
                    {profile?.profession && (
                      <div style={{ fontSize: "0.68rem", color: "#bbb", marginTop: 2 }}>{profile.profession}</div>
                    )}
                  </div>
                </div>
                {[
                  { icon: "👤", label: "Mon Profil",   action: () => navigate("/profile") },
                  { icon: "🏅", label: "Mes Niveaux",  action: () => setShowProfileMenu(false) },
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

        {/* Main */}
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 60px" }}>
          <div style={{ textAlign: "center", marginBottom: 48, animation: "fadeUp 0.5s ease both" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 12, animation: "mascotBop 3s ease-in-out infinite" }}>🛡️</div>
            <h1 style={{
              fontFamily: "'Baloo 2',cursive", fontSize: "2.4rem",
              background: "linear-gradient(135deg,#ff6b9d,#7c3aed,#059669)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text", marginBottom: 8, lineHeight: 1.15,
            }}>
              Mes Niveaux CyberSafe
            </h1>
            <p style={{ fontSize: "1rem", color: "#888", fontWeight: 600, maxWidth: 520, margin: "0 auto 4px" }}>
              Bienvenue, <strong style={{ color: "#7c3aed" }}>{profile?.prenom || "Cyber Héros"}</strong> 👋
            </p>
            <p style={{ fontSize: "0.88rem", color: "#aaa", fontWeight: 600, maxWidth: 520, margin: "0 auto" }}>
              Explore chaque niveau à ton rythme. Tes cours bonus et sessions précédentes restent accessibles!
            </p>

            {/* Steps */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: 28 }}>
              {LEVELS.map((level, i) => {
                const isDone    = i < currentIdx || (level.id === "expert" && Boolean(progressByLevel["expert"]?.levelUpUnlocked));
                const isCurrent = level.id === currentLevelId && !isDone;
                const isLocked  = i > currentIdx;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center" }}>
                    <div style={{
                      width: 46, height: 46, borderRadius: "50%",
                      background: isDone ? "linear-gradient(135deg,#10b981,#34d399)"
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

          <div style={{
            marginTop: 40, padding: "20px 24px", borderRadius: 20,
            background: "rgba(255,255,255,0.8)", border: "2px solid rgba(124,58,237,0.2)",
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
                • <strong>Niveau actuel</strong> : ton terrain de jeu principal — complète les 6 sessions pour débloquer le suivant!<br />
                • <strong>Niveau suivant</strong> : se débloque après avoir réussi le Quiz Final avec ≥70%<br />
                • <strong>Niveaux verrouillés</strong> : patience, tu y arriveras bientôt! 🚀
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}