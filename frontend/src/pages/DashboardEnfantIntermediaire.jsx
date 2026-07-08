// ═══════════════════════════════════════════════════════════════
// DashboardEnfantIntermediaire.jsx
// Niveau Intermédiaire 🚀 · CyberKids Academy
// VERSION BDD — toutes les données viennent du backend Spring Boot
// Design identique à l'original
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import api from "../api/axios";
import { toEmbedUrl } from "../utils/toEmbedUrl";
import ChatbotButton from "../components/CyberBot/chatbotButton";
import useRecommendationOnce from "../hooks/useRecommendationOnce";
import AIRecommendationsModal from '../components/AIRecommendationsModal';
import { useQuizGuard } from '../hooks/useQuizGuard';
import QuizBlockedOverlay from '../components/QuizBlockedOverlay';
import useNotifications from '../hooks/useNotifications';

// ── CSS Global ─────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800;900&family=Baloo+2:wght@700;800;900&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  html,body,#root{height:100%;font-family:'Nunito',sans-serif;}
  body{-webkit-font-smoothing:antialiased;overflow:hidden;}
  ::-webkit-scrollbar{width:5px;}
  ::-webkit-scrollbar-thumb{border-radius:99px;background:rgba(255,255,255,0.25);}
  ::-webkit-scrollbar-track{background:transparent;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes mascotBop{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(3deg)}}
  @keyframes popIn{0%{transform:translate(-50%,-50%) scale(0.5) rotate(-10deg);opacity:0}70%{transform:translate(-50%,-50%) scale(1.1) rotate(2deg)}100%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1}}
  @keyframes confettiFall{0%{opacity:1;transform:translateY(-20px) rotate(0)}100%{opacity:0;transform:translateY(110vh) rotate(720deg)}}
  @keyframes pulseSoft{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
  @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
  @keyframes slideIn{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes glowPulse{0%,100%{box-shadow:0 0 8px currentColor}50%{box-shadow:0 0 22px currentColor,0 0 40px currentColor}}
`;

// ── Styles pour le visionneur de cours (HTML riche de la BDD) ──
const CV_STYLES = (color) => `
  .cv-art { font-family:'Nunito',sans-serif; display:flex; flex-direction:column; gap:0; }

  /* ── Titres ── */
  .cv-art h1 {
    font-family:'Baloo 2',cursive; font-size:1.25rem; font-weight:900; color:#1e293b;
    margin:0 0 20px; line-height:1.3; padding-bottom:12px;
    border-bottom:3px solid ${color}33;
  }
  .cv-art h2 {
    font-family:'Baloo 2',cursive; font-size:1.05rem; font-weight:800; color:#1e293b;
    margin:24px 0 10px; padding:0 0 0 14px;
    border-left:4px solid ${color}; line-height:1.4;
    display:flex; align-items:center; gap:8px;
  }
  .cv-art h2::before { content:'🌐'; font-size:1rem; }
  .cv-art h3 {
    font-size:0.95rem; font-weight:800; color:#334155;
    margin:16px 0 8px; display:flex; align-items:center; gap:8px;
    padding:0 0 0 12px; border-left:3px solid ${color}55;
  }
  .cv-art h3::before { content:'👤'; font-size:0.9rem; }

  /* ── Paragraphes ── */
  .cv-art p {
    font-size:0.95rem; color:#374151; line-height:1.9; margin:0 0 14px; font-weight:500;
  }

  /* ── Listes ── */
  .cv-art ul { padding-left:0; margin:0 0 16px; list-style:none; display:flex; flex-direction:column; gap:6px; }
  .cv-art ol { padding-left:0; margin:0 0 16px; list-style:none; counter-reset:ol-counter; display:flex; flex-direction:column; gap:6px; }
  .cv-art ul li {
    font-size:0.9rem; color:#374151; line-height:1.7;
    padding:8px 14px 8px 16px;
    border-left:3px solid ${color}66;
    background:${color}06; border-radius:0 10px 10px 0;
    font-weight:500; transition:background 0.15s;
  }
  .cv-art ol li {
    counter-increment:ol-counter;
    font-size:0.9rem; color:#374151; line-height:1.7;
    padding:8px 14px 8px 44px; position:relative;
    background:${color}06; border-radius:10px;
    font-weight:500; border:1px solid ${color}18;
  }
  .cv-art ol li::before {
    content:counter(ol-counter);
    position:absolute; left:12px; top:50%; transform:translateY(-50%);
    width:22px; height:22px; border-radius:50%;
    background:${color}; color:#fff;
    font-size:0.72rem; font-weight:800;
    display:flex; align-items:center; justify-content:center;
    line-height:1;
  }

  /* ── Texte inline ── */
  .cv-art strong { color:#1e293b; font-weight:800; }
  .cv-art em { color:${color}; font-style:normal; font-weight:700; }
  .cv-art code { background:${color}15; color:${color}; padding:2px 8px; border-radius:6px; font-size:0.82rem; font-family:monospace; font-weight:700; }

  /* ── Séparateur ── */
  .cv-art hr { border:none; border-top:2px dashed ${color}30; margin:20px 0; }

  /* ── Blockquote = règle magique / conseil ── */
  .cv-art blockquote {
    margin:16px 0; padding:14px 18px;
    background:linear-gradient(135deg,${color}12,${color}06);
    border-left:4px solid ${color};
    border-radius:0 14px 14px 0;
    font-size:0.9rem; color:#374151; line-height:1.75; font-weight:600;
  }

  /* ── Boîtes sémantiques ── */
  .cv-art .co-tip, .cv-art .co-tip-e {
    background:rgba(16,185,129,0.07);
    border:1.5px solid rgba(16,185,129,0.35);
    border-radius:14px; padding:14px 18px; margin:14px 0;
    position:relative; padding-left:52px;
  }
  .cv-art .co-tip::before, .cv-art .co-tip-e::before {
    content:'💡'; position:absolute; left:14px; top:14px; font-size:1.2rem;
  }
  .cv-art .co-tip p, .cv-art .co-tip-e p { margin:0; color:#065f46; font-weight:700; font-size:0.88rem; line-height:1.7; }

  .cv-art .co-danger, .cv-art .co-danger-e {
    background:rgba(239,68,68,0.06);
    border:1.5px solid rgba(239,68,68,0.32);
    border-radius:14px; padding:14px 18px; margin:14px 0;
    position:relative; padding-left:52px;
  }
  .cv-art .co-danger::before, .cv-art .co-danger-e::before {
    content:'🚨'; position:absolute; left:14px; top:14px; font-size:1.2rem;
  }
  .cv-art .co-danger p, .cv-art .co-danger-e p { margin:0; color:#991b1b; font-weight:700; font-size:0.88rem; line-height:1.7; }

  .cv-art .co-warn {
    background:rgba(245,158,11,0.07);
    border:1.5px solid rgba(245,158,11,0.38);
    border-radius:14px; padding:14px 18px; margin:14px 0;
    position:relative; padding-left:52px;
  }
  .cv-art .co-warn::before {
    content:'📌'; position:absolute; left:14px; top:14px; font-size:1.2rem;
  }
  .cv-art .co-warn p { margin:0; color:#92400e; font-weight:700; font-size:0.88rem; line-height:1.7; }

  /* ── Image ── */
  .cv-art img { max-width:100%; border-radius:12px; margin:10px 0; box-shadow:0 4px 14px rgba(0,0,0,0.08); }

  /* ── Lien ── */
  .cv-art a { color:${color}; font-weight:700; text-decoration:underline; }

  /* ── Tableau ── */
  .cv-art table { width:100%; border-collapse:collapse; margin:16px 0; font-size:0.88rem; border-radius:12px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.06); }
  .cv-art th { background:${color}; color:#fff; padding:10px 14px; text-align:left; font-weight:800; font-family:'Baloo 2',cursive; }
  .cv-art td { padding:9px 14px; border-bottom:1px solid ${color}18; color:#374151; font-weight:500; }
  .cv-art tr:nth-child(even) td { background:${color}07; }
  .cv-art tr:last-child td { border-bottom:none; }
`;

const gBtn = (color, extra = {}) => ({
  padding: "10px 22px", borderRadius: 99, border: "none",
  background: `linear-gradient(135deg,${color},${color}cc)`,
  color: "#fff", fontFamily: "'Fredoka One',cursive", fontSize: "1rem",
  cursor: "pointer", boxShadow: `0 4px 14px ${color}55`,
  transition: "transform 0.15s, filter 0.15s", ...extra,
});

// ── Thèmes visuels par ordre de session (couleur/emoji) ────────
const SESSION_THEMES = [
  { color: "#ff6b9d", bgColor: "#fff0f7", emoji: "🔑" },
  { color: "#f59e0b", bgColor: "#fffbeb", emoji: "🌐" },
  { color: "#ef4444", bgColor: "#fff5f5", emoji: "🦠" },
  { color: "#ec4899", bgColor: "#fdf2f8", emoji: "💝" },
  { color: "#8b5cf6", bgColor: "#f5f3ff", emoji: "🛡️" },
  { color: "#10b981", bgColor: "#f0fff8", emoji: "🌿" },
];

// Jeux locaux — identifiés par gameUrl en BDD
const GAME_TYPES = {
  "game-pwd":       GamePwd,
  "game-vf":        GameVF,
  "game-detective": GameDetective,
  "game-strength":  GameStrength,
  "game-threat":    GameThreat,
  "game-network":   GameNetwork,
  "game-crypto":    GameCrypto,
  "game-deepfake":  GameDeepfake,
  "game-phone":     GamePhone,
  "game-rgpd":      GameRGPD,
  "game-iot":       GameIoT,
  "game-social":    GameSocial,
  "game-pentest":   GamePentest,
  "game-ctf":       GameCTF,
  "game-hacking":   GameHacking,
  "game-webapp":    GameWebApp,
  "game-ctf-final": GameCTFFinal,
  "game-forensics": GameForensics,
};

const CONFETTI_PIECES = Array.from({ length: 55 }, (_, i) => ({
  x: Math.random() * 100,
  color: ["#ff6b9d", "#7c3aed", "#34d399", "#f59e0b", "#60a5fa", "#f87171", "#fbbf24"][i % 7],
  size: 6 + Math.random() * 10,
  delay: Math.random() * 2,
  dur: 2 + Math.random() * 2,
  borderRadius: Math.random() > 0.5 ? "50%" : "3px",
}));

function Confetti() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, overflow: "hidden" }}>
      {CONFETTI_PIECES.map((p, i) => (
        <div key={i} style={{
          position: "absolute", left: `${p.x}%`, top: "-20px",
          width: p.size, height: p.size,
          borderRadius: p.borderRadius, background: p.color,
          animation: `confettiFall ${p.dur}s ease-in ${p.delay}s both`,
        }} />
      ))}
    </div>
  );
}

function BadgePopup({ session }) {
  return (
    <div style={{
      position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
      zIndex: 600, background: "#fff", borderRadius: 24, padding: "28px 40px", textAlign: "center",
      boxShadow: "0 20px 60px rgba(0,0,0,0.2)", border: `4px solid ${session.color}`,
      animation: "popIn 0.5s cubic-bezier(.4,0,.2,1)"
    }}>
      <div style={{ fontSize: "3rem", marginBottom: 8, animation: "bounce 0.8s ease infinite" }}>{session.emoji}🏅</div>
      <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.4rem", color: session.color, marginBottom: 4 }}>Session Complète!</div>
      <div style={{ fontSize: "1rem", fontWeight: 700, color: "#444" }}>{session.title}</div>
    </div>
  );
}

function ProfileModal({ profile, onSave, onClose, color }) {
  const [form, setForm] = useState({ ...profile });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(6px)", zIndex: 800, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 24, padding: "28px 30px", width: "100%", maxWidth: 400, boxShadow: "0 24px 60px rgba(0,0,0,0.25)", animation: "popIn 0.35s cubic-bezier(.4,0,.2,1)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.3rem", color }}>👤 Mon Profil</div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", border: `2px solid ${color}33`, background: "transparent", cursor: "pointer", fontSize: "1rem", color: "#888" }}>✕</button>
        </div>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: `linear-gradient(135deg,${color},${color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.2rem", margin: "0 auto 8px", boxShadow: `0 6px 18px ${color}44` }}>
            {form.prenom ? form.prenom[0].toUpperCase() : "👤"}
          </div>
          <div style={{ fontSize: "0.72rem", color: "#aaa", fontWeight: 600 }}>Avatar auto-généré</div>
        </div>
        {[
          { k: "prenom", label: "Prénom", placeholder: "Ton prénom", type: "text" },
          { k: "nom", label: "Nom", placeholder: "Ton nom", type: "text" },
          { k: "email", label: "Email", placeholder: "email@exemple.com", type: "email" },
          { k: "age", label: "Âge", placeholder: "Ton âge", type: "number" },
        ].map(f => (
          <div key={f.k} style={{ marginBottom: 12 }}>
            <label style={{ fontSize: "0.75rem", fontWeight: 800, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 4 }}>{f.label}</label>
            <input type={f.type} value={form[f.k] || ""} onChange={e => set(f.k, e.target.value)} placeholder={f.placeholder}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `2px solid ${color}33`, fontSize: "0.9rem", outline: "none", fontFamily: "'Nunito',sans-serif", color: "#333", background: "#fafbff", transition: "border-color 0.2s" }}
              onFocus={e => e.target.style.borderColor = color}
              onBlur={e => e.target.style.borderColor = `${color}33`}
            />
          </div>
        ))}
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button onClick={() => { onSave(form); onClose(); }} style={{ ...gBtn(color), flex: 1, fontSize: "0.95rem" }}>💾 Sauvegarder</button>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 99, border: `2px solid ${color}44`, background: "transparent", color, fontFamily: "'Fredoka One',cursive", fontSize: "0.95rem", cursor: "pointer" }}>Annuler</button>
        </div>
      </div>
    </div>
  );
}

// ── Quiz mini (après cours) — données BDD ──────────────────────
function CourseQuiz({ quizData, onDone, color }) {
  const questions = quizData?.questions || [];
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [phase, setPhase] = useState("quiz");
  const [answers, setAnswers] = useState([]);

  if (!questions.length) return (
    <div style={{ textAlign: "center", padding: 16 }}>
      <button onClick={() => onDone({ answers: [], score: 0, total: 0 })} style={gBtn(color)}>Continuer ➜</button>
    </div>
  );

  const q = questions[qi];
  const opts = q?.options || [];
  const correctIdx = opts.findIndex(o => o.isCorrect === true);
  const isCorrect = sel === correctIdx;
  const total = questions.length;

  const pick = (i) => {
    if (sel !== null) return;
    setSel(i);
    setPhase("feedback");
  };

  const next = () => {
    const newAnswers = [...answers, {
      questionId: q.id,
      selectedOptionId: opts[sel]?.id ?? null,
      isCorrect: sel === correctIdx,
      competenceTag: q.competenceTag || null,
    }];
    setAnswers(newAnswers);
    if (qi + 1 < total) {
      setQi(qi + 1);
      setSel(null);
      setPhase("quiz");
    } else {
      const correctCount = newAnswers.filter(a => a.isCorrect).length;
      onDone({ quizId: quizData.id, answers: newAnswers, score: correctCount, total });
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#aaa" }}>🤔 Question {qi + 1}/{total}</div>
        <div style={{ display: "flex", gap: 4 }}>
          {questions.map((_, i) => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: i < qi ? "#10b981" : i === qi ? color : "#e0e8ff", transition: "background 0.3s" }} />
          ))}
        </div>
      </div>
      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#444", marginBottom: 12, lineHeight: 1.5 }}>{q.questionText}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {opts.map((opt, i) => {
          let bg = "#f8faff", border = `2px solid #e0e8ff`, col = "#555";
          if (phase === "feedback") {
            if (i === correctIdx) { bg = "#f0fff8"; border = "2px solid #10b981"; col = "#10b981"; }
            else if (i === sel)   { bg = "#fff1f1"; border = "2px solid #f87171"; col = "#f87171"; }
          }
          return (
            <button key={opt.id} onClick={() => pick(i)} disabled={phase === "feedback"}
              style={{ padding: "11px 14px", borderRadius: 12, border, background: bg, color: col, textAlign: "left", fontSize: "0.9rem", fontWeight: 600, cursor: phase === "feedback" ? "default" : "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 26, height: 26, borderRadius: "50%", background: phase === "feedback" && i === correctIdx ? "#10b981" : phase === "feedback" && i === sel ? "#f87171" : color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 700, flexShrink: 0 }}>
                {["A", "B", "C", "D"][i]}
              </span>
              {opt.optionText}
            </button>
          );
        })}
      </div>
      {phase === "feedback" && (
        <div style={{ marginTop: 12 }}>
          <div style={{ padding: "10px 14px", borderRadius: 11, background: isCorrect ? "#f0fff8" : "#fff1f1", border: `2px solid ${isCorrect ? "#10b981" : "#f87171"}`, fontSize: "0.85rem", fontWeight: 600, color: isCorrect ? "#065f46" : "#991b1b", marginBottom: 10, textAlign: "center" }}>
            {isCorrect ? "⭐ Super ! Tu as bien compris !" : `💡 Bonne réponse : ${opts[correctIdx]?.optionText}`}
          </div>
          <button onClick={next} style={{ ...gBtn(color), width: "100%" }}>
            {qi + 1 < total ? "Question suivante ➜" : "Terminer ✓"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Quiz général (session + final) — données BDD ───────────────
function GeneralQuiz({ questions, onDone, onBack, color, timePerQ = 30, title, alwaysAllowContinue = false, isFinalQuiz = false }) {
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("quiz");
  const [t, setT] = useState(timePerQ);
  const ref = useRef();

  // ── Anti-triche (quiz final uniquement) ──────────────────────
  const [blocked, setBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState(null);
  useQuizGuard(
    isFinalQuiz && phase === 'quiz' && !blocked,
    (reason) => {
      setBlockReason(reason);
      setBlocked(true);
      clearInterval(ref.current);
    }
  );
  if (blocked) return <QuizBlockedOverlay reason={blockReason} />;
  // ─────────────────────────────────────────────────────────────

  const total = questions.length;
  const score = Object.values(answers).filter(a => a.isCorrect).length;
  const passed = score / total >= 0.7;

  const next = useCallback(() => {
    clearInterval(ref.current);
    if (qi < total - 1) { setQi(q => q + 1); setSel(null); setT(timePerQ); }
    else setPhase("result");
  }, [qi, total, timePerQ]);

  useEffect(() => {
    if (phase !== "quiz") return;
    ref.current = setInterval(() => setT(t => {
      if (t <= 1) { clearInterval(ref.current); next(); return timePerQ; }
      return t - 1;
    }), 1000);
    return () => clearInterval(ref.current);
  }, [phase, qi, next, timePerQ]);

  const pick = (i) => {
    if (sel !== null) return;
    const q = questions[qi];
    const opts = q.options || [];
    const correctIdx = opts.findIndex(o => o.isCorrect === true);
    const isCorrect = i === correctIdx;
    setSel(i);
    setAnswers(p => ({ ...p, [qi]: { optionId: opts[i]?.id, questionId: q.id, isCorrect } }));
    setTimeout(next, 700);
  };

  // ── Déclencher onDone dès l'affichage du résultat pour le quiz final ──
  // Cela permet de générer les recommandations IA même si le score < 70%.
  // onDone gère lui-même la logique passed/failed (level-up uniquement si ≥70%).
  const onDoneCalledRef = useRef(false);
  useEffect(() => {
    if (phase === "result" && isFinalQuiz && !onDoneCalledRef.current) {
      onDoneCalledRef.current = true;
      onDone(score, total, answers);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === "result") return (
    <div style={{ textAlign: "center", padding: "20px 10px" }}>
      <div style={{ fontSize: "3rem", marginBottom: 10, animation: "bounce 1s ease infinite" }}>{passed ? "🏆" : "📚"}</div>
      <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.8rem", color: passed ? color : "#f59e0b", marginBottom: 6 }}>{score}/{total} ⭐</div>
      <div style={{ fontSize: "0.9rem", color: "#666", fontWeight: 600, marginBottom: 16 }}>{passed ? "Bravo! Tu passes! 🎉" : "Révise et réessaie! 💪"}</div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {passed
          ? <button onClick={() => onDone(score, total, answers)} style={gBtn(color)}>🌟 Valider!</button>
          : alwaysAllowContinue
            ? <button onClick={() => onDone(score, total, answers)} style={gBtn(color)}>➜ Continuer quand même</button>
            : <button onClick={() => { onDoneCalledRef.current = false; setQi(0); setSel(null); setAnswers({}); setT(timePerQ); setPhase("quiz"); }} style={gBtn("#f59e0b")}>🔄 Réessayer!</button>}
        <button onClick={onBack} style={{ ...gBtn(color), background: "transparent", border: `2px solid ${color}`, color, boxShadow: "none" }}>Retour</button>
      </div>
    </div>
  );

  const q = questions[qi];
  const opts = q.options || [];
  const correctIdx = opts.findIndex(o => o.isCorrect === true);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "0.9rem", color }}>{title || "Quiz"} · Q{qi + 1}/{total}</div>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: t <= 10 ? "#f87171" : t <= 20 ? "#f59e0b" : color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fredoka One',cursive", fontSize: "1rem", boxShadow: `0 3px 12px ${color}66` }}>{t}</div>
      </div>
      <div style={{ height: 6, background: "rgba(0,0,0,0.07)", borderRadius: 99, marginBottom: 14, overflow: "hidden" }}>
        <div style={{ width: `${((qi + 1) / total) * 100}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.4s" }} />
      </div>
      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#333", marginBottom: 12, lineHeight: 1.55 }}>🎯 {q.questionText}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {opts.map((opt, i) => {
          let bg = "#f8faff", border = `2px solid #e0e8ff`, col = "#555";
          if (sel !== null) {
            if (i === correctIdx) { bg = "#f0fff8"; border = "2px solid #10b981"; col = "#10b981"; }
            else if (i === sel) { bg = "#fff1f1"; border = "2px solid #f87171"; col = "#f87171"; }
          }
          return (
            <button key={opt.id} onClick={() => pick(i)} disabled={sel !== null}
              style={{ padding: "10px 14px", borderRadius: 11, border, background: bg, textAlign: "left", fontSize: "0.88rem", fontWeight: 600, cursor: sel !== null ? "default" : "pointer", transition: "all 0.15s", color: col, display: "flex", alignItems: "center", gap: 9 }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: sel !== null && i === correctIdx ? "#10b981" : sel === i && i !== correctIdx ? "#f87171" : color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0 }}>
                {["A", "B", "C", "D"][i]}
              </span>
              {opt.optionText}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Mini-jeux (logique front-end) ──────────────────────────────
// renderGameResult : UI résultat affiché directement par chaque jeu.
// onContinue = callback pour avancer (vers quiz ou fin du cours)
// onRetry    = callback pour réessayer (reset interne du jeu)
function renderGameResult(score, total, color, onContinue, onRetry) {
  const passed = score >= Math.ceil(total / 2);
  return (
    <div style={{ textAlign: "center", padding: "16px 0" }}>
      <div style={{ fontSize: "3rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>
        {passed ? "🎉" : "😅"}
      </div>
      <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.5rem", color: passed ? (color || "#7c3aed") : "#f59e0b", marginBottom: 6 }}>
        {score}/{total} Correct!
      </div>
      <div style={{ fontSize: "0.85rem", color: "#666", marginBottom: 16 }}>
        {score === total ? "🌟 Parfait! Tu es un génie!" : passed ? "💪 Bien joué!" : "🤗 Réessaie, tu peux faire mieux!"}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {!passed && onRetry && (
          <button onClick={onRetry} style={gBtn("#f59e0b")}>🔄 Réessayer!</button>
        )}
        <button
          onClick={onContinue}
          style={passed
            ? gBtn(color || "#7c3aed")
            : { ...gBtn(color || "#7c3aed"), background: "transparent", border: `2px solid ${color || "#7c3aed"}`, color: color || "#7c3aed", boxShadow: "none" }
          }
        >
          {passed ? "Continuer ➜" : "Continuer quand même"}
        </button>
      </div>
    </div>
  );
}


function GamePwd({ onDone, color }) {
  const items = [{ pw: "azerty", good: false }, { pw: "1234", good: false }, { pw: "Bl3u@Sol!", good: true }, { pw: "chat", good: false }, { pw: "M@gie7!", good: true }, { pw: "papa", good: false }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const check = (v) => { const ok = items[step].good === v; setFb(ok ? "✅ Bien!" : "❌ Raté!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 700); };
  const retry = () => { setStep(0); setScore(0); setDone(false); setFb(null);  setAttempt(a => a + 1); };
  if (done) return renderGameResult(score, items.length, color, onDone, retry);
  if (step >= items.length || !items[step]) return null;
  return (<div style={{ textAlign: "center" }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10 }}>{step + 1}/{items.length} — Fort ou Faible? 💪</div>{fb && <div style={{ fontSize: "1.4rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "14px 24px", background: `${color}18`, borderRadius: 16, border: `2px dashed ${color}`, fontSize: "1.5rem", fontWeight: 900, letterSpacing: 3, marginBottom: 14, color: "#333" }}>{items[step].pw}</div><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button onClick={() => check(true)} style={gBtn("#10b981")}>💪 Fort!</button><button onClick={() => check(false)} style={gBtn("#f87171")}>😬 Faible!</button></div></div>);
}
function GameVF({ onDone, color }) {
  const items = [{ q: "Un site dit 'Tu as gagné un iPhone!'", safe: false }, { q: "Le 🔒 apparaît dans la barre", safe: true }, { q: "Un email demande ton mot de passe", safe: false }, { q: "Tu vas sur le site de ton école", safe: true }, { q: "Un inconnu te demande ton adresse", safe: false }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const check = (v) => { const ok = v === items[step].safe; setFb(ok ? "✅ Correct!" : "⚠️ Attention!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  const retry = () => { setStep(0); setScore(0); setDone(false); setFb(null);  setAttempt(a => a + 1); };
  if (done) return renderGameResult(score, items.length, color, onDone, retry);
  if (step >= items.length || !items[step]) return null;
  return (<div style={{ textAlign: "center" }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10 }}>{step + 1}/{items.length} — Sûr ou Dangereux?</div>{fb && <div style={{ fontSize: "1.3rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "14px", background: `${color}15`, borderRadius: 14, border: `2px dashed ${color}`, fontSize: "0.95rem", fontWeight: 700, marginBottom: 14, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button onClick={() => check(true)} style={gBtn("#10b981")}>✅ Sûr!</button><button onClick={() => check(false)} style={gBtn("#f87171")}>⚠️ Danger!</button></div></div>);
}
function GameDetective({ onDone, color }) {
  const items = [
    { q: "Tu reçois un message méchant répété d'un camarade sur les réseaux. C'est...", opts: ["Normal, c'est juste une blague", "Du cyberharcèlement — il faut le signaler", "Ignore-le, ça va passer", "Réponds méchamment"], a: 1 },
    { q: "Un inconnu en ligne te demande de garder votre conversation secrète. Tu...", opts: ["Acceptes, c'est ton secret", "Lui dis que tu n'as pas de secrets avec les adultes de confiance", "Le bloques sans rien dire à personne", "Lui envoies une photo pour qu'il te fasse confiance"], a: 1 },
    { q: "Tu vois quelqu'un se faire moquer en ligne dans un groupe. Tu...", opts: ["Participes pour ne pas être exclu", "Restes silencieux, ce n'est pas ton problème", "Défends la personne ou en parles à un adulte", "Partages les moqueries à d'autres"], a: 2 },
    { q: "Avant de publier une photo de ton ami en ligne, tu dois...", opts: ["Vérifier qu'elle est belle", "Demander sa permission", "Attendre qu'il soit en ligne", "La modifier avec un filtre"], a: 1 },
    { q: "Quelqu'un en ligne te dit qu'il est un enfant de ton âge mais tu ne l'as jamais vu dans la vraie vie. C'est...", opts: ["Ton meilleur ami potentiel", "Un inconnu — ne partage jamais d'infos personnelles", "Quelqu'un de confiance si il est sympa", "Normal d'avoir des amis en ligne"], a: 1 },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const check = (i) => { const ok = i === items[step].a; setFb(ok ? "🌟 Bien répondu!" : "💡 Réfléchis encore!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  const retry = () => { setStep(0); setScore(0); setDone(false); setFb(null);  setAttempt(a => a + 1); };
  if (done) return renderGameResult(score, items.length, color, onDone, retry);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>💝 Gentillesse en ligne — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => check(i)} style={{ padding: "9px 12px", borderRadius: 10, border: `2px solid ${color}33`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, color: "#333" }}>{opt}</button>)}</div></div>);
}

function GameStrength({ onDone, color }) {
  const rounds = [
    {
      instruction: "Remets les étapes dans le bon ordre pour sécuriser ton profil Instagram 🔒",
      items: [
        { id: "a", text: "📱 Ouvrir l'application Instagram" },
        { id: "b", text: "🔍 Aller dans Paramètres > Confidentialité" },
        { id: "c", text: "🔒 Passer le compte en mode Privé" },
        { id: "d", text: "👥 Vérifier et supprimer les abonnés suspects" },
        { id: "e", text: "✅ Confirmer et quitter les paramètres" },
      ],
      correct: ["a", "b", "c", "d", "e"],
    },
    {
      instruction: "Ordonne les étapes pour signaler un faux profil 🚨",
      items: [
        { id: "a", text: "📋 Choisir la raison : Faux compte" },
        { id: "b", text: "📤 Envoyer le signalement" },
        { id: "c", text: "👆 Aller sur le profil suspect" },
        { id: "d", text: "⋮ Appuyer sur les 3 points (menu)" },
        { id: "e", text: "🚩 Appuyer sur Signaler" },
      ],
      correct: ["c", "d", "e", "a", "b"],
    },
    {
      instruction: "Dans quel ordre dois-tu réagir si un inconnu te contacte en ligne ? 🛡️",
      items: [
        { id: "a", text: "🚫 Ne jamais donner ton adresse ou numéro" },
        { id: "b", text: "🔍 Vérifier son profil (peu de photos, compte récent ?)" },
        { id: "c", text: "👨‍👩‍👧 En parler à un adulte de confiance si ça inquiète" },
        { id: "d", text: "🚨 Signaler et bloquer si comportement suspect" },
        { id: "e", text: "📵 Ne pas répondre aux demandes de secret" },
      ],
      correct: ["b", "a", "e", "d", "c"],
    },
  ];

  const [round, setRound] = useState(0);
  const [order, setOrder] = useState(() => [...rounds[0].items].sort(() => Math.random() - 0.5));
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const move = (i, dir) => {
    if (checked) return;
    const next = [...order];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };

  const check = () => {
    const correct = rounds[round].correct;
    const ok = order.every((it, i) => it.id === correct[i]);
    setFb(ok ? "🎯 Parfait ! Bon ordre !" : "❌ Pas tout à fait… voici l'ordre correct.");
    if (ok) setScore(s => s + 1);
    setChecked(true);
  };

  const nextRound = () => {
    const nextR = round + 1;
    if (nextR >= rounds.length) { setDone(true); return; }
    setRound(nextR);
    setOrder([...rounds[nextR].items].sort(() => Math.random() - 0.5));
    setChecked(false);
    setFb(null);
  };

  if (done) return renderGameResult(score, rounds.length, color, onDone, null);
  if (round >= rounds.length || !rounds[round]) return null;

  const correctOrder = rounds[round].correct.map(id => rounds[round].items.find(it => it.id === id));

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>📋 Remettre dans l'ordre — {round + 1}/{rounds.length}</div>
      <div style={{ padding: "9px 12px", borderRadius: 11, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.83rem", fontWeight: 700, marginBottom: 10, color: "#333" }}>{rounds[round].instruction}</div>
      {!checked ? (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {order.map((it, i) => (
              <div key={it.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                <div style={{ flex: 1, padding: "8px 11px", borderRadius: 9, background: "#fff", border: `2px solid ${color}44`, fontSize: "0.83rem", fontWeight: 600, color: "#333" }}>{it.text}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <button onClick={() => move(i, -1)} disabled={i === 0} style={{ width: 24, height: 24, border: `1px solid ${color}55`, borderRadius: 6, background: i === 0 ? "#eee" : `${color}22`, cursor: i === 0 ? "default" : "pointer", fontSize: "0.7rem", color }}>▲</button>
                  <button onClick={() => move(i, 1)} disabled={i === order.length - 1} style={{ width: 24, height: 24, border: `1px solid ${color}55`, borderRadius: 6, background: i === order.length - 1 ? "#eee" : `${color}22`, cursor: i === order.length - 1 ? "default" : "pointer", fontSize: "0.7rem", color }}>▼</button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={check} style={{ ...gBtn(color), width: "100%" }}>✅ Vérifier l'ordre</button>
        </>
      ) : (
        <div>
          {fb && <div style={{ textAlign: "center", fontSize: "1rem", marginBottom: 8, fontWeight: 700, color: fb.startsWith("🎯") ? "#10b981" : "#f59e0b" }}>{fb}</div>}
          {!fb?.startsWith("🎯") && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#888", marginBottom: 5, textTransform: "uppercase" }}>✅ Bon ordre :</div>
              {correctOrder.map((it, i) => (
                <div key={it.id} style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3, padding: "6px 10px", borderRadius: 8, background: "#f0fff8", border: "1px solid #10b98155" }}>
                  <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#10b981", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.68rem", fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#065f46" }}>{it.text}</span>
                </div>
              ))}
            </div>
          )}
          <button onClick={nextRound} style={{ ...gBtn(color), width: "100%" }}>{round + 1 < rounds.length ? "Suivant ➜" : "Terminer 🏁"}</button>
        </div>
      )}
    </div>
  );
}

function GameThreat({ onDone, color }) {
  const items = [{ s: "Tu reçois un jeu gratuit par email d'un inconnu", danger: true }, { s: "Tu visites le site officiel de YouTube", danger: false }, { s: "Une clé USB trouvée dans la rue", danger: true }, { s: "Tu updates Windows depuis les paramètres", danger: false }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const check = (v) => { const ok = v === items[step].danger; setFb(ok ? "🛡️ Bon réflexe!" : "💡 Attention!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div style={{ textAlign: "center" }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10 }}>{step + 1}/{items.length} — Dangereux ou OK?</div>{fb && <div style={{ fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "14px", background: `${color}15`, borderRadius: 14, border: `2px dashed ${color}`, fontSize: "0.95rem", fontWeight: 700, marginBottom: 14, lineHeight: 1.5, color: "#333" }}>{items[step].s}</div><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button onClick={() => check(true)} style={gBtn("#f87171")}>⚠️ DANGER!</button><button onClick={() => check(false)} style={gBtn("#10b981")}>✅ C'est OK</button></div></div>);
}
function GameNetwork({ onDone, color }) {
  const networks = [
    { name: "FREE_WIFI_GARE", lock: false, strength: 5, verdict: "danger", explain: "🚨 Réseau ouvert sans mot de passe dans un lieu public = piège classique. N'importe qui peut intercepter tes données !" },
    { name: "FreeWiFi", lock: false, strength: 4, verdict: "danger", explain: "⚠️ Réseau public sans chiffrement. Évite les connexions sensibles (banque, email) dessus." },
    { name: "Livebox-3A7F", lock: true, strength: 3, verdict: "safe", explain: "✅ Réseau privé avec mot de passe (WPA2). Probablement une box perso — bien plus sûr qu'un WiFi ouvert !" },
    { name: "McD0nalds_WiFi", lock: false, strength: 5, verdict: "danger", explain: "🚨 Le '0' à la place du 'o' est un signe d'evil twin — un faux réseau qui imite un vrai pour t'espionner !" },
    { name: "iPhone de Marc", lock: true, strength: 2, verdict: "safe", explain: "✅ Partage de connexion personnel protégé par mot de passe. Bien plus sûr qu'un WiFi public ouvert." },
    { name: "HOTEL_GRATUIT_5G", lock: false, strength: 5, verdict: "danger", explain: "🚨 Réseau hôtel ouvert et non chiffré. Utilise un VPN ou tes données mobiles pour toute connexion sensible !" },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const choose = (verdict) => {
    if (chosen) return;
    const ok = verdict === networks[step].verdict;
    if (ok) setScore(s => s + 1);
    setChosen(verdict);
    setTimeout(() => { setChosen(null); if (step + 1 >= networks.length) setDone(true); else setStep(s => s + 1); }, 2200);
  };

  if (done) return renderGameResult(score, networks.length, color, onDone, null);
  if (step >= networks.length || !networks[step]) return null;
  const net = networks[step];
  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>📶 Simulateur WiFi — Réseau {step + 1}/{networks.length}</div>
      <div style={{ borderRadius: 14, background: "#1c1c1e", padding: "14px", marginBottom: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
        <div style={{ fontSize: "0.62rem", color: "#666", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>Réseaux WiFi disponibles</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "#2c2c2e", border: `2px solid ${color}66` }}>
          <div style={{ fontSize: "1.3rem" }}>{net.strength > 3 ? "📶" : "📶"}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#fff", fontFamily: "monospace" }}>{net.name}</div>
            <div style={{ fontSize: "0.66rem", color: net.lock ? "#34d399" : "#f87171", marginTop: 2 }}>{net.lock ? "🔒 Sécurisé (WPA2)" : "🔓 Ouvert — aucun mot de passe"}</div>
          </div>
          <div style={{ fontSize: "0.75rem", color: "#555" }}>{"▂▄▆█".slice(0, net.strength > 3 ? 4 : net.strength > 2 ? 3 : 2)}</div>
        </div>
      </div>
      {chosen ? (
        <div style={{ padding: "12px 14px", borderRadius: 12, background: chosen === net.verdict ? "#f0fff8" : "#fff1f1", border: `2px solid ${chosen === net.verdict ? "#10b981" : "#f87171"}`, fontSize: "0.83rem", fontWeight: 600, color: chosen === net.verdict ? "#065f46" : "#991b1b", lineHeight: 1.5 }}>
          {net.explain}
        </div>
      ) : (
        <>
          <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#333", marginBottom: 10, textAlign: "center" }}>🤔 Ce réseau est-il sûr à utiliser ?</div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => choose("safe")} style={{ flex: 1, ...gBtn("#10b981"), fontSize: "0.9rem" }}>✅ Sûr</button>
            <button onClick={() => choose("danger")} style={{ flex: 1, ...gBtn("#ef4444"), fontSize: "0.9rem" }}>🚨 Dangereux</button>
          </div>
        </>
      )}
    </div>
  );
}
function GamePhone({ onDone, color }) {
  const items = [
    { q: "📱 Une nouvelle app de jeu te demande l'accès à tes CONTACTS et ton MICRO. Tu...", opts: ["Acceptes tout, l'app ne marchera pas sinon", "Refuses les 2 — un jeu n'a pas besoin de ça", "Acceptes seulement le micro", "Donnes accès à tout pour jouer vite"], a: 1, emoji: "🔐" },
    { q: "📶 Tu es dans un café et tu veux payer en ligne. Le WiFi gratuit est disponible. Tu...", opts: ["Te connectes au WiFi, c'est pratique !", "Utilises tes données mobiles (4G/5G) pour les paiements", "Demandes le mot de passe WiFi au serveur", "Restes sur WiFi mais tapes vite"], a: 1, emoji: "⚠️" },
    { q: "🔒 Ton téléphone ne se verrouille jamais automatiquement. Le risque c'est...", opts: ["Aucun risque, tu surveilles ton téléphone", "N'importe qui peut accéder à tout si tu le perds", "La batterie se vide plus vite", "Les apps se ferment toutes seules"], a: 1, emoji: "🛡️" },
    { q: "🔄 Ton téléphone te demande une mise à jour du système. Tu...", opts: ["La refuses, ça prend trop de temps", "La reportes à l'infini", "L'installes — les mises à jour corrigent des failles de sécurité", "Désactives les mises à jour automatiques"], a: 2, emoji: "✅" },
    { q: "📍 Une app météo demande ta localisation EN PERMANENCE. Tu...", opts: ["Acceptes, elle a besoin de savoir où tu es", "Choisis 'Seulement pendant l'utilisation'", "Lui donnes ta localisation exacte", "Ignores la demande"], a: 1, emoji: "🗺️" },
    { q: "🌐 Tu te connectes à un WiFi nommé 'Free_WiFi_PARIS' dans le métro. C'est peut-être...", opts: ["Le WiFi officiel de la RATP, c'est sûr", "Un faux point d'accès (evil twin) créé par un pirate", "Le WiFi de tes voisins du métro", "Une offre de Free Mobile"], a: 1, emoji: "🎭" },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "📱 Bon réflexe!" : "⚠️ Danger pour ton téléphone!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>📱 Sécurise ton Smartphone ! — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}><span style={{ fontSize: "1.3rem", marginRight: 6 }}>{items[step].emoji}</span>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}

function GameRGPD({ onDone, color }) {
  const questions = [
    { sentence: "Le RGPD s'applique à toute entreprise qui traite des données de personnes dans l'Union ___.", blank: "Européenne", opts: ["Américaine", "Européenne", "Asiatique", "Française"] },
    { sentence: "Tu as le droit de demander la ___ de tes données personnelles (droit à l'oubli).", blank: "suppression", opts: ["publication", "suppression", "copie", "vente"] },
    { sentence: "Le consentement RGPD doit être ___ : une case pré-cochée n'est pas valide.", blank: "explicite", opts: ["implicite", "explicite", "optionnel", "commercial"] },
    { sentence: "En cas de violation de données, l'entreprise doit notifier la ___ dans les 72 heures.", blank: "CNIL", opts: ["police", "CNIL", "mairie", "banque"] },
    { sentence: "Le délégué à la protection des données s'appelle le ___.", blank: "DPO", opts: ["CEO", "DPO", "RGPD", "CNIL"] },
    { sentence: "Une entreprise qui viole le RGPD risque jusqu'à 4% de son chiffre d'affaires ou ___ millions d'euros.", blank: "20", opts: ["5", "20", "100", "1"] },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState(null);
  const [selected, setSelected] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [shuffled, setShuffled] = useState(() => [...questions[0].opts].sort(() => Math.random() - 0.5));

  const pick = (opt) => {
    if (fb !== null) return;
    const ok = opt === questions[step].blank;
    setFb(ok ? "✅ Correct !" : `❌ La bonne réponse : ${questions[step].blank}`);
    setSelected(opt);
    if (ok) setScore(s => s + 1);
    setTimeout(() => {
      const next = step + 1;
      setFb(null); setSelected(null);
      if (next >= questions.length) setDone(true);
      else { setStep(next); setShuffled([...questions[next].opts].sort(() => Math.random() - 0.5)); }
    }, 1300);
  };

  if (done) return renderGameResult(score, questions.length, color, onDone, null);
  if (step >= questions.length || !questions[step]) return null;
  const q = questions[step];
  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>📜 Complète sur le RGPD — {step + 1}/{questions.length}</div>
      <div style={{ padding: "14px 16px", borderRadius: 14, background: `${color}12`, border: `2px dashed ${color}`, marginBottom: 14, lineHeight: 1.9, fontSize: "0.9rem", color: "#333", fontWeight: 600 }}>
        {q.sentence.replace("___", "")}
        <span style={{ display: "inline-block", minWidth: 90, borderBottom: `2.5px solid ${color}`, textAlign: "center", marginLeft: 4, fontFamily: "monospace", fontWeight: 900, color: selected === q.blank ? "#10b981" : selected ? "#ef4444" : color, transition: "color 0.2s" }}>
          {selected || "  ___  "}
        </span>
      </div>
      {fb && <div style={{ textAlign: "center", fontSize: "0.95rem", marginBottom: 8, fontWeight: 700, color: fb.startsWith("✅") ? "#10b981" : "#ef4444" }}>{fb}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {shuffled.map((opt, i) => (
          <button key={i} onClick={() => pick(opt)} disabled={!!selected}
            style={{ padding: "11px 10px", borderRadius: 10, border: `2px solid ${selected === opt ? (opt === q.blank ? "#10b981" : "#f87171") : `${color}44`}`, background: selected === opt ? (opt === q.blank ? "#f0fff8" : "#fff1f1") : "#fff", cursor: selected ? "default" : "pointer", fontSize: "0.9rem", fontWeight: 700, color: selected === opt ? (opt === q.blank ? "#065f46" : "#991b1b") : "#444", textAlign: "center", transition: "all 0.15s" }}>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function GameIoT({ onDone, color }) {
  const allItems = [
    { id: 1, text: "Changer le mot de passe par défaut du routeur 📡", label: "safe" },
    { id: 2, text: "Utiliser 'admin/1234' sur ta caméra connectée 📷", label: "risky" },
    { id: 3, text: "Mettre à jour le firmware de ta box régulièrement 🔄", label: "safe" },
    { id: 4, text: "Connecter tous tes objets IoT au réseau de ton PC 💻", label: "risky" },
    { id: 5, text: "Créer un réseau WiFi séparé (invité) pour l'IoT 🛡️", label: "safe" },
    { id: 6, text: "Laisser le port d'administration ouvert sur Internet 🌐", label: "risky" },
    { id: 7, text: "Désactiver le micro de l'assistant vocal quand inutilisé 🔇", label: "safe" },
    { id: 8, text: "Acheter une ampoule connectée sans mises à jour depuis 3 ans 💡", label: "risky" },
  ];

  const [classified, setClassified] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const classify = (id, label) => {
    if (submitted) return;
    setClassified(c => ({ ...c, [id]: label }));
  };

  const submit = () => {
    let s = 0;
    allItems.forEach(it => { if (classified[it.id] === it.label) s++; });
    setScore(s);
    setSubmitted(true);
    setTimeout(() => setDone(true), 3500);
  };

  if (done) return renderGameResult(score, allItems.length, color, onDone, () => { setClassified({}); setSubmitted(false); setScore(0); setDone(false); });

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🔌 Glisser-Classer IoT</div>
      <div style={{ padding: "8px 12px", borderRadius: 10, background: `${color}12`, border: `1px dashed ${color}`, fontSize: "0.78rem", fontWeight: 600, color: "#555", marginBottom: 10 }}>
        🏠 Classe chaque pratique : Sûre ✅ ou Risquée 🚨 ?
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 }}>
        {allItems.map(it => {
          const chosen = classified[it.id];
          const correct = it.label;
          return (
            <div key={it.id} style={{ borderRadius: 10, background: submitted ? (chosen === correct ? "#f0fff8" : "#fff1f1") : "#fff", border: `2px solid ${submitted ? (chosen === correct ? "#10b981" : "#f87171") : (chosen ? color : "#e0e8ff")}`, padding: "8px 10px", transition: "all 0.2s" }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#333", marginBottom: 6 }}>{it.text}</div>
              {!submitted ? (
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => classify(it.id, "safe")} style={{ flex: 1, padding: "5px 8px", borderRadius: 7, border: `2px solid ${chosen === "safe" ? "#10b981" : "#10b98144"}`, background: chosen === "safe" ? "#10b98122" : "transparent", fontSize: "0.73rem", fontWeight: 700, color: chosen === "safe" ? "#065f46" : "#10b981", cursor: "pointer" }}>✅ Sûre</button>
                  <button onClick={() => classify(it.id, "risky")} style={{ flex: 1, padding: "5px 8px", borderRadius: 7, border: `2px solid ${chosen === "risky" ? "#ef4444" : "#ef444444"}`, background: chosen === "risky" ? "#ef444422" : "transparent", fontSize: "0.73rem", fontWeight: 700, color: chosen === "risky" ? "#991b1b" : "#ef4444", cursor: "pointer" }}>🚨 Risquée</button>
                </div>
              ) : (
                <div style={{ fontSize: "0.73rem", fontWeight: 700, color: chosen === correct ? "#065f46" : "#991b1b" }}>
                  {chosen === correct ? `✅ Correct — ${correct === "safe" ? "Sûre" : "Risquée"}` : `❌ C'était ${correct === "safe" ? "Sûre ✅" : "Risquée 🚨"}`}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {!submitted ? (
        <button onClick={submit} disabled={Object.keys(classified).length < allItems.length}
          style={{ ...gBtn(Object.keys(classified).length < allItems.length ? "#aaa" : color), width: "100%", opacity: Object.keys(classified).length < allItems.length ? 0.5 : 1 }}>
          {Object.keys(classified).length < allItems.length ? `Classe tout (${Object.keys(classified).length}/${allItems.length})` : "✅ Valider mes réponses"}
        </button>
      ) : (
        <div style={{ textAlign: "center", padding: "10px", borderRadius: 12, background: `${color}15`, fontSize: "0.95rem", fontWeight: 700, color }}>
          {score}/{allItems.length} {score >= 7 ? "🏆 Expert IoT !" : score >= 5 ? "👍 Pas mal !" : "💡 Révise les bonnes pratiques !"}
        </div>
      )}
    </div>
  );
}

function GameSocial({ onDone, color }) {
  const items = [
    { q: "📞 Quelqu'un appelle en se présentant comme le 'support IT' et demande ton mot de passe pour 'vérifier ton compte'. Tu...", opts: ["Donnes ton mot de passe, c'est le support IT", "Raccroches — le vrai support ne demande JAMAIS un mot de passe", "Donnes un faux mot de passe", "Demandes son badge par email"], a: 1, emoji: "🎭" },
    { q: "📧 Tu reçois un email URGENT de ton 'PDG' demandant un virement secret. Tu...", opts: ["Fais le virement, le boss a toujours raison", "Rappelles ton PDG sur son numéro CONNU pour vérifier", "Réponds à l'email pour confirmer", "Attends le lendemain"], a: 1, emoji: "⚠️" },
    { q: "🎁 Un inconnu t'offre quelque chose de valeur avant de te demander une faveur. C'est le levier...", opts: ["De l'urgence", "De la réciprocité — tu te sens obligé de rendre la pareille", "De la sympathie", "De l'autorité"], a: 1, emoji: "🔄" },
    { q: "⏰ Un message dit 'DERNIÈRE CHANCE — offre expire dans 10 minutes !'. Ce levier s'appelle...", opts: ["La sympathie", "La preuve sociale", "L'urgence — ça court-circuite ta réflexion rationnelle", "La réciprocité"], a: 2, emoji: "🚨" },
    { q: "🔍 Avant de lancer une attaque d'ingénierie sociale, les pirates font de l'OSINT. C'est...", opts: ["Un outil de chiffrement avancé", "La collecte de renseignements depuis sources publiques (réseaux sociaux, LinkedIn...)", "Une technique de hacking réseau", "Un logiciel de phishing automatique"], a: 1, emoji: "🕵️" },
    { q: "🛡️ La meilleure défense contre l'ingénierie sociale c'est...", opts: ["Un antivirus très puissant", "Vérifier TOUJOURS via un canal indépendant avant toute action sensible", "Ne jamais répondre aux emails", "Changer son mot de passe chaque semaine"], a: 1, emoji: "🎯" },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🧠 Tu résistes à la manipulation!" : "❌ Le pirate t'aurait manipulé!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🎭 Simulateur d'Ingénierie Sociale — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}><span style={{ fontSize: "1.3rem", marginRight: 6 }}>{items[step].emoji}</span>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}

function GameDeepfake({ onDone, color }) {
  const items = [
    { q: "📸 Une photo montre une célébrité dans une situation choquante. Les mains ont 6 doigts et l'arrière-plan est flou. C'est probablement...", opts: ["Une vraie photo, les célébrités sont étranges", "Un deepfake — les mains déformées sont un indice clé", "Une photo mal cadrée", "Un filtre Instagram"], a: 1, emoji: "🤖" },
    { q: "🎬 Tu reçois une vidéo virale d'un président disant des choses très choquantes. Avant de la partager, tu dois...", opts: ["La partager tout de suite, c'est incroyable!", "Vérifier sur des sites d'info officiels si c'est vrai", "La croire car c'est une vidéo", "L'envoyer à tous tes amis"], a: 1, emoji: "🔍" },
    { q: "🤖 Un deepfake c'est...", opts: ["Un jeu vidéo très difficile", "Une vidéo ou image truquée par l'IA montrant quelqu'un faire des choses fausses", "Un virus informatique", "Un type de phishing"], a: 1, emoji: "🎭" },
    { q: "📱 Comment repérer un deepfake ? Quel indice est LE PLUS fiable ?", opts: ["La qualité vidéo trop bonne", "Mains déformées, bords du visage flous, dents bizarres", "La durée de la vidéo", "Le nombre de vues"], a: 1, emoji: "🕵️" },
    { q: "🌐 Tu vois une image IA générée montrant une fausse catastrophe naturelle. Que faire ?", opts: ["La partager pour alerter le monde", "Chercher sur des sites d'info fiables avant de partager", "La croire car elle est réaliste", "Ignorer toutes les images désormais"], a: 1, emoji: "⚡" },
    { q: "💡 Quelle affirmation sur les deepfakes est VRAIE ?", opts: ["Les deepfakes sont toujours faciles à repérer", "L'IA peut générer des fausses vidéos très réalistes de vraies personnes", "Seuls les gouvernements peuvent créer des deepfakes", "Les deepfakes n'existent que depuis 2024"], a: 1, emoji: "🧠" },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🕵️ Bien détecté!" : "⚠️ L'IA t'aurait eu!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🤖 Vrai ou Deepfake ? — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}><span style={{ fontSize: "1.3rem", marginRight: 6 }}>{items[step].emoji}</span>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}

function GameCrypto({ onDone, color }) {
  const challenges = [
    { label: "🔤 César +3 — Déchiffre :", clue: "FRGH", answer: "CODE", hint: "Recule chaque lettre de 3 positions (F→C, R→O…)" },
    { label: "🔤 César +3 — Déchiffre :", clue: "VHFUHW", answer: "SECRET", hint: "V→S, H→E, F→C, U→R, H→E, W→T" },
    { label: "📻 Morse — Déchiffre :", clue: "... --- ...", answer: "SOS", hint: "3 points = S · 3 tirets = O · 3 points = S" },
    { label: "🔄 ROT13 — Déchiffre :", clue: "FRPHEVGR", answer: "SECURITE", hint: "Chaque lettre avance de 13 positions dans l'alphabet" },
    { label: "🔢 Hexadécimal → Chiffre :", clue: "0x41 = ?  (en décimal)", answer: "65", hint: "4×16 + 1 = 65 (et c'est aussi le code ASCII de 'A')" },
  ];

  const [step, setStep] = useState(0);
  const [val, setVal] = useState("");
  const [fb, setFb] = useState(null);
  const scoreRef = React.useRef(0); // useRef pour capturer la vraie valeur dans setTimeout
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const [tries, setTries] = useState(0);
  const [attempt, setAttempt] = useState(0); // clé unique pour forcer remontage de GameDone

  const check = () => {
    const ok = val.trim().toUpperCase() === challenges[step].answer.toUpperCase();
    if (ok) {
      scoreRef.current += 1;
      setScore(scoreRef.current); setFb("🔓 Déchiffré !"); setTries(0);
      setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= challenges.length) setDone(true); else setStep(s => s + 1); }, 900);
    } else {
      const t = tries + 1; setTries(t);
      if (t >= 3) { setFb("💡 Réponse : " + challenges[step].answer); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= challenges.length) setDone(true); else setStep(s => s + 1); }, 1800); }
      else { setFb(`❌ Essaie encore (${3 - t} essai${3 - t > 1 ? "s" : ""} restant)`); setTimeout(() => setFb(null), 1200); }
    }
  };

  const retry = () => { setStep(0); scoreRef.current = 0; setScore(0); setDone(false); setFb(null); setVal(""); setHint(false); setTries(0); setAttempt(a => a + 1); };
  if (done) return renderGameResult(score, challenges.length, color, onDone, retry);
  if (step >= challenges.length || !challenges[step]) return null;
  const ch = challenges[step];
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: "0.8rem", fontWeight: 700, color }}>{ch.label}</span>
        <span style={{ fontSize: "0.75rem", color: "#999" }}>{step + 1}/{challenges.length}</span>
      </div>
      <div style={{ fontFamily: "monospace", fontSize: "1.7rem", fontWeight: 900, letterSpacing: "0.22em", padding: "14px", background: `${color}15`, borderRadius: 12, border: `2px solid ${color}44`, marginBottom: 10, textAlign: "center", color: "#333" }}>{ch.clue}</div>
      {fb && <div style={{ textAlign: "center", fontSize: "1rem", marginBottom: 8, fontWeight: 700 }}>{fb}</div>}
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input value={val} onChange={e => setVal(e.target.value.toUpperCase())} onKeyDown={e => e.key === "Enter" && check()} placeholder="Ta réponse..." style={{ flex: 1, padding: "9px 12px", borderRadius: 9, border: `2px solid ${color}55`, fontSize: "0.88rem", fontFamily: "monospace", outline: "none", background: "#fff", color: "#333" }} />
        <button onClick={check} style={gBtn(color)}>OK ➜</button>
      </div>
      <button onClick={() => setHint(!hint)} style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${color}44`, background: "transparent", color: "#999", fontSize: "0.72rem", cursor: "pointer" }}>💡 {hint ? "Cacher" : "Indice"}</button>
      {hint && <div style={{ marginTop: 6, padding: "7px 10px", borderRadius: 7, background: `${color}15`, border: `1px solid ${color}44`, fontSize: "0.75rem", color }}>{ch.hint}</div>}
    </div>
  );
}
function GamePentest({ onDone, color }) {
  const scenarios = [
    {
      email: { from: "support@paypa1-securite.net", subject: "⚠️ Votre compte PayPal suspendu !", body: "Bonjour, votre compte a été compromis. Cliquez ICI pour le réactiver dans les 24h sinon il sera supprimé définitivement." },
      q: "Que remarques-tu dans cet email ?",
      opts: ["L'email vient vraiment de PayPal", "Le domaine 'paypa1' contient un '1' à la place du 'l' — phishing !", "L'urgence 24h est normale pour la sécurité", "Le mot ICI en majuscules prouve que c'est officiel"],
      a: 1,
    },
    {
      email: { from: "livraison@colissimo-suivi.tk", subject: "Colis bloqué — Payez 2,99 € pour le débloquer", body: "Votre colis N°FR839201 est retenu en douane. Réglez 2,99€ via ce lien sécurisé dans les 48h." },
      q: "Quel est le signal d'alarme principal ?",
      opts: ["Le numéro de colis est trop long", "Extension .tk inhabituelle + demande de paiement par lien = arnaque classique", "2,99€ c'est trop peu pour être une arnaque", "Colissimo envoie toujours des notifications"],
      a: 1,
    },
    {
      email: { from: "no-reply@microsoft.com", subject: "Votre mot de passe expire demain", body: "Cliquez ici pour mettre à jour votre mot de passe maintenant. Lien : http://micro5oft-update.ru/reset" },
      q: "L'expéditeur semble légitime. Où est le vrai problème ?",
      opts: ["Il n'y a pas de problème, c'est Microsoft", "Le lien pointe vers 'micro5oft-update.ru' (5 au lieu de s) — pas microsoft.com", "Le mot de passe expire vraiment, il faut cliquer", "Les emails sans-réponse sont toujours suspects"],
      a: 1,
    },
    {
      email: { from: "dg@entreprise-xyz.com", subject: "Urgent — Virement confidentiel ce soir", body: "Bonjour, je suis en déplacement. Effectuez un virement de 3 000€ ce soir, discrétion absolue. Je rembourse demain." },
      q: "Cette technique d'arnaque s'appelle ?",
      opts: ["Phishing classique par email", "Fraude au Président (CEO Fraud) — usurpation d'identité hiérarchique", "Smishing (phishing par SMS)", "Vishing (arnaque téléphonique)"],
      a: 1,
    },
    {
      email: { from: "concours@amazon-prix-gagnant.com", subject: "🎁 Félicitations ! Vous avez gagné un iPhone 15 !", body: "Vous êtes l'heureux gagnant de notre tirage ! Réclamez votre prix en cliquant ici et en payant 4,99€ de frais de port." },
      q: "Pourquoi c'est une arnaque ?",
      opts: ["Amazon organise bien des concours", "Domaine suspect + on ne paie jamais pour recevoir un prix qu'on a gagné", "4,99€ c'est peu, ça peut être vrai", "Le design professionnel prouve l'authenticité"],
      a: 1,
    },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const pick = (i) => {
    if (revealed) return;
    const ok = i === scenarios[step].a;
    setFb(ok ? "🕵️ Excellent ! Arnaque détectée !" : "❌ L'arnaqueur t'aurait eu !");
    if (ok) setScore(s => s + 1);
    setRevealed(true);
    setTimeout(() => { setFb(null); setRevealed(false); if (step + 1 >= scenarios.length) setDone(true); else setStep(s => s + 1); }, 1100);
  };

  if (done) return renderGameResult(score, scenarios.length, color, onDone, null);
  if (step >= scenarios.length || !scenarios[step]) return null;
  const sc = scenarios[step];
  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🕵️ Phishing Avancé — Email {step + 1}/{scenarios.length}</div>
      <div style={{ borderRadius: 12, border: `2px solid ${color}44`, background: "#fff", marginBottom: 10, overflow: "hidden" }}>
        <div style={{ background: `${color}18`, padding: "7px 12px", borderBottom: `1px solid ${color}33` }}>
          <div style={{ fontSize: "0.7rem", color: "#888" }}>De : <strong style={{ color: "#333" }}>{sc.email.from}</strong></div>
          <div style={{ fontSize: "0.7rem", color: "#888" }}>Objet : <strong style={{ color: "#333" }}>{sc.email.subject}</strong></div>
        </div>
        <div style={{ padding: "9px 12px", fontSize: "0.82rem", color: "#444", lineHeight: 1.5 }}>{sc.email.body}</div>
      </div>
      {fb && <div style={{ textAlign: "center", fontSize: "1rem", marginBottom: 8, fontWeight: 700, color: fb.startsWith("🕵️") ? "#10b981" : "#ef4444" }}>{fb}</div>}
      <div style={{ fontSize: "0.83rem", fontWeight: 700, color: "#333", marginBottom: 8 }}>🤔 {sc.q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {sc.opts.map((opt, i) => (
          <button key={i} onClick={() => pick(i)} disabled={revealed}
            style={{ padding: "9px 12px", borderRadius: 10, border: `2px solid ${revealed && i === sc.a ? "#10b981" : `${color}44`}`, background: revealed && i === sc.a ? "#f0fff8" : "#fff", textAlign: "left", cursor: revealed ? "default" : "pointer", fontSize: "0.84rem", fontWeight: 600, color: revealed && i === sc.a ? "#065f46" : "#444", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 22, height: 22, borderRadius: "50%", background: revealed && i === sc.a ? "#10b981" : color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function GameCTF({ onDone, color }) {
  const chs = [{ t: "Base64", clue: "Q1RGe0Jhc2U2NF9Jc19Ob3RfRW5jcnlwdGlvbn0=", a: "base64", hint: "Base64 = codage, pas chiffrement!" }, { t: "Hash ID", clue: "5f4dcc3b5aa765d61d8327deb882cf99", a: "md5", hint: "32 caractères hex = ?" }, { t: "Port HTTPS", clue: "Quel port utilise HTTPS par défaut?", a: "443", hint: "HTTP=80, HTTPS=?" }];
  const [step, setStep] = useState(0); const [val, setVal] = useState(""); const [fb, setFb] = useState(null); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [hint, setHint] = useState(false); const [tries, setTries] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const check = () => { const ok = val.toLowerCase() === chs[step].a.toLowerCase(); if (ok) { setFb("🚩 FLAG CAPTURÉ!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 800); } else { const newTries = tries + 1; setTries(newTries); if (newTries >= 3) { setFb("💡 Réponse: " + chs[step].a); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Mauvaise réponse (" + (3 - newTries) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return renderGameResult(score, chs.length, color, onDone, null);
  if (step >= chs.length || !chs[step]) return null;
  return (<div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontSize: "0.8rem", fontWeight: 700, color }}>🚩 {chs[step].t}</span><span style={{ fontSize: "0.75rem", color: "#999" }}>{step + 1}/{chs.length}</span></div><div style={{ fontFamily: "monospace", fontSize: "0.82rem", padding: "12px", background: "#f0f0f0", borderRadius: 10, border: `2px solid ${color}44`, marginBottom: 10, wordBreak: "break-all", color: "#222" }}>{chs[step].clue}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ display: "flex", gap: 7, marginBottom: 8 }}><input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === "Enter" && check()} placeholder="Ton flag..." style={{ flex: 1, padding: "9px 12px", borderRadius: 9, border: `2px solid ${color}55`, fontSize: "0.85rem", fontFamily: "monospace", outline: "none", background: "#fff", color: "#333" }} /><button onClick={check} style={gBtn(color)}>OK ➜</button></div><button onClick={() => setHint(!hint)} style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${color}44`, background: "transparent", color: "#999", fontSize: "0.72rem", cursor: "pointer" }}>💡 {hint ? "Cacher" : "Indice"}</button>{hint && <div style={{ marginTop: 6, padding: "7px 10px", borderRadius: 7, background: `${color}15`, border: `1px solid ${color}44`, fontSize: "0.75rem", color }}>{chs[step].hint}</div>}</div>);
}
function GameHacking({ onDone, color }) {
  const items = [
    { q: "Tu veux tester la sécurité d'un site. Quelle est l'étape ABSOLUMENT obligatoire avant tout?", opts: ["Scanner les ports", "Obtenir une autorisation écrite", "Chercher les CVE publics", "Installer Kali Linux"], a: 1 },
    { q: "Tu découvres une vulnérabilité XSS sur un site que tu as le droit de tester. Tu...", opts: ["L'exploites pour voler des cookies", "La documentes et informes le client", "La partages sur un forum", "L'ignores"], a: 1 },
    { q: "Un outil de reconnaissance passif (OSINT) c'est...", opts: ["Un scan de ports actif", "La collecte d'infos sans toucher la cible", "Un exploit automatique", "Un keylogger"], a: 1 },
    { q: "Qu'est-ce qu'une injection SQL?", opts: ["Un virus qui s'injecte dans la RAM", "Du code malveillant inséré dans une requête base de données", "Un scan réseau automatisé", "Un type de phishing par SMS"], a: 1 },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "✅ Bonne décision!" : "⚠️ L'éthique d'abord!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🎯 Hacking Éthique — Scénario {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 12, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}
function GameWebApp({ onDone, color }) {
  const items = [
    { q: "Un formulaire de login affiche 'Utilisateur invalide' ou 'Mot de passe invalide' selon l'erreur. Quel risque?", opts: ["Aucun risque, c'est utile", "Énumération des utilisateurs (user enumeration)", "Injection SQL directe", "Attaque DDoS"], a: 1 },
    { q: "Un utilisateur peut modifier l'URL /profil?id=42 en /profil?id=1 pour voir le profil admin. C'est...", opts: ["Un bug d'affichage", "Une Broken Access Control (IDOR)", "Un XSS réfléchi", "Un CSRF"], a: 1 },
    { q: "Qu'est-ce qu'un en-tête HTTP 'Content-Security-Policy'?", opts: ["Un cookie de session sécurisé", "Une règle qui limite les ressources chargées par le navigateur", "Un certificat SSL", "Un filtre anti-spam"], a: 1 },
    { q: "Pour protéger un formulaire d'injection XSS, on doit...", opts: ["Chiffrer la base de données", "Encoder/échapper les données en sortie (output encoding)", "Utiliser HTTPS", "Limiter les tentatives de connexion"], a: 1 },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "✅ Exact!" : "💡 Pas tout à fait..."); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🌐 Sécurité Web — Question {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 12, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}
function GameCTFFinal({ onDone, color }) {
  const chs = [
    { t: "Décode Base64", clue: "Q1RGe0Jhc2U2NF9Jc19Ob3RfRW5jcnlwdGlvbn0=", a: "CTF{Base64_Is_Not_Encryption}", hint: "Utilise atob() ou base64decode.org" },
    { t: "Type de Hash?", clue: "5f4dcc3b5aa765d61d8327deb882cf99 — quel algo?", a: "md5", hint: "32 chars hex = ?  (MD5/SHA1/SHA256...)" },
    { t: "Port SSH", clue: "Quel est le port par défaut de SSH?", a: "22", hint: "Un des premiers ports standardisés" },
    { t: "César +13", clue: "Déchiffre (ROT13): FRPHEVGR", a: "SECURITE", hint: "Chaque lettre décalée de 13 positions" },
  ];
  const [step, setStep] = useState(0); const [val, setVal] = useState(""); const [fb, setFb] = useState(null); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [hint, setHint] = useState(false); const [tries, setTries] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const check = () => { const ok = val.trim().toUpperCase() === chs[step].a.toUpperCase(); if (ok) { setFb("🚩 FLAG CAPTURÉ!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 800); } else { const t = tries + 1; setTries(t); if (t >= 3) { setFb("💡 Réponse: " + chs[step].a); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Mauvaise réponse (" + (3 - t) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return renderGameResult(score, chs.length, color, onDone, null);
  if (step >= chs.length || !chs[step]) return null;
  return (<div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontSize: "0.8rem", fontWeight: 700, color }}>🚩 CTF Final — {chs[step].t}</span><span style={{ fontSize: "0.75rem", color: "#999" }}>{step + 1}/{chs.length}</span></div><div style={{ fontFamily: "monospace", fontSize: "0.82rem", padding: "12px", background: "#f0f0f0", borderRadius: 10, border: `2px solid ${color}44`, marginBottom: 10, wordBreak: "break-all", color: "#222" }}>{chs[step].clue}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ display: "flex", gap: 7, marginBottom: 8 }}><input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === "Enter" && check()} placeholder="Ton flag..." style={{ flex: 1, padding: "9px 12px", borderRadius: 9, border: `2px solid ${color}55`, fontSize: "0.85rem", fontFamily: "monospace", outline: "none", background: "#fff", color: "#333" }} /><button onClick={check} style={gBtn(color)}>OK ➜</button></div><button onClick={() => setHint(!hint)} style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${color}44`, background: "transparent", color: "#999", fontSize: "0.72rem", cursor: "pointer" }}>💡 {hint ? "Cacher" : "Indice"}</button>{hint && <div style={{ marginTop: 6, padding: "7px 10px", borderRadius: 7, background: `${color}15`, border: `1px solid ${color}44`, fontSize: "0.75rem", color }}>{chs[step].hint}</div>}</div>);
}
function GameForensics({ onDone, color }) {
  const items = [
    { q: "En forensique numérique, quelle est la règle N°1 avant d'analyser un disque suspect?", opts: ["Démarrer le système pour voir les fichiers", "Créer une copie exacte (image forensique) sans modifier l'original", "Supprimer les fichiers suspects", "Lancer un antivirus dessus"], a: 1 },
    { q: "Un attaquant a effacé ses logs. Où chercher des traces résiduelles?", opts: ["Seulement dans la corbeille", "Dans les logs systèmes (/var/log), la mémoire RAM et les fichiers temporaires", "Dans les emails de l'utilisateur", "Dans le navigateur uniquement"], a: 1 },
    { q: "La 'timeline d'un incident' en forensique sert à...", opts: ["Calculer le coût des dégâts", "Reconstituer chronologiquement les actions de l'attaquant", "Identifier le type de malware", "Chiffrer les preuves"], a: 1 },
    { q: "Quelle commande Linux affiche les connexions réseau actives et les ports en écoute?", opts: ["ls -la /network", "netstat -tulnp  ou  ss -tulnp", "ping -a localhost", "cat /etc/hosts"], a: 1 },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🔍 Bonne déduction!" : "💡 Réfléchis encore..."); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return renderGameResult(score, items.length, color, onDone, null);
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🔍 Forensics Numérique — Indice {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 12, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}


function renderGame(gameUrl, onDone, color) {
  const GameComponent = GAME_TYPES[gameUrl];
  if (GameComponent) return <GameComponent onDone={onDone} color={color} />;
  if (gameUrl && gameUrl.startsWith("http")) {
    return (
      <div>
        <iframe src={gameUrl} style={{ width: "100%", height: 320, borderRadius: 12, border: "none" }} title="jeu" />
        <button onClick={() => onDone(1, 1, null)} style={{ ...gBtn(color), width: "100%", marginTop: 12 }}>Continuer ➜</button>
      </div>
    );
  }
  // Jeu non trouvé : bouton simple qui marque réussi (1/1)
  return <div style={{ textAlign: "center", padding: 16 }}><button onClick={() => onDone(1, 1, null)} style={gBtn(color)}>Continuer ➜</button></div>;
}

// ── Sidebar ────────────────────────────────────────────────────
function SharedSidebar({
  theme, sessions, completed, xp, totalXP,
  activeView, activeSessionId,
  bonusUnlocked, bonusCourses, bonusCompleted,
  finalQuizDone, finalQuizScore, allSessionsDone, levelUpUnlocked,
  profile,
  onSelectSession, onSelectBonus, onFinalQuiz, onLevelUp, onLogout, onOpenProfile,
  onNavigate,
}) {
  const progress = Math.round((xp / totalXP) * 100);
  const levelLabel = xp < 80 ? "Apprenti 🐣" : xp < 200 ? "Explorer 🌟" : xp < 350 ? "Champion 🏆" : "Maître ⚡";
  const navItems = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "sessions", icon: "📚", label: "Sessions" },
    { id: "modules", icon: "📖", label: finalQuizDone ? "Cours Optionnels" : "Cours Optionnels 🔒" },
    { id: "competences", icon: "🧠", label: "Compétences" },
    { id: "achievements", icon: "🏅", label: "Achievements" },
    { id: "activite", icon: "📊", label: "Activité" },
  ];
  return (
    <div style={{ width: 248, minWidth: 248, background: theme.sidebar, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: -60, right: -60, width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.1)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: 100, left: -50, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
      <div style={{ padding: "18px 16px 12px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", border: "2px solid rgba(255,255,255,0.4)" }}>🛡️</div>
          <div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.1rem", color: "#fff", lineHeight: 1.1 }}>CyberSafe Academy</div>
            <div style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.75)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>Kids · {theme.label}</div>
          </div>
        </div>
      </div>
      <div style={{ margin: "0 12px 10px", background: "rgba(255,255,255,0.18)", borderRadius: 16, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.28)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ fontSize: "2rem", animation: "mascotBop 2.5s ease-in-out infinite", display: "inline-block", cursor: "pointer" }} onClick={onOpenProfile}>{theme.mascot}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "rgba(255,255,255,0.8)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile?.prenom || "Cyber Héros"} · {levelLabel}</div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.1rem", color: "#fff" }}>{xp} XP ⭐</div>
          </div>
          <button onClick={onOpenProfile} title="Modifier profil" style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.35)", background: "rgba(255,255,255,0.18)", cursor: "pointer", fontSize: "0.75rem", color: "rgba(255,255,255,0.85)", flexShrink: 0 }}>✏️</button>
        </div>
        <div style={{ height: 8, background: "rgba(255,255,255,0.18)", borderRadius: 99, overflow: "hidden", marginBottom: 3 }}>
          <div style={{ width: `${Math.min(progress, 100)}%`, height: "100%", background: "rgba(255,255,255,0.88)", borderRadius: 99, transition: "width 0.8s ease" }} />
        </div>
        <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.65)", textAlign: "right" }}>{xp}/{totalXP} XP</div>
      </div>
      <div style={{ overflowY: "auto", flex: 1, padding: "0 8px" }}>
        <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em", textTransform: "uppercase", padding: "6px 6px 4px" }}>Navigation</div>
        {navItems.map(item => {
          const isActive = activeView === item.id;
          const isLocked = item.id === "modules" && !finalQuizDone;
          return (
            <div key={item.id} onClick={() => onNavigate(item.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 11, background: isActive ? "rgba(255,255,255,0.88)" : "transparent", cursor: "pointer", marginBottom: 2, transition: "background 0.18s", border: isActive ? `1.5px solid rgba(255,255,255,0.5)` : "1.5px solid transparent", opacity: isLocked ? 0.55 : 1 }}>
              <div style={{ width: 30, height: 30, borderRadius: 9, background: isActive ? `linear-gradient(135deg,${theme.color},${theme.color}99)` : "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem", flexShrink: 0 }}>{item.icon}</div>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: isActive ? theme.color : "rgba(255,255,255,0.88)" }}>{item.label}</span>
              {isActive && !isLocked && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: theme.color }} />}
            </div>
          );
        })}
        <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em", textTransform: "uppercase", padding: "10px 6px 4px" }}>Cours Optionnels</div>
        {sessions.map((ses, i) => {
          const isUnlocked = i === 0 || completed.sessions.has(i - 1);
          const isDone = completed.sessions.has(i);
          const isActive = activeSessionId === ses.id;
          return (
            <div key={ses.id} onClick={() => isUnlocked && onSelectSession(ses.id)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, background: isActive ? "rgba(255,255,255,0.82)" : "transparent", cursor: isUnlocked ? "pointer" : "not-allowed", opacity: isUnlocked ? 1 : 0.4, marginBottom: 2, transition: "all 0.18s", border: isActive ? `1.5px solid ${ses.color}55` : "1.5px solid transparent" }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: isDone ? "linear-gradient(135deg,#10b981,#34d399)" : isUnlocked ? `linear-gradient(135deg,${ses.color},${ses.color}99)` : "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem" }}>{isDone ? "✅" : isUnlocked ? ses.emoji : "🔒"}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "0.76rem", fontWeight: 700, color: isActive ? theme.color : "rgba(255,255,255,0.88)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ses.title}</div>
                <div style={{ fontSize: "0.6rem", color: isDone ? "rgba(255,255,255,0.65)" : isActive ? "#aaa" : "rgba(255,255,255,0.5)" }}>{isDone ? "✓ Complété" : `${ses.cours?.length || 0} cours`}</div>
              </div>
              {isDone && <span style={{ fontSize: "0.72rem", color: "#6ee7b7", flexShrink: 0 }}>✓</span>}
            </div>
          );
        })}
        {bonusUnlocked && (
          <div style={{ margin: "6px 2px", padding: "8px 12px", borderRadius: 10, background: "rgba(255,220,80,0.15)", border: "1px solid rgba(255,220,80,0.35)", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1rem" }}>✨</span>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "rgba(255,220,80,0.95)" }}>Cours Optionnels débloqués!</div>
              <div style={{ fontSize: "0.6rem", color: "rgba(255,220,80,0.65)" }}>{Object.keys(bonusCompleted || {}).length}/{bonusCourses?.length || 0} complétés</div>
            </div>
          </div>
        )}
        {allSessionsDone && !finalQuizDone && (
          <div onClick={onFinalQuiz} style={{ margin: "8px 2px", padding: "11px 12px", borderRadius: 13, background: "rgba(255,255,255,0.22)", border: "2px solid rgba(255,255,255,0.5)", cursor: "pointer", textAlign: "center", animation: "pulseSoft 2s ease-in-out infinite" }}>
            <div style={{ fontSize: "1.4rem", marginBottom: 3 }}>🏆</div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "0.85rem", color: "#fff", marginBottom: 1 }}>Quiz Final!</div>
            <div style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.75)" }}>15 questions</div>
          </div>
        )}
        {finalQuizDone && finalQuizScore && (
          <div style={{ margin: "6px 2px", padding: "9px", borderRadius: 12, background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,220,80,0.5)", textAlign: "center" }}>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "0.82rem", color: "#fff" }}>🏆 Score: {finalQuizScore.score}/{finalQuizScore.total}</div>
          </div>
        )}
        {finalQuizDone && (
          <div onClick={onFinalQuiz} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, cursor: "pointer", marginBottom: 2, opacity: 0.7 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem" }}>🔄</div>
            <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>Refaire le Quiz</span>
          </div>
        )}
      </div>
      <div style={{ padding: "10px 12px", borderTop: "1px solid rgba(255,255,255,0.18)", flexShrink: 0 }}>
        <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>🏅 Mes Badges</div>
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
          {sessions.map((ses, i) => {
            const earned = completed.sessions.has(i);
            return (<div key={i} title={ses.title} style={{ width: 30, height: 30, borderRadius: 8, background: earned ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", border: earned ? "2px solid rgba(255,255,255,0.65)" : "2px solid rgba(255,255,255,0.15)", opacity: earned ? 1 : 0.4 }}>{earned ? ses.emoji : "🔒"}</div>);
          })}
          {finalQuizDone && <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#f59e0b,#fbbf24)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", border: "2px solid rgba(255,255,255,0.65)" }}>🏆</div>}
        </div>
        <div onClick={onOpenProfile} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 11, background: "rgba(255,255,255,0.15)", cursor: "pointer", marginBottom: 8, border: "1px solid rgba(255,255,255,0.25)", transition: "background 0.2s" }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${theme.color},${theme.color}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0, fontWeight: 900, color: "#fff" }}>{profile?.prenom ? profile.prenom[0].toUpperCase() : "👤"}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile?.prenom || "Mon Profil"} {profile?.nom || ""}</div>
            <div style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.6)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile?.profession || "Cyber Apprenti"}</div>
          </div>
          <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.6)", flexShrink: 0 }}>✏️</span>
        </div>
        {levelUpUnlocked && theme.nextLevel && (
          <button onClick={onLevelUp} style={{ width: "100%", padding: "9px 12px", borderRadius: 13, border: "none", background: "linear-gradient(135deg,#fbbf24,#f59e0b)", color: "#fff", fontFamily: "'Fredoka One',cursive", fontSize: "0.9rem", cursor: "pointer", boxShadow: "0 4px 14px rgba(245,158,11,0.5)", marginBottom: 7, animation: "pulseSoft 2s ease-in-out infinite" }}>
            ⬆️ Level Up! →
          </button>
        )}
        <button onClick={onLogout} style={{ width: "100%", padding: "8px 12px", borderRadius: 11, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.85)", fontFamily: "'Nunito',sans-serif", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          🔓 Changer d'utilisateur
        </button>
      </div>
    </div>
  );
}

// ── Visionneur de cours — données BDD ──────────────────────────
function CourseViewerInline({ course, sessionColor, onDone }) {
  const [phase, setPhase] = useState("content");
  const isVideo = course.type === "video";
  const hasQuiz = course.quiz?.questions?.length > 0;

  // Appelé par les jeux quand le joueur clique "Continuer" sur leur écran résultat
  const onGameContinue = React.useCallback(() => {
    if (hasQuiz) setPhase("quiz");
    else onDone({});
  }, [hasQuiz, onDone]);

  const renderContent = () => {
    if (course.type === "game") {
      return renderGame(course.gameUrl, onGameContinue, sessionColor);
    }
    if (isVideo) {
      return (
        <div>
          {course.videoTitre && <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1rem", color: "#333", marginBottom: 8 }}>{course.videoTitre}</div>}
          {course.videoUrl && (
            <iframe src={toEmbedUrl(course.videoUrl)} style={{ width: "100%", aspectRatio: "16/9", borderRadius: 12, border: "none", marginBottom: 10 }} title={course.videoTitre || "Vidéo"} allowFullScreen />
          )}
          {course.videoDesc && <div style={{ fontSize: "0.85rem", color: "#666", lineHeight: 1.7, marginBottom: 10 }}>{course.videoDesc}</div>}
          <button onClick={() => setPhase("quiz")} style={{ ...gBtn(sessionColor), width: "100%" }}>🎯 Mini Quiz ➜</button>
        </div>
      );
    }
    let contentBlocks = null;
    if (course.content) {
      try {
        let raw = course.content;
        if (typeof raw === 'object') {
          contentBlocks = Array.isArray(raw) ? raw : null;
        } else {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) contentBlocks = parsed;
        }
      } catch (e) { /* fallback */ }
    }

    const ICONS = ["📖","🔍","💡","🛡️","⚡","🎯","🔐","🌐","🧠","🔑"];
    const SECTION_ICONS = ["📖","🔍","💡","🛡️","⚡","🎯","🔐","🌐","🧠","🔑","🏆","🎪"];

    const parseRawText = (raw) => {
      if (!raw || typeof raw !== 'string') return null;
      if (/<[a-z][\s\S]*>/i.test(raw)) return null;
      const DANGER_WORDS = ['attention','danger','jamais','interdit','risque','piège','arnaque','méfie','alerte','règle d\'or','critique'];
      const TIP_WORDS = ['conseil','astuce','bonne pratique','recommande','protège','proteger','sécurise','sécuriser'];
      const WARN_WORDS = ['note','remarque','exemple','concret'];
      const classifyType = (h) => {
        const lc = h.toLowerCase();
        return DANGER_WORDS.some(w => lc.includes(w)) ? 'danger' : TIP_WORDS.some(w => lc.includes(w)) ? 'tip' : WARN_WORDS.some(w => lc.includes(w)) ? 'warn' : 'normal';
      };
      const hasNewlines = raw.includes('\n');
      if (hasNewlines) {
        const lines = raw.split(/\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length <= 1) return null;
        const sections = []; let current = null;
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const isTitle = line.length < 80 && (line.endsWith(':') || (line.length < 65 && current && current.body.length > 15) || (line.length < 65 && i === 0));
          if (isTitle) { if (current) sections.push(current); current = { heading: line.replace(/:$/, ''), body: '', type: classifyType(line) }; }
          else { if (!current) current = { heading: null, body: '', type: 'normal' }; current.body += (current.body ? ' ' : '') + line; }
        }
        if (current) sections.push(current);
        const result = sections.filter(s => s.body.trim().length > 0);
        return result.length > 1 ? result : null;
      }
      const splits = [];
      const re = /([A-ZÀÁÂÈÉÊËÎÏÔÙÛÜ][^.!?\n]{5,65})\s*:\s*/g;
      let match;
      while ((match = re.exec(raw)) !== null) {
        const heading = match[1].trim();
        if (heading.length < 70 && heading.split(' ').length <= 12) splits.push({ index: match.index, heading, endIndex: match.index + match[0].length });
      }
      if (splits.length === 0) {
        const sentences = raw.split(/(?<=[.!?])\s+(?=[A-ZÀÁÂÈÉÊËÎÏÔÙÛÜ])/);
        if (sentences.length < 3) return null;
        const sections = [];
        for (let i = 0; i < sentences.length; i += 2) { const body = sentences.slice(i, i+2).join(' ').trim(); if (body.length > 20) sections.push({ heading: null, body, type: 'normal' }); }
        return sections.length > 1 ? sections : null;
      }
      const sections = [];
      if (splits[0].index > 30) { const intro = raw.slice(0, splits[0].index).trim(); if (intro.length > 20) sections.push({ heading: null, body: intro, type: 'normal' }); }
      for (let i = 0; i < splits.length; i++) {
        const body = raw.slice(splits[i].endIndex, i + 1 < splits.length ? splits[i+1].index : raw.length).trim();
        if (body.length > 10) sections.push({ heading: splits[i].heading, body, type: classifyType(splits[i].heading) });
      }
      return sections.length > 1 ? sections : null;
    };

    const renderInlineText = (text, color) => {
      if (!text) return null;
      const parts = text.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((p, i) => p.startsWith('**') && p.endsWith('**')
        ? <strong key={i} style={{ color: '#1e293b', fontWeight: 800 }}>{p.slice(2,-2)}</strong>
        : <span key={i}>{p}</span>
      );
    };

    const renderParsedSections = (sections, color) => (
      <div style={{ background: "#fff", borderRadius: 18, padding: "22px 24px", border: `1.5px solid ${color}28`, marginBottom: 14, boxShadow: `0 4px 20px ${color}12`, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {sections.map((sec, i) => {
          if (sec.type === 'danger') return (
            <div key={i} style={{ background: 'rgba(239,68,68,0.06)', border: '1.5px solid rgba(239,68,68,0.28)', borderRadius: 14, padding: '14px 18px 14px 52px', position: 'relative', animation: `fadeUp 0.3s ease ${0.07*i}s both` }}>
              <span style={{ position: 'absolute', left: 14, top: 14, fontSize: '1.2rem' }}>🚨</span>
              {sec.heading && <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#b91c1c', marginBottom: sec.body ? 6 : 0 }}>{sec.heading}</div>}
              {sec.body && <p style={{ margin: 0, fontSize: '0.88rem', color: '#991b1b', fontWeight: 600, lineHeight: 1.75 }}>{renderInlineText(sec.body, color)}</p>}
            </div>
          );
          if (sec.type === 'tip') return (
            <div key={i} style={{ background: 'rgba(16,185,129,0.07)', border: '1.5px solid rgba(16,185,129,0.32)', borderRadius: 14, padding: '14px 18px 14px 52px', position: 'relative', animation: `fadeUp 0.3s ease ${0.07*i}s both` }}>
              <span style={{ position: 'absolute', left: 14, top: 14, fontSize: '1.2rem' }}>💡</span>
              {sec.heading && <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#065f46', marginBottom: sec.body ? 6 : 0 }}>{sec.heading}</div>}
              {sec.body && <p style={{ margin: 0, fontSize: '0.88rem', color: '#065f46', fontWeight: 600, lineHeight: 1.75 }}>{renderInlineText(sec.body, color)}</p>}
            </div>
          );
          if (sec.type === 'warn') return (
            <div key={i} style={{ background: 'rgba(245,158,11,0.07)', border: '1.5px solid rgba(245,158,11,0.35)', borderRadius: 14, padding: '14px 18px 14px 52px', position: 'relative', animation: `fadeUp 0.3s ease ${0.07*i}s both` }}>
              <span style={{ position: 'absolute', left: 14, top: 14, fontSize: '1.2rem' }}>📌</span>
              {sec.heading && <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#92400e', marginBottom: sec.body ? 6 : 0 }}>{sec.heading}</div>}
              {sec.body && <p style={{ margin: 0, fontSize: '0.88rem', color: '#92400e', fontWeight: 600, lineHeight: 1.75 }}>{renderInlineText(sec.body, color)}</p>}
            </div>
          );
          return (
            <div key={i} style={{ background: `${color}07`, borderRadius: 14, padding: '16px 18px', border: `1.5px solid ${color}22`, animation: `fadeUp 0.3s ease ${0.07*i}s both` }}>
              {sec.heading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: `1.5px dashed ${color}30` }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg,${color},${color}bb)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0, boxShadow: `0 3px 10px ${color}44` }}>
                    {SECTION_ICONS[i % SECTION_ICONS.length]}
                  </div>
                  <span style={{ fontSize: '0.97rem', fontWeight: 800, color: '#1e293b', fontFamily: "'Baloo 2',cursive", lineHeight: 1.3 }}>{sec.heading}</span>
                </div>
              )}
              <p style={{ fontSize: '0.91rem', color: '#374151', lineHeight: 1.9, margin: 0, fontWeight: 500 }}>{renderInlineText(sec.body, color)}</p>
            </div>
          );
        })}
      </div>
    );

    return (
      <div>
        {contentBlocks ? (
          <div style={{ background: "#fff", borderRadius: 18, padding: "22px 24px", border: `1.5px solid ${sessionColor}28`, marginBottom: 14, boxShadow: `0 4px 20px ${sessionColor}12`, display: "flex", flexDirection: "column", gap: 16 }}>
            {contentBlocks.map((block, i) => (
              <div key={i} style={{ background: `${sessionColor}07`, borderRadius: 14, padding: '16px 18px', border: `1.5px solid ${sessionColor}22`, animation: `fadeUp 0.3s ease ${0.08 * i}s both` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: `1.5px dashed ${sessionColor}30` }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg,${sessionColor},${sessionColor}bb)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0, boxShadow: `0 3px 10px ${sessionColor}44` }}>
                    {ICONS[i % ICONS.length]}
                  </div>
                  <span style={{ fontSize: "0.97rem", fontWeight: 800, color: "#1e293b", fontFamily: "'Baloo 2',cursive", lineHeight: 1.3 }}>{block.heading}</span>
                </div>
                <p style={{ fontSize: "0.91rem", color: "#374151", lineHeight: 1.9, margin: 0, fontWeight: 500 }}>{block.detail || block.body}</p>
              </div>
            ))}
          </div>
        ) : (() => {
          const raw = course.content || '';
          const isHTML = /<[a-z][\s\S]*>/i.test(raw);
          const parsed = !isHTML ? parseRawText(raw) : null;
          if (parsed && parsed.length > 0) return renderParsedSections(parsed, sessionColor);
          return (
            <>
              <style>{CV_STYLES(sessionColor)}</style>
              <div className="cv-art" style={{ background: "#fff", borderRadius: 18, padding: "22px 24px", border: `1.5px solid ${sessionColor}28`, marginBottom: 14, boxShadow: `0 4px 20px ${sessionColor}12` }}
                dangerouslySetInnerHTML={{ __html: raw }} />
            </>
          );
        })()}
        <button onClick={() => setPhase("quiz")} style={{ ...gBtn(sessionColor), width: "100%" }}>🎯 Mini Quiz ➜</button>
      </div>
    );
  };

  if (phase === "quiz") {
    if (!course.quiz || !course.quiz.questions?.length)
      return <div style={{ textAlign: "center", padding: 16 }}><button onClick={() => onDone({})} style={gBtn(sessionColor)}>Continuer ➜</button></div>;
    return <CourseQuiz quizData={course.quiz} onDone={onDone} color={sessionColor} />;
  }

  return <div>{renderContent()}</div>;
}


// ── Vues secondaires ───────────────────────────────────────────

// ══ CoursOptionnels : composant embarqué style SafeCyber ══════════════
const CO_STYLES = `
  .co-emb { font-family:'Plus Jakarta Sans',sans-serif; }
  .co-emb-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:14px; }
  .co-emb-card { background:#ffffff; border:1.5px solid #e5e7f0; border-radius:14px; overflow:hidden; cursor:pointer; transition:all .2s; box-shadow:0 2px 8px rgba(0,0,0,0.06); }
  .co-emb-card:hover { border-color:#c7d0f0; transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,0.12); }
  .co-emb-card img { width:100%; height:120px; object-fit:cover; display:block; }
  .co-emb-tag { display:inline-flex; align-items:center; padding:2px 9px; border-radius:99px; font-size:10px; font-weight:700; letter-spacing:.04em; margin-bottom:8px; border:1px solid; }
  .eco-cyan { color:#0891b2; border-color:rgba(8,145,178,.3); background:rgba(8,145,178,.08); }
  .eco-violet { color:#7c3aed; border-color:rgba(124,58,237,.3); background:rgba(124,58,237,.08); }
  .eco-green { color:#059669; border-color:rgba(5,150,105,.3); background:rgba(5,150,105,.08); }
  .eco-amber { color:#d97706; border-color:rgba(217,119,6,.3); background:rgba(217,119,6,.08); }
  .eco-red { color:#dc2626; border-color:rgba(220,38,38,.3); background:rgba(220,38,38,.08); }
  .co-emb-art h2 { font-size:15px; font-weight:700; color:#1e293b; margin:20px 0 8px; padding-left:10px; border-left:3px solid #0891b2; }
  .co-emb-art h3 { font-size:13px; font-weight:700; color:#334155; margin:14px 0 6px; }
  .co-emb-art p { font-size:13px; color:#475569; line-height:1.8; margin-bottom:12px; }
  .co-emb-art ul,.co-emb-art ol { padding-left:18px; margin-bottom:12px; }
  .co-emb-art li { font-size:13px; color:#475569; line-height:1.7; margin-bottom:3px; }
  .co-emb-art strong { color:#1e293b; font-weight:700; }
  .co-tip-e { background:rgba(8,145,178,.07); border:1.5px solid rgba(8,145,178,.3); border-radius:10px; padding:14px 16px; margin:12px 0; }
  .co-tip-e p { margin:0; color:#0c4a6e; font-weight:600; }
  .co-danger-e { background:rgba(220,38,38,.06); border:1.5px solid rgba(220,38,38,.3); border-radius:10px; padding:14px 16px; margin:12px 0; }
  .co-danger-e p { margin:0; color:#7f1d1d; font-weight:600; }
`;

function CoursOptionnels({ bonusCourses, bonusCompleted, debBonusCourses, debBonusCompleted, finalQuizDone, onMarkRead, onMarkDebRead, color }) {
  const [view, setView] = useState(null); // null=grid, {id, isDebutant}=article

  if (!finalQuizDone) {
    return (
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"60px 20px", gap:16, textAlign:"center" }}>
        <div style={{ fontSize:48 }}>🔒</div>
        <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:"1.1rem", color:"#1e293b" }}>Cours Optionnels verrouillés</div>
        <div style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.55)", maxWidth:280, lineHeight:1.6 }}>
          Complète le Quiz Final pour déverrouiller les cours de cybersécurité approfondis !
        </div>
      </div>
    );
  }

  if (view) {
    const isDebutant = view.isDebutant;
    const allCourses = isDebutant ? debBonusCourses : bonusCourses;
    const allCompleted = isDebutant ? debBonusCompleted : bonusCompleted;
    const cours = allCourses?.find(c => c.id === view.id);
    if (!cours) return null;
    const markFn = isDebutant ? onMarkDebRead : onMarkRead;
    return (
      <div style={{ animation:"fadeUp 0.3s ease both" }}>
        <style>{CO_STYLES}</style>
        <button onClick={() => setView(null)} style={{ display:"inline-flex", alignItems:"center", gap:7, padding:"6px 14px", borderRadius:8, fontSize:12, fontWeight:600, color:"#64748b", background:"#f1f5f9", border:"1px solid #e2e8f0", cursor:"pointer", marginBottom:18 }}>← Retour aux cours</button>
        {isDebutant && (
          <div style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"3px 10px", borderRadius:99, background:"rgba(255,180,0,0.15)", border:"1px solid rgba(255,180,0,0.3)", fontSize:10, fontWeight:700, color:"#fbbf24", marginBottom:14, marginLeft:8 }}>
            🌱 Niveau Débutant
          </div>
        )}
        <div style={{ background:"#ffffff", border:"1.5px solid #e5e7f0", borderRadius:16, overflow:"hidden", marginBottom:20 }}>
          <img src={cours.image} alt={cours.title} style={{ width:"100%", height:180, objectFit:"cover", display:"block" }} onError={e => e.target.style.display="none"} />
          <div style={{ padding:"20px 22px" }}>
            <span className={`co-emb-tag ${cours.tagClass?.replace("badge-","eco-") || "eco-cyan"}`}>{cours.tag}</span>
            <h1 style={{ fontSize:18, fontWeight:800, color:"#1e293b", lineHeight:1.3, marginBottom:6 }}>{cours.emoji} {cours.title}</h1>
            <div style={{ display:"flex", gap:12, marginBottom:20, paddingBottom:14, borderBottom:"1px solid #e2e8f0", fontSize:11, color:"#64748b", fontWeight:600 }}>
              <span>📖 {cours.readTime} de lecture</span>
              <span>🎓 Cours de sensibilisation</span>
            </div>
            <div className="co-emb-art" dangerouslySetInnerHTML={{ __html: cours.content
              .replace(/class="co-tip"/g,'class="co-tip-e"')
              .replace(/class="co-danger"/g,'class="co-danger-e"')
              .replace(/class="co-warn"/g,'class="co-tip-e"')
            }} />
            {!allCompleted?.[cours.id] && (
              <button onClick={() => { markFn(cours.id, cours.xp || 0); setView(null); }}
                style={{ marginTop:16, width:"100%", padding:"12px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${isDebutant ? "#f59e0b" : color},${isDebutant ? "#fbbf24" : color+"cc"})`, color:"#fff", fontFamily:"inherit", fontWeight:800, fontSize:14, cursor:"pointer" }}>
                ✅ Cours terminé{cours.xp > 0 ? ` · +${cours.xp} XP` : ""}
              </button>
            )}
            {allCompleted?.[cours.id] && (
              <div style={{ marginTop:12, textAlign:"center", fontSize:12, color:"#059669", fontWeight:700 }}>✓ Cours complété</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const totalCompleted = Object.keys(bonusCompleted || {}).length + Object.keys(debBonusCompleted || {}).length;
  const totalCourses = (bonusCourses?.length || 0) + (debBonusCourses?.length || 0);

  return (
    <div style={{ animation:"fadeUp 0.3s ease both" }}>
      <style>{CO_STYLES}</style>
      <div style={{ marginBottom:20 }}>
        <div style={{ fontSize:"0.6rem", fontWeight:800, color:"#64748b", letterSpacing:".1em", textTransform:"uppercase", marginBottom:6 }}>🎓 Cours Optionnels</div>
        <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:"1rem", color:"#1e293b", marginBottom:4 }}>Approfondis tes connaissances</div>
        <div style={{ fontSize:"0.75rem", color:"#64748b" }}>{totalCompleted}/{totalCourses} cours complétés</div>
      </div>

      {/* Cours du niveau Débutant — toujours accessibles */}
      {debBonusCourses?.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
            <div style={{ height:1, flex:1, background:"rgba(255,180,0,0.25)" }} />
            <span style={{ fontSize:10, fontWeight:700, color:"rgba(255,180,0,0.7)", letterSpacing:"0.08em", textTransform:"uppercase", padding:"2px 10px", borderRadius:99, border:"1px solid rgba(255,180,0,0.3)", background:"rgba(255,180,0,0.08)" }}>🌱 Niveau Débutant</span>
            <div style={{ height:1, flex:1, background:"rgba(255,180,0,0.25)" }} />
          </div>
          <div className="co-emb-grid">
            {debBonusCourses.map(cours => {
              const done = debBonusCompleted?.[cours.id];
              return (
                <div key={cours.id} className="co-emb-card" style={{ position:"relative" }} onClick={() => setView({ id: cours.id, isDebutant: true })}>
                  {done && <div style={{ position:"absolute", top:8, right:8, background:"rgba(52,211,153,0.9)", color:"#ffffff", padding:"2px 8px", borderRadius:99, fontSize:9, fontWeight:700, zIndex:2 }}>✓ LU</div>}
                  <img src={cours.image} alt={cours.title} onError={e => { e.target.style.display="none"; }} />
                  <div style={{ padding:"14px" }}>
                    <span className={`co-emb-tag ${cours.tagClass?.replace("badge-","eco-") || "eco-amber"}`}>{cours.tag}</span>
                    <div style={{ fontSize:13, fontWeight:700, color:"#1e293b", marginBottom:5, lineHeight:1.4 }}>{cours.emoji} {cours.title}</div>
                    <div style={{ fontSize:11, color:"#64748b", lineHeight:1.5 }}>{cours.desc}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"8px 14px", borderTop:"1px solid #e2e8f0", fontSize:10, color:"#94a3b8" }}>
                    <span>📖 {cours.readTime}</span>
                    <span style={{ color:"#fbbf24", fontWeight:700 }}>Lire →</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cours du niveau Intermédiaire — débloqués après quiz final */}
      <div style={{ marginBottom:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
          <div style={{ height:1, flex:1, background:`rgba(124,58,237,0.25)` }} />
          <span style={{ fontSize:10, fontWeight:700, color:"rgba(167,139,250,0.8)", letterSpacing:"0.08em", textTransform:"uppercase", padding:"2px 10px", borderRadius:99, border:"1px solid rgba(167,139,250,0.3)", background:"rgba(167,139,250,0.08)" }}>🚀 Niveau Intermédiaire</span>
          <div style={{ height:1, flex:1, background:`rgba(124,58,237,0.25)` }} />
        </div>
        <div className="co-emb-grid">
          {bonusCourses.map(cours => {
            const done = bonusCompleted?.[cours.id];
            return (
              <div key={cours.id} className="co-emb-card" style={{ position:"relative" }} onClick={() => setView({ id: cours.id, isDebutant: false })}>
                {done && <div style={{ position:"absolute", top:8, right:8, background:"rgba(52,211,153,0.9)", color:"#ffffff", padding:"2px 8px", borderRadius:99, fontSize:9, fontWeight:700, zIndex:2 }}>✓ LU</div>}
                <img src={cours.image} alt={cours.title} onError={e => { e.target.style.display="none"; }} />
                <div style={{ padding:"14px" }}>
                  <span className={`co-emb-tag ${cours.tagClass?.replace("badge-","eco-") || "eco-cyan"}`}>{cours.tag}</span>
                  <div style={{ fontSize:13, fontWeight:700, color:"#1e293b", marginBottom:5, lineHeight:1.4 }}>{cours.emoji} {cours.title}</div>
                  <div style={{ fontSize:11, color:"#64748b", lineHeight:1.5 }}>{cours.desc}</div>
                </div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"8px 14px", borderTop:"1px solid #e2e8f0", fontSize:10, color:"#94a3b8" }}>
                  <span>📖 {cours.readTime}</span>
                  <span style={{ color:"#0891b2", fontWeight:700 }}>Lire →</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AchievementsView({ sessions, completed, finalQuizDone, color }) {
  const badges = [
    { icon: "🌟", title: "Première Session", desc: "Complète ta première session", earned: completed.sessions.has(0) },
    { icon: "🔥", title: "En Feu!", desc: "3 sessions complétées", earned: completed.sessions.size >= 3 },
    { icon: "💎", title: "Toutes les Sessions", desc: "Toutes les sessions validées", earned: sessions.every((_, i) => completed.sessions.has(i)) },
    { icon: "🏆", title: "Quiz Master", desc: "Réussi le quiz final", earned: finalQuizDone },
    { icon: "🎮", title: "Joueur", desc: "Joué à tous les mini-jeux", earned: Object.keys(completed.courses).length >= 4 },
    { icon: "⚡", title: "Vitesse Lumière", desc: "Répondu rapidement au quiz", earned: completed.sessions.size >= 2 },
  ];
  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>
      <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.1rem", color: "#555", marginBottom: 16 }}>🏅 Achievements</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
        {badges.map((b, i) => (
          <div key={i} style={{ background: b.earned ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.5)", borderRadius: 16, padding: "16px", border: `2px solid ${b.earned ? color : "#e0e4f0"}`, opacity: b.earned ? 1 : 0.55, transition: "all 0.3s", animation: `fadeUp 0.4s ease ${0.06 * i}s both` }}>
            <div style={{ fontSize: "2rem", marginBottom: 6, filter: b.earned ? "none" : "grayscale(1)" }}>{b.icon}</div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "0.95rem", color: b.earned ? color : "#bbb", marginBottom: 3 }}>{b.title}</div>
            <div style={{ fontSize: "0.72rem", color: "#aaa" }}>{b.desc}</div>
            {b.earned && <div style={{ marginTop: 6, fontSize: "0.65rem", padding: "2px 8px", borderRadius: 99, background: `${color}20`, color, fontWeight: 700, display: "inline-block" }}>✓ Obtenu!</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function ActiviteView({ sessions, completed, xp, color }) {
  const totalCourses = sessions.reduce((a, s) => a + (s.cours?.length || 0), 0);
  const doneCourses = Object.keys(completed.courses).length;
  // Only count real sessions (not bonus) for progression
  const doneSessions = [...completed.sessions].filter(idx => idx < sessions.length).length;
  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>
      <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.1rem", color: "#555", marginBottom: 16 }}>📊 Activité</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, marginBottom: 16 }}>
        {[
          { label: "Cours complétés", value: `${doneCourses}/${totalCourses}`, icon: "📖", pct: Math.round((doneCourses / (totalCourses || 1)) * 100) },
          { label: "Sessions validées", value: `${doneSessions}/${sessions.length}`, icon: "✅", pct: Math.round((doneSessions / (sessions.length || 1)) * 100) },
          { label: "XP gagnés", value: xp, icon: "⭐", pct: Math.min(Math.round((xp / 500) * 100), 100) },
          { label: "Badges obtenus", value: doneSessions + (doneSessions === sessions.length ? 1 : 0), icon: "🏅", pct: Math.round(((doneSessions + (doneSessions === sessions.length ? 1 : 0)) / ((sessions.length || 1) + 1)) * 100) },
        ].map((s, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.9)", borderRadius: 16, padding: "14px", border: `2px solid ${color}22`, animation: `fadeUp 0.4s ease ${0.06 * i}s both` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: "1.4rem" }}>{s.icon}</span>
              <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.2rem", color }}>{s.value}</span>
            </div>
            <div style={{ height: 6, background: "rgba(0,0,0,0.07)", borderRadius: 99, overflow: "hidden", marginBottom: 5 }}>
              <div style={{ width: `${s.pct}%`, height: "100%", background: `linear-gradient(90deg,${color}88,${color})`, borderRadius: 99, transition: "width 1s ease" }} />
            </div>
            <div style={{ fontSize: "0.68rem", color: "#aaa", fontWeight: 700 }}>{s.label} · {s.pct}%</div>
          </div>
        ))}
      </div>
      <div style={{ background: "rgba(255,255,255,0.9)", borderRadius: 16, padding: "16px", border: `2px solid ${color}22` }}>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.9rem", color: "#555", marginBottom: 12 }}>📈 Progression par session</div>
        {sessions.map((ses, i) => {
          const p = (ses.cours || []).filter(c => completed.courses[`${ses.id}-${c.id}`]).length;
          const total = ses.cours?.length || 1;
          const pct = Math.round((p / total) * 100);
          return (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#555" }}>{ses.emoji} {ses.title}</span>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, color: ses.color }}>{pct}%</span>
              </div>
              <div style={{ height: 8, background: "rgba(0,0,0,0.07)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg,${ses.color}99,${ses.color})`, borderRadius: 99, transition: "width 0.8s ease" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CompetencesView({ sessions, completed }) {
  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>
      <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.1rem", color: "#555", marginBottom: 16 }}>🧠 Compétences Clés</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {sessions.map((ses, i) => {
          const done = (ses.cours || []).filter(c => completed.courses[`${ses.id}-${c.id}`]).length;
          const total = ses.cours?.length || 1;
          const pct = Math.round((done / total) * 100);
          return (
            <div key={i} style={{ background: "rgba(255,255,255,0.9)", borderRadius: 16, padding: "14px 16px", border: `2px solid ${ses.color}33`, animation: `fadeUp 0.4s ease ${0.07 * i}s both` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: `linear-gradient(135deg,${ses.color},${ses.color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>{ses.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#333" }}>{ses.title}</div>
                  <div style={{ fontSize: "0.68rem", color: "#aaa" }}>{done}/{total} cours · {(ses.cours || []).reduce((a, c) => a + (c.xp || 0), 0)} XP</div>
                </div>
                <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.1rem", color: ses.color }}>{pct}%</div>
              </div>
              <div style={{ height: 10, background: "rgba(0,0,0,0.07)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg,${ses.color}88,${ses.color})`, borderRadius: 99, transition: "width 0.8s ease", boxShadow: `0 0 8px ${ses.color}66` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SessionsList({ sessions, completed, onSelect, getProgress }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
      {sessions.map((ses, i) => {
        const isUnlocked = i === 0 || completed.sessions.has(i - 1);
        const isDone = completed.sessions.has(i);
        const p = getProgress(ses);
        return (
          <div key={ses.id} onClick={() => { if (isUnlocked) onSelect(ses.id); }}
            style={{ background: ses.bgColor || "rgba(255,255,255,0.9)", borderRadius: 20, padding: "16px", border: `2px solid ${isDone ? "#10b981" : isUnlocked ? ses.color + "55" : "#e8e8f0"}`, cursor: isUnlocked ? "pointer" : "not-allowed", opacity: isUnlocked ? 1 : 0.45, transition: "transform 0.2s,box-shadow 0.2s", boxShadow: isUnlocked ? `0 4px 16px ${ses.color}20` : "none", animation: `fadeUp 0.4s ease ${0.08 * i}s both`, position: "relative", overflow: "hidden" }}
            onMouseEnter={e => { if (isUnlocked) { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 10px 24px ${ses.color}30`; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = isUnlocked ? `0 4px 16px ${ses.color}20` : "none"; }}>
            <div style={{ position: "absolute", right: -10, bottom: -10, fontSize: "3.5rem", opacity: 0.07 }}>{ses.emoji}</div>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: isDone ? "linear-gradient(135deg,#10b981,#34d399)" : isUnlocked ? `linear-gradient(135deg,${ses.color},${ses.color}bb)` : "#ddd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", marginBottom: 10, boxShadow: `0 4px 10px ${ses.color}44` }}>{isDone ? "🏆" : isUnlocked ? ses.emoji : "🔒"}</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.95rem", color: isUnlocked ? ses.color : "#ccc", marginBottom: 4 }}>{ses.title}</div>
            <div style={{ height: 6, background: "rgba(0,0,0,0.08)", borderRadius: 99, overflow: "hidden", marginBottom: 5 }}>
              <div style={{ width: `${p.total > 0 ? (p.done / p.total) * 100 : 0}%`, height: "100%", background: `linear-gradient(90deg,${ses.color}99,${ses.color})`, borderRadius: 99, transition: "width 0.5s" }} />
            </div>
            <div style={{ fontSize: "0.68rem", color: ses.color, fontWeight: 700 }}>{p.done}/{p.total} cours {isDone && "✓"}</div>
          </div>
        );
      })}
    </div>
  );
}

function LoadingScreen({ color }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: "50%", border: `4px solid ${color}33`, borderTopColor: color, animation: "spin 0.8s linear infinite" }} />
      <div style={{ fontFamily: "'Fredoka One',cursive", color, fontSize: "1rem" }}>Chargement...</div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// THEME — Intermédiaire 🚀 (violet)
// ══════════════════════════════════════════════════════════════
const THEME = {
  id: "intermediaire", label: "Intermédiaire 🚀", mascot: "🦊",
  nextLevel: "expert",
  color: "#7c3aed",
  grad: "linear-gradient(135deg,#5b21b6 0%,#7c3aed 50%,#a78bfa 100%)",
  sidebar: "linear-gradient(180deg,#3b0764 0%,#5b21b6 30%,#7c3aed 65%,#a78bfa 100%)",
  bg: "linear-gradient(135deg,#f5f0ff 0%,#ede9fe 50%,#ddd6fe 100%)",
};

// Cours bonus — statiques (contenu pédagogique autonome)

const DEBUTANT_BONUS_COURSES = [
  {
    id: "deb_b0", emoji: "📱", tag: "Mon téléphone", tagClass: "badge-amber",
    title: "Mon téléphone et mes secrets", readTime: "4 min", xp: 0,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=phone&backgroundColor=ffcce0&size=200",
    desc: "Ton téléphone contient des informations personnelles. Apprends à le garder secret !",
    content: `<h2>🐣 Qu'est-ce qui est personnel sur ton téléphone ?</h2><p>Ton téléphone contient des informations très importantes : <strong>tes photos</strong>, <strong>ton adresse</strong> et <strong>le nom de ton école</strong>. Ces informations s'appellent des <strong>informations personnelles</strong>.</p><div class="co-danger-e"><p>🚨 <strong>Règle d'or :</strong> Ne partage JAMAIS tes photos, ton adresse ou le nom de ton école avec quelqu'un que tu ne connais pas dans la vraie vie !</p></div><h2>🤔 Pourquoi c'est important ?</h2><p>Imagine que tu donnes ta clé de maison à un inconnu dans la rue. C'est pareil si tu partages tes informations personnelles en ligne ! Ces informations permettent aux gens de te retrouver.</p><div class="co-tip-e"><p>💡 <strong>Conseil de super-héros :</strong> Demande toujours à un adulte de confiance avant de partager quoi que ce soit sur ton téléphone !</p></div>`
  },
  {
    id: "deb_b1", emoji: "🌐", tag: "Internet", tagClass: "badge-cyan",
    title: "Internet n'est pas toujours vrai", readTime: "4 min", xp: 0,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=internet&backgroundColor=dbeafe&size=200",
    desc: "Certaines vidéos et informations sur internet sont fausses. Apprenons à reconnaître les vraies !",
    content: `<h2>🌈 Internet : une grande bibliothèque... mais attention !</h2><p>Internet est comme une immense bibliothèque. Mais il y a des informations <strong>vraies</strong> et des informations <strong>fausses</strong> !</p><div class="co-danger-e"><p>🚨 <strong>Attention :</strong> Certaines vidéos montrent des choses qui semblent vraies mais qui sont en réalité des trucages ou des mensonges !</p></div><h2>🕵️ Comment reconnaître une fausse information ?</h2><ul><li>Est-ce que d'autres sites disent la même chose ?</li><li>Est-ce que l'image semble bizarre ?</li><li>Est-ce que ça semble trop incroyable ?</li></ul><div class="co-tip-e"><p>💡 <strong>La règle magique :</strong> Si tu doutes, demande à un adulte de confiance !</p></div>`
  },
  {
    id: "deb_b2", emoji: "🦹", tag: "Inconnus en ligne", tagClass: "badge-red",
    title: "Les inconnus en ligne", readTime: "5 min", xp: 0,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=stranger&backgroundColor=fee2e2&size=200",
    desc: "Les gens peuvent mentir sur leur identité en ligne. Ne parle jamais à des inconnus !",
    content: `<h2>🎭 Sur internet, on ne voit pas le vrai visage des gens</h2><p>Sur internet, n'importe qui peut <strong>prétendre être quelqu'un qu'il n'est pas</strong>. Un adulte peut se faire passer pour un enfant de ton âge !</p><div class="co-danger-e"><p>🚨 <strong>Danger :</strong> Quelqu'un que tu n'as jamais rencontré dans la vraie vie est un <strong>INCONNU</strong>. Ne lui fais pas confiance !</p></div><h2>🚫 Ce qu'il ne faut JAMAIS faire</h2><ul><li>Ne donne jamais ton adresse ou ton numéro de téléphone</li><li>N'envoie jamais tes photos</li><li>Ne lui dis jamais où tu vas à l'école</li></ul><div class="co-tip-e"><p>💡 Si quelque chose te semble bizarre, dis-le immédiatement à un adulte de confiance !</p></div>`
  },
  {
    id: "deb_b3", emoji: "😊", tag: "Gentillesse", tagClass: "badge-green",
    title: "Être gentil en ligne", readTime: "4 min", xp: 0,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=kindness&backgroundColor=d1fae5&size=200",
    desc: "Les mots peuvent blesser même derrière un écran. Sois toujours respectueux en ligne !",
    content: `<h2>💬 Les mots ont du pouvoir, même sur internet</h2><p>Quand tu parles à quelqu'un en ligne, il <strong>ressent vraiment ce que tu lui dis</strong>. Un message méchant peut faire autant de mal qu'une parole blessante dans la vraie vie.</p><div class="co-danger-e"><p>🚨 <strong>C'est du cyberharcèlement :</strong> Envoyer des messages méchants répétés à quelqu'un sur internet.</p></div><h2>🌟 Les règles du bon comportement en ligne</h2><ul><li>Écris des messages comme si la personne était juste devant toi</li><li>Ne partage jamais les photos des autres sans leur permission</li><li>Si tu vois quelqu'un être méchant, dis-le à un adulte</li></ul><div class="co-tip-e"><p>💡 <strong>Le test du miroir :</strong> Avant d'envoyer un message, demande-toi : "Est-ce que j'aimerais que quelqu'un me dise ça ?"</p></div>`
  },
];

const BONUS_COURSES = [
  {
    id: "b0", emoji: "🖼️", tag: "Réputation", tagClass: "badge-cyan",
    title: "Ce que tu publies reste", readTime: "6 min", xp: 45,
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=publish&backgroundColor=dbeafe&size=200",
    desc: "Même supprimé, un contenu peut être enregistré. Réfléchis avant de publier !",
    content: `<h2>📸 Internet a une mémoire éternelle</h2><p>Quand tu publies quelque chose en ligne — une photo, un commentaire, une vidéo — tu ne peux jamais être sûr qu'il disparaît vraiment. Même si tu l'effaces, <strong>quelqu'un a peut-être déjà fait une capture d'écran ou enregistré le contenu</strong>.</p><div class="co-danger-e"><p>🚨 <strong>Alerte :</strong> Des études montrent que du contenu "supprimé" peut rester accessible sur des serveurs, dans des caches ou via des outils de sauvegarde pendant des années.</p></div><h2>🤔 Pourquoi ça compte ?</h2><p>Un recruteur, un professeur ou tes parents pourraient voir ce que tu publies aujourd'hui — même dans plusieurs années. Ta réputation numérique se construit dès maintenant !</p><h2>✅ La règle des 3 questions</h2><ul><li>Est-ce que je serais à l'aise si mes parents voyaient ça ?</li><li>Est-ce que ça pourrait blesser quelqu'un ?</li><li>Est-ce que je serai encore fier de ça dans 5 ans ?</li></ul><div class="co-tip-e"><p>💡 <strong>Conseil :</strong> Pense toujours avant de publier. Une seconde de réflexion peut t'éviter beaucoup de problèmes !</p></div>`
  },
  {
    id: "b1", emoji: "🤳", tag: "Réseaux sociaux", tagClass: "badge-violet",
    title: "Les apparences sur les réseaux", readTime: "6 min", xp: 40,
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=social&backgroundColor=ede9fe&size=200",
    desc: "Les gens montrent seulement leur meilleur côté. Ne te compare pas !",
    content: `<h2>🎬 La vie parfaite... ou presque</h2><p>Sur Instagram, TikTok ou Snapchat, tout le monde semble heureux, beau et populaire. Mais ce que tu vois, c'est <strong>uniquement les meilleurs moments</strong>, soigneusement sélectionnés et souvent modifiés avec des filtres.</p><div class="co-danger-e"><p>⚠️ <strong>La réalité :</strong> Personne ne publie ses mauvaises journées, ses échecs ou ses moments tristes. Ce que tu vois n'est qu'une vitrine, pas la vraie vie !</p></div><h2>🧠 L'impact sur ta santé mentale</h2><p>Se comparer constamment aux autres en ligne peut mener à :</p><ul><li>Une mauvaise image de soi</li><li>De l'anxiété sociale</li><li>Un sentiment d'être "moins bien que les autres"</li></ul><h2>💪 Comment rester zen ?</h2><ul><li>Limite ton temps sur les réseaux sociaux</li><li>Rappelle-toi que c'est une version filtrée de la réalité</li><li>Suis des comptes positifs et inspirants</li><li>Parle de tes sentiments à quelqu'un de confiance</li></ul><div class="co-tip-e"><p>💡 Tu es unique et ta valeur ne se mesure pas en likes ou en followers !</p></div>`
  },
  {
    id: "b2", emoji: "🎣", tag: "Arnaques", tagClass: "badge-red",
    title: "Les arnaques du quotidien", readTime: "7 min", xp: 45,
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=scam&backgroundColor=fee2e2&size=200",
    desc: "Messages et liens faux existent partout. Ne partage jamais tes informations personnelles !",
    content: `<h2>🎭 Les arnaqueurs sont partout en ligne</h2><p>Les arnaqueurs inventent des histoires convaincantes pour te tromper et obtenir tes informations personnelles ou de l'argent. Ces arnaques s'appellent des <strong>tentatives de phishing</strong>.</p><div class="co-danger-e"><p>🚨 <strong>Exemples d'arnaques courantes :</strong> "Tu as gagné un iPhone !", "Clique ici pour débloquer ton compte", "Tes amis t'ont envoyé un cadeau surprise"...</p></div><h2>🕵️ Comment reconnaître une arnaque ?</h2><ol><li><strong>C'est trop beau pour être vrai :</strong> Personne ne donne rien pour rien</li><li><strong>On te demande des informations personnelles :</strong> mot de passe, numéro de carte...</li><li><strong>Il y a une urgence artificielle :</strong> "Agis maintenant ou tu perdras tout !"</li><li><strong>Le lien semble bizarre :</strong> survole-le sans cliquer pour voir la vraie adresse</li></ol><h2>🛡️ Les règles de protection</h2><ul><li>Ne partage JAMAIS tes mots de passe, même avec tes amis</li><li>Demande à un adulte avant de cliquer sur un lien suspect</li><li>Si tu reçois un message bizarre d'un ami, appelle-le directement pour vérifier</li></ul><div class="co-tip-e"><p>💡 En cas de doute, mieux vaut ne pas cliquer. Un vrai service peut attendre !</p></div>`
  },
  {
    id: "b3", emoji: "⏱️", tag: "Bien-être numérique", tagClass: "badge-green",
    title: "Gérer son temps d'écran", readTime: "5 min", xp: 40,
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=screentime&backgroundColor=d1fae5&size=200",
    desc: "Trop d'écran peut affecter le sommeil et les études. Prends des pauses !",
    content: `<h2>📱 Combien de temps passes-tu sur tes écrans ?</h2><p>Les écrans font partie de notre vie, mais en consommer trop peut avoir des effets négatifs sur ta santé, ton sommeil et tes résultats scolaires. L'objectif n'est pas d'arrêter les écrans, mais de les utiliser <strong>intelligemment</strong>.</p><div class="co-danger-e"><p>⚠️ <strong>Les effets d'un trop plein d'écrans :</strong> Difficultés à s'endormir, manque de concentration en classe, moins de temps pour les activités physiques et les amis...</p></div><h2>🧠 Comment les écrans impactent ton cerveau</h2><p>Les réseaux sociaux et les jeux vidéo sont conçus pour être <strong>addictifs</strong>. Chaque notification déclenche une petite dose de dopamine dans ton cerveau — c'est pourquoi c'est si difficile de s'arrêter !</p><h2>✅ Des habitudes saines à adopter</h2><ul><li>Éteins les écrans 1 heure avant de dormir</li><li>Ne regarde pas ton téléphone pendant les repas</li><li>Définis des plages horaires pour les réseaux sociaux</li><li>Utilise le mode "Ne pas déranger" pendant les devoirs</li></ul><div class="co-tip-e"><p>💡 <strong>Astuce :</strong> Active le bilan d'utilisation sur ton téléphone pour savoir combien de temps tu passes réellement sur chaque application. Tu pourrais être surpris !</p></div>`
  },
];

// ══════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ══════════════════════════════════════════════════════════════
export default function DashboardEnfantIntermediaire() {
  const routerNavigate = useNavigate();
  const tokenUser = getUserFromToken();

  // ── Profil ───────────────────────────────────────────────────
  const [userId, setUserId] = useState(null);

  // ── Recommandations IA (une seule fois par niveau) ──────────────
  const {
    recommendations: recoData,
    loading: recoLoading,
    showModal: showRecoModal,
    triggerRecommendation,
    consultRecommendation,
    closeModal: closeRecoModal,
  } = useRecommendationOnce({ userId, role: 'ENFANT', level: 'INTERMEDIAIRE' });
  const [profile, setProfile] = useState({
    prenom: tokenUser?.prenom || tokenUser?.name || "",
    nom: tokenUser?.nom || tokenUser?.family_name || "",
    email: tokenUser?.email || "",
    age: tokenUser?.age != null ? tokenUser.age : "",
    profession: tokenUser?.profession || "",
  });

  // ── Données BDD ───────────────────────────────────────────────
  const [sessions, setSessions] = useState([]);
  const [finalQuizQuestions, setFinalQuizQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Progression (persistée localStorage, clé liée à l'utilisateur) ──
  // La clé inclut le tokenUser.id pour éviter que deux utilisateurs partagent les mêmes données
  const tokenUserId = tokenUser?.id || tokenUser?.sub || tokenUser?.userId || null;
  const STORAGE_KEY = tokenUserId
    ? `cyberkids_intermediaire_progress_${tokenUserId}`
    : "cyberkids_intermediaire_progress_guest";
  const CACHE_VERSION = "v3"; // v3 = clé par utilisateur

  // Nettoyer les anciennes clés globales (migration v2 → v3)
  React.useEffect(() => {
    try { localStorage.removeItem("cyberkids_intermediaire_progress"); } catch {}
  }, []);

  const loadProgress = () => {
    // Toujours démarrer vide — la BDD est la seule source de vérité
    localStorage.removeItem(STORAGE_KEY);
    return { sessions: new Set(), courses: {} };
  };
  const [completed, setCompleted] = useState(loadProgress);
  const [xp, setXp] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [badgePop, setBadgePop] = useState(null);
  const [bonusUnlocked, setBonusUnlocked] = useState(false);
  // levelUpUnlocked : initialisé à false, la BDD est la seule source de vérité
  const [levelUpUnlocked, setLevelUpUnlocked] = useState(false);
  const [activeBonusCourse, setActiveBonusCourse] = useState(null);
  const [bonusCompleted, setBonusCompleted] = useState({});
  // Cours optionnels du niveau précédent (DEBUTANT) — toujours accessibles
  const [debBonusCompleted, setDebBonusCompleted] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cyberkids_debutant_bonus_read') || '{}'); } catch { return {}; }
  });
  useEffect(() => {
    try { localStorage.setItem('cyberkids_debutant_bonus_read', JSON.stringify(debBonusCompleted)); } catch {}
  }, [debBonusCompleted]);
  const [finalQuizDone, setFinalQuizDone] = useState(false);
  const [finalQuizScore, setFinalQuizScore] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showFinalQuiz, setShowFinalQuiz] = useState(false);

  // Sauvegarder la progression à chaque changement (après toutes les déclarations useState)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      _v: CACHE_VERSION,
      sessions: [...completed.sessions], courses: completed.courses, xp,
      bonusCompleted, bonusUnlocked, finalQuizDone, finalQuizScore, levelUpUnlocked,
    }));
  }, [completed, xp, bonusCompleted, bonusUnlocked, finalQuizDone, finalQuizScore, levelUpUnlocked]);

  // ── Navigation ────────────────────────────────────────────────
  const [activeView, setActiveView] = useState("dashboard");
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [subView, setSubView] = useState("home");

  // ── Navbar ────────────────────────────────────────────────────
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // ── Notifications depuis la BDD (polling 30s automatique) ────
  const { notifications: apiNotifs, unreadCount: apiUnread, addNotification, markAllRead, markRead: markOneRead } = useNotifications();
  const unreadCount = apiUnread;

  useEffect(() => {
    const close = () => { setShowNotifications(false); setShowProfileDropdown(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  // ══════════════════════════════════════════════════════════════
  // CHARGEMENT DONNÉES BDD
  // ══════════════════════════════════════════════════════════════

  // 1. Profil utilisateur
  useEffect(() => {
    api.get("/api/users/me")
      .then(async res => {
        const d = res.data;
        if (d?.id != null) {
          setUserId(d.id);

          // ── Sécurité multi-utilisateur : si l'userId BDD diffère du tokenUserId,
          // vider tous les états locaux avant de charger la progression BDD ──
          if (tokenUserId && String(d.id) !== String(tokenUserId)) {
            setCompleted({ sessions: new Set(), courses: {} });
            setXp(0);
            setBonusCompleted({});
            setBonusUnlocked(false);
            setFinalQuizDone(false);
            setFinalQuizScore(null);
            setLevelUpUnlocked(false);
            // Supprimer les clés localStorage de l'ancien utilisateur
            try { localStorage.removeItem(STORAGE_KEY); } catch {}
          }

          await loadProgressionFromDB(d.id);
        }
        const lsPrenom = localStorage.getItem('userPrenom') || "";
        const lsNom    = localStorage.getItem('userNom')    || "";
        setProfile(p => ({
          ...p,
          prenom: d.prenom || d.firstName || lsPrenom || p.prenom || "",
          nom:    d.nom    || d.lastName  || lsNom    || p.nom    || "",
          email: d.email || p.email || "",
          age: d.age != null ? d.age : (p.age || ""),
          profession: d.profession || p.profession || "",
        }));
      })
      .catch(err => console.warn("Profil non chargé:", err.message));
  }, []);

  // 2. Sessions ENFANT INTERMEDIAIRE + quiz final
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        // Sessions complètes ENFANT / INTERMEDIAIRE
        const res = await api.get("/api/sessions?niveau=INTERMEDIAIRE&profil=ENFANT");
        const raw = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.content) ? res.data.content : [];

        const enriched = raw
          .sort((a, b) => (a.ordre || 0) - (b.ordre || 0))
          .map((s, i) => ({
            ...s,
            cours: Array.isArray(s.cours)
              ? s.cours.sort((a, b) => (a.ordre || 0) - (b.ordre || 0))
              : [],
            ...SESSION_THEMES[i % SESSION_THEMES.length],
          }));

        setSessions(enriched);

        // ── Charger la progression depuis les tables existantes ──
        try {
          const progRes = await api.get("/api/sessions/my");
          const d = progRes.data || {};

          // Note: enrolledSessionIds = sessions auxquelles l'enfant est inscrit,
          // PAS les sessions complétées. La complétion réelle est chargée via
          // /api/progression/INTERMEDIAIRE (loadProgressionFromDB).

          const completedCoursIds = d.completedCoursIds || [];
          if (completedCoursIds.length > 0) {
            const coursMap = {};
            enriched.forEach(ses => {
              (ses.cours || []).forEach(c => {
                if (completedCoursIds.includes(c.id))
                  coursMap[ses.id + "-" + c.id] = true;
              });
            });
            if (Object.keys(coursMap).length > 0)
              setCompleted(p => ({ ...p, courses: { ...p.courses, ...coursMap } }));
          }

          if (d.xp > 0) setXp(prev => Math.max(prev, d.xp));

          if (d.finalQuiz && d.finalQuiz.done) {
            setFinalQuizDone(true);
            setBonusUnlocked(true);
            if (d.finalQuiz.score > 0)
              setFinalQuizScore(prev => prev || { score: d.finalQuiz.score, total: 100 });
          }

        } catch (e) {
          console.warn("Progression non chargée:", e.message);
        }

        // Quiz final — agrégation de 15 questions depuis TOUS les quiz FINAL des sessions
        if (enriched.length > 0) {
          try {
            const allFinalQuestions = [];
            for (const ses of enriched) {
              try {
                const quizzesRes = await api.get(`/api/quizzes?sessionId=${ses.id}`);
                const allQuizzes = Array.isArray(quizzesRes.data) ? quizzesRes.data : [];
                const finalQuiz = allQuizzes.find(q => q.type === "FINAL");
                if (finalQuiz?.id) {
                  let qs = finalQuiz.questions || [];
                  if (qs.length === 0) {
                    const fqRes = await api.get(`/api/questions/dto?quizId=${finalQuiz.id}`);
                    qs = Array.isArray(fqRes.data) ? fqRes.data : [];
                  }
                  allFinalQuestions.push(...qs);
                }
              } catch { /* ignorer les erreurs par session */ }
            }
            // Mélanger et sélectionner 15 questions max
            const shuffled = allFinalQuestions.sort(() => Math.random() - 0.5);
            setFinalQuizQuestions(shuffled.slice(0, 15));
          } catch (e) {
            console.warn("Quiz final non chargé:", e.message);
          }
        }
      } catch (err) {
        console.error("Erreur chargement sessions:", err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ══════════════════════════════════════════════════════════════
  // SAUVEGARDE BDD
  // ══════════════════════════════════════════════════════════════


  // ── SAUVEGARDE PROGRESSION EN BDD ─────────────────────────
  const saveProgressionToDB = async (overrides = {}) => {
    if (!userId) return;
    try {
      const payload = {
        completedSessions: [...completed.sessions],
        courses:           completed.courses,
        bonusCompleted:    bonusCompleted,
        bonusUnlocked:     bonusUnlocked,
        xp:                xp,
        finalQuizDone:     finalQuizDone,
        finalQuizScore:    finalQuizScore?.score || 0,
        finalQuizTotal:    finalQuizScore?.total || 0,
        levelUpUnlocked:   levelUpUnlocked,
        ...overrides,
      };
      await api.post("/api/progression/INTERMEDIAIRE", payload);
    } catch (e) { console.warn("Progression non sauvegardée:", e.message); }
  };

  const loadProgressionFromDB = async (uid) => {
    try {
      const res = await api.get("/api/progression/INTERMEDIAIRE");
      const d = res.data;
      if (!d || Object.keys(d).length === 0) return;

      // Sessions complétées (tableau d'indices stockés par saveProgressionToDB)
      const sessArr = Array.isArray(d.completedSessions) ? d.completedSessions : [];
      if (sessArr.length > 0)
        setCompleted(p => ({ ...p, sessions: new Set([...p.sessions, ...sessArr]) }));

      // Cours complétés (objet clé→booléen)
      const courses = (d.courses && typeof d.courses === 'object') ? d.courses : {};
      if (Object.keys(courses).length > 0)
        setCompleted(p => ({ ...p, courses: { ...p.courses, ...courses } }));

      // XP (prendre le max pour ne jamais régresser)
      if (d.xp > 0) setXp(prev => Math.max(prev, d.xp));

      // Bonus (fusionner, jamais écraser)
      if (d.bonusCompleted && typeof d.bonusCompleted === 'object') {
        setBonusCompleted(prev => ({ ...d.bonusCompleted, ...prev }));
      }
      if (d.bonusUnlocked) setBonusUnlocked(true);

      // Quiz final (ne jamais passer de true à false)
      if (d.finalQuizDone) {
        setFinalQuizDone(true);
        if (d.finalQuizScore > 0)
          setFinalQuizScore(prev => prev || { score: d.finalQuizScore, total: d.finalQuizTotal || 0 });
        setBonusUnlocked(true);
      }

      // Level up
      if (d.levelUpUnlocked) setLevelUpUnlocked(true);

    } catch (e) { console.warn("Chargement progression BDD:", e.message); }

  };

  const enrollInSession = async (backendSessionId) => {
    if (!userId || !backendSessionId) return;
    try { await api.post(`/api/sessions/${backendSessionId}/enroll`, { userId }); } catch (e) { /* optionnel */ }
  };

  const saveUserAnswer = async ({ questionId, selectedOptionId, isCorrect, competenceTag }) => {
    if (!userId || !questionId) return;
    try {
      await api.post("/api/user-answers", {
        user: { id: userId },
        question: { id: questionId },
        selectedOption: String(selectedOptionId),
        isCorrect,
        competenceType: competenceTag || null,
        dateAnswered: new Date().toISOString(),
      });
    } catch (e) { console.warn("UserAnswer non sauvegardé:", e.message); }
  };

  const submitSessionQuiz = async (sessionId, answersObj) => {
    if (!userId || !answersObj) return;
    try {
      const payload = Object.values(answersObj).map(a => ({ questionId: a.questionId, answerOption: a.optionId }));
      await api.post(`/api/learning/general-quiz/${sessionId}/submit?userId=${userId}`, payload);
    } catch (e) { console.warn("Quiz session non soumis:", e.message); }
  };

  const submitFinalQuiz = async (answersObj) => {
    if (!userId || !answersObj) return;
    try {
      // Sauvegarder chaque réponse dans user_answers
      const savePromises = Object.values(answersObj).map(a =>
        api.post("/api/sessions/pro/save-answer", {
          questionId:     a.questionId,
          selectedOption: a.optionId ? String(a.optionId) : "",
          isCorrect:      a.isCorrect ?? false,
          competenceType: a.competenceType || "quiz-final-intermediaire",
        }).catch(() => {})
      );
      await Promise.all(savePromises);

      const payload = Object.values(answersObj).map(a => ({ questionId: a.questionId, answerOption: a.optionId }));
      const lastSession = sessions[sessions.length - 1];
      if (lastSession?.id) {
        await api.post(`/api/learning/general-quiz/${lastSession.id}/submit?userId=${userId}&isFinal=true`, payload);
      }
    } catch (e) { console.warn("Quiz final non soumis:", e.message); }
  };

  const updateUserLevel = async (niveau) => {
    try { await api.post("/api/users/level", { niveau }); }
    catch (e) { console.warn("Niveau non mis à jour:", e.message); }
  };

  // ══════════════════════════════════════════════════════════════
  // LOGIQUE PROGRESSION
  // ══════════════════════════════════════════════════════════════

  const totalXP = sessions.reduce((s, ses) => s + (ses.cours || []).reduce((a, c) => a + (c.xp || 0), 0), 0);
  const allSessionsDone = sessions.length > 0 && sessions.every((_, i) => completed.sessions.has(i));

  // ── Fusion notifs statiques (progression) + notifs API (admin/gameplay) ──
  const notifications = useMemo(() => {
    const staticNotifs = [
      { id: "s0", icon: "🛡️", text: `Bienvenue sur CyberSafe Academy${profile?.prenom ? ", " + profile.prenom : ""} !`, time: "Maintenant", read: true },
      { id: "s1", icon: "⭐", text: "Commence ta première session !", time: "Il y a 1 min", read: true, cond: completed.sessions.size === 0 },
      { id: "s2", icon: "🏅", text: "Session terminée — Félicitations !", time: "Il y a 2 min", read: true, cond: completed.sessions.size >= 1 },
      { id: "s3", icon: "🔓", text: "Nouvelle session disponible !", time: "Il y a 5 min", read: true, cond: completed.sessions.size >= 1 },
      { id: "s4", icon: "⚡", text: "Quiz Final disponible — Valide ton niveau !", time: "Il y a 1 min", read: true, cond: allSessionsDone && !finalQuizDone },
      { id: "s5", icon: "🏆", text: "Quiz Final complété — Passe au niveau Expert !", time: "Il y a 1 min", read: true, cond: finalQuizDone },
    ].filter(n => n.cond !== false);
    return [...apiNotifs, ...staticNotifs];
  }, [apiNotifs, profile?.prenom, completed.sessions.size, allSessionsDone, finalQuizDone]);
  const activeSession = sessions.find(s => s.id === activeSessionId);
  const activeCourse = activeSession?.cours?.find(c => c.id === activeCourseId);
  // ✅ FIX : progression basée sur les sessions dont tous les cours sont complétés
  const sessionsWithAllCoursesDone = sessions.filter(ses =>
    (ses.cours || []).length > 0 &&
    (ses.cours || []).every(c => completed.courses[`${ses.id}-${c.id}`])
  ).length;
  const progress = sessions.length > 0 ? Math.round((sessionsWithAllCoursesDone / sessions.length) * 100) : 0;

  const boom = () => { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 3000); };

  const getProgress = (ses) => ({
    done: (ses.cours || []).filter(c => completed.courses[`${ses.id}-${c.id}`]).length,
    total: ses.cours?.length || 0,
  });

  const completeSession = async (sid) => {
    const idx = sessions.findIndex(s => s.id === sid);
    if (idx === -1) return;
    setCompleted(p => ({ ...p, sessions: new Set(p.sessions).add(idx) }));
    boom();
    setBadgePop(sessions[idx]);
    setTimeout(() => setBadgePop(null), 3000);
    addNotification("Session terminée! Bravo!", "🏅");
    if (userId) {
      const newSessions = [...new Set([...completed.sessions, idx])];
      api.post("/api/progression/INTERMEDIAIRE", {
        completedSessions: newSessions,
        courses:           completed.courses,
        bonusCompleted,
        bonusUnlocked,
        xp,
        finalQuizDone,
        finalQuizScore:    finalQuizScore?.score || 0,
        finalQuizTotal:    finalQuizScore?.total || 0,
        levelUpUnlocked,
      }).catch(e => console.warn("Save session:", e.message));
    }
    // Enroller dans la session en BDD (user_sessions) pour que le backend
    // puisse vérifier les sessions complétées avant d'autoriser la montée de niveau
    await enrollInSession(sid);
    // Auto-open next session if available
    const nextSession = sessions[idx + 1];
    if (nextSession) {
      setTimeout(() => {
        setSubView("home");
        setActiveSessionId(nextSession.id);
      }, 1200);
    } else {
      setSubView("home"); setActiveSessionId(null);
    }
  };

  const completeCourse = (sessionId, courseId, xpGain) => {
    const newCourses = { ...completed.courses, [`${sessionId}-${courseId}`]: true };
    const newXp = xp + xpGain;
    setCompleted(p => ({ ...p, courses: newCourses }));
    setXp(newXp);
    addNotification(`+${xpGain} XP gagnés!`, "⭐");
    // Sauvegarder cours + XP en BDD
    if (userId) {
      api.post("/api/progression/INTERMEDIAIRE", {
        completedSessions: [...completed.sessions],
        courses:           newCourses,
        bonusCompleted,
        bonusUnlocked,
        xp:                newXp,
        finalQuizDone,
        finalQuizScore:    finalQuizScore?.score || 0,
        finalQuizTotal:    finalQuizScore?.total || 0,
        levelUpUnlocked,
      }).catch(e => console.warn("Save course xp:", e.message));
    }
  };

  const handleFinalQuiz = async (score, total, answersObj) => {
    const passed = total > 0 && (score / total) >= 0.7;

    // ── Générer la recommandation IA une seule fois (1ère tentative uniquement) ──
    // On attend la fin de la génération AVANT le return (quel que soit le score)
    if (!finalQuizDone) await triggerRecommendation();

    if (!passed) return; // Le quiz affiche "Réessayer" — on ne valide pas le niveau

    setFinalQuizScore({ score, total });
    setFinalQuizDone(true);
    setBonusUnlocked(true);
    setLevelUpUnlocked(true);
    setShowFinalQuiz(false);
    await submitFinalQuiz(answersObj);

    addNotification("Niveau suivant débloqué!", "🚀");

    if (userId) {
      try {
        await api.post("/api/scores", {
          user: { id: userId },
          score: Math.round((score / total) * 100),
          label: "Quiz Final Niveau INTERMEDIAIRE",
          datePassage: new Date().toISOString(),
        });
      } catch (e) { console.warn("Labeled score non sauvegardé:", e.message); }
    }

    await updateUserLevel("EXPERT");

    // ── Enregistrer les XP du niveau Intermédiaire dans User.nbXp ─────
    if (userId && xp > 0) {
      try {
        await api.post("/api/users/xp", { xp, niveau: "INTERMEDIAIRE" });
      } catch(e) { console.warn("Save XP INTERMEDIAIRE:", e.message); }
    }

    if (userId) {
      try {
        await api.post("/api/progression/INTERMEDIAIRE", {
          completedSessions: [...completed.sessions],
          courses:           completed.courses,
          bonusCompleted,
          bonusUnlocked:     true,
          xp,
          finalQuizDone:     true,
          finalQuizScore:    score,
          finalQuizTotal:    total,
          levelUpUnlocked:   true,
        });
      } catch(e) { console.warn("Save final quiz:", e.message); }
    }
    boom();
  };

  const navigate = (id) => { setActiveView(id); setActiveSessionId(null); setSubView("home"); setShowFinalQuiz(false); };

  const selectSession = (id) => {
    setActiveSessionId(id);
    setSubView("home");
    setActiveView("dashboard");
    setShowFinalQuiz(false);
    // Note: enroll is NOT called here — opening a session ≠ completing it
    // enroll is only called in completeSession (after quiz passed)
  };

  const openProfile = () => {
    api.get("/api/users/me").then(res => {
      const d = res.data;
      setProfile(p => ({ ...p,
        prenom: d.prenom || p.prenom || "",
        nom: d.nom || p.nom || "",
        email: d.email || p.email || "",
        age: d.age != null ? d.age : (p.age || ""),
      }));
    }).catch(() => {}).finally(() => setShowProfile(true));
  };

  const onProfileSave = (updated) => {
    setProfile(updated);
    if (!userId) return;
    api.put(`/api/users/${userId}`, {
      prenom: updated?.prenom ?? "",
      nom: updated?.nom ?? "",
      email: updated?.email ?? "",
      age: updated?.age ? parseInt(updated.age) : null,
    }).catch(err => console.warn("Profil non sauvegardé:", err.message));
  };

  const onLogout = () => { localStorage.removeItem("accessToken"); localStorage.removeItem("userLevel"); routerNavigate("/"); };
  const onLevelUp = async () => {
    try {
      // Verify with backend that level upgrade is legitimate before navigating
      await updateUserLevel("EXPERT");
      localStorage.setItem("userLevel", "expert");
      try {
        const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...d, hasLeveledUp: true }));
      } catch {}
      routerNavigate("/DashboardEnfantExpert");
    } catch (err) {
      console.error("[onLevelUp] Backend rejected level upgrade:", err);
      // Do not navigate — backend validation failed
    }
  };

  const navLabel = () => {
    if (showFinalQuiz) return "🏆 Quiz Final";
    if (subView === "bonuscourse" && activeBonusCourse) return `✨ ${activeBonusCourse.title}`;
    if (subView === "course" && activeCourse) return activeCourse.title;
    if (subView === "quiz") return `🎯 Quiz — ${activeSession?.title}`;
    if (activeSession) return activeSession.title;
    return { dashboard: "🏠 Dashboard", sessions: "📚 Sessions", modules: "📖 Cours Optionnels", competences: "🧠 Compétences", achievements: "🏅 Achievements", activite: "📊 Activité" }[activeView] || "🏠 Dashboard";
  };

  const canGoBack = showFinalQuiz || (activeSessionId !== null) || (subView !== "home");

  // ══════════════════════════════════════════════════════════════
  // RENDU
  // ══════════════════════════════════════════════════════════════
  const renderContent = () => {
    if (loading) return <LoadingScreen color={THEME.color} />;

    // Quiz Final
    if (showFinalQuiz) return (
      <div style={{ maxWidth: 600, margin: "0 auto", animation: "fadeUp 0.4s ease both" }}>
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 22, padding: "22px", border: `3px solid ${THEME.color}44`, boxShadow: `0 8px 30px ${THEME.color}22` }}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: "3rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>🏆</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.4rem", color: THEME.color, marginBottom: 6 }}>Quiz Final — Niveau Intermédiaire!</div>
            <div style={{ fontSize: "0.8rem", color: "#aaa" }}>
              {finalQuizQuestions.length > 0 ? `${finalQuizQuestions.length} questions` : "Chargement..."} · 45s/question · Score ≥70% pour accéder à Expert
            </div>
          </div>
          {finalQuizQuestions.length > 0
            ? <GeneralQuiz questions={finalQuizQuestions} onDone={handleFinalQuiz} onBack={() => setShowFinalQuiz(false)} color={THEME.color} timePerQ={45} title="Quiz Final" isFinalQuiz={true} />
            : <LoadingScreen color={THEME.color} />
          }
        </div>
      </div>
    );

    // Cours Bonus
    if (subView === "bonuscourse" && activeBonusCourse) return (
      <div style={{ maxWidth: 600, margin: "0 auto", animation: "fadeUp 0.35s ease both" }}>
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 20, padding: "20px", border: "3px solid #f59e0b55", boxShadow: "0 6px 24px rgba(245,158,11,0.15)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, padding: "12px", background: "linear-gradient(135deg,#fef3c7,#fde68a)", borderRadius: 14 }}>
            <div style={{ fontSize: "2rem" }}>{activeBonusCourse.emoji}</div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.05rem", color: "#92400e" }}>{activeBonusCourse.title}</div>
              <div style={{ fontSize: "0.72rem", color: "#b45309", fontWeight: 700 }}>✨ Bonus · +{activeBonusCourse.xp} XP</div>
            </div>
          </div>
          <div style={{ background: "#fffbeb", borderRadius: 14, padding: "16px", border: "2px solid #fde68a", marginBottom: 14, fontSize: "0.88rem", lineHeight: 1.85, color: "#444" }}
            dangerouslySetInnerHTML={{ __html: activeBonusCourse.content || "" }} />
          {!bonusCompleted[activeBonusCourse.id]
            ? <button onClick={() => { const newBonus = { ...bonusCompleted, [activeBonusCourse.id]: true }; const newXp = xp + activeBonusCourse.xp; setBonusCompleted(newBonus); setXp(newXp); setSubView("home"); if (userId) api.post("/api/progression/INTERMEDIAIRE", { completedSessions: [...completed.sessions], courses: completed.courses, bonusCompleted: newBonus, bonusUnlocked: true, xp: newXp, finalQuizDone, finalQuizScore: finalQuizScore?.score || 0, finalQuizTotal: finalQuizScore?.total || 0, levelUpUnlocked }).catch(e => console.warn("Save bonus:", e.message)); }} style={{ ...gBtn("#f59e0b"), width: "100%" }}>✅ Valider +{activeBonusCourse.xp} XP ➜</button>
            : <div style={{ textAlign: "center", padding: "12px", background: "#d1fae5", borderRadius: 12, fontFamily: "'Fredoka One',cursive", color: "#065f46" }}>🎉 Déjà complété!</div>}
        </div>
      </div>
    );

    // Vue cours
    if (subView === "course" && activeCourse && activeSession) return (
      <div style={{ maxWidth: 600, margin: "0 auto", animation: "fadeUp 0.35s ease both" }}>
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 22, padding: "20px", border: `3px solid ${activeSession.color}33`, color: "#333", boxShadow: `0 6px 24px ${activeSession.color}18` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, padding: "12px 14px", background: `${activeSession.color}15`, borderRadius: 16, border: `2px solid ${activeSession.color}33` }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg,${activeSession.color},${activeSession.color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0, boxShadow: `0 4px 12px ${activeSession.color}55` }}>
              {activeCourse.type === "video" ? "🎬" : activeCourse.type === "game" ? "🎮" : "📖"}
            </div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.05rem", color: activeSession.color }}>{activeCourse.title}</div>
              <div style={{ fontSize: "0.72rem", color: "#aaa" }}>jusqu'à +{activeCourse.xp} XP selon tes réponses ⭐</div>
            </div>
          </div>
          <CourseViewerInline
            course={activeCourse}
            sessionColor={activeSession.color}
                        onDone={async (payload) => {
              if (payload?.answers?.length > 0) {
                await Promise.all(payload.answers.map(a =>
                  saveUserAnswer({
                    questionId:       a.questionId,
                    selectedOptionId: a.selectedOptionId,
                    isCorrect:        a.isCorrect,
                    competenceTag:    a.competenceTag,
                  })
                ));
              }
              const baseXp   = activeCourse.xp || 0;
              const correct  = payload?.score  ?? 0;
              const total    = payload?.total  ?? 0;
              const earnedXp = total === 0 ? baseXp : correct === 0 ? 0 : Math.round(baseXp * (correct / total));
              completeCourse(activeSession.id, activeCourse.id, earnedXp);
              setActiveCourseId(null);
              setSubView("home");
            }}
          />
        </div>
      </div>
    );

    // Quiz de session
    if (subView === "quiz" && activeSession) {
      const sessionQuizQuestions = activeSession.cours
        ?.flatMap(c => c.quiz?.questions || [])
        .filter(Boolean) || [];

      if (sessionQuizQuestions.length === 0) {
        return (
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 22, padding: "22px", textAlign: "center" }}>
              <div style={{ color: "#aaa", marginBottom: 12 }}>Aucune question disponible pour cette session.</div>
              <button onClick={() => { completeSession(activeSession.id); }} style={gBtn(activeSession.color)}>Valider la Session ➜</button>
            </div>
          </div>
        );
      }

      return (
        <div style={{ maxWidth: 600, margin: "0 auto", animation: "fadeUp 0.35s ease both" }}>
          <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 22, padding: "22px", border: `3px solid ${activeSession.color}44`, boxShadow: `0 6px 24px ${activeSession.color}25` }}>
            <div style={{ textAlign: "center", marginBottom: 18 }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>🎯</div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.3rem", color: activeSession.color }}>Quiz — {activeSession.title}</div>
            </div>
            <GeneralQuiz
              questions={sessionQuizQuestions}
              onDone={async (score, total, answersObj) => {
                await submitSessionQuiz(activeSession.id, answersObj);
                completeSession(activeSession.id);
              }}
              onBack={() => setSubView("home")}
              color={activeSession.color}
              timePerQ={30}
              title={activeSession.title}
              alwaysAllowContinue={true}
            />
          </div>
        </div>
      );
    }

    // Liste cours d'une session
    if (activeSessionId !== null && subView === "home" && activeSession) return (
      <div style={{ maxWidth: 600, margin: "0 auto", animation: "fadeUp 0.35s ease both" }}>
        <div style={{ borderRadius: 22, padding: "20px", marginBottom: 16, background: `linear-gradient(135deg,${activeSession.color}20,${activeSession.color}08)`, border: `3px solid ${activeSession.color}44` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: `linear-gradient(135deg,${activeSession.color},${activeSession.color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", boxShadow: `0 6px 16px ${activeSession.color}55` }}>{activeSession.emoji}</div>
            <div>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.25rem", color: activeSession.color }}>{activeSession.title}</div>
              <div style={{ fontSize: "0.78rem", color: "#888" }}>{getProgress(activeSession).done}/{getProgress(activeSession).total} cours</div>
              {activeSession.description && <div style={{ fontSize: "0.75rem", color: "#aaa", marginTop: 4, lineHeight: 1.4 }}>{activeSession.description}</div>}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
          {(activeSession.cours || []).map((course, i) => {
            const isDone = completed.courses[`${activeSession.id}-${course.id}`];
            const prevCourse = activeSession.cours?.[i - 1];
            const isUnlocked = i === 0 || completed.courses[`${activeSession.id}-${prevCourse?.id}`];
            const typeIcon = course.type === "video" ? "🎬" : course.type === "game" ? "🎮" : "📖";
            const typeLabel = course.type === "video" ? "Vidéo" : course.type === "game" ? "Mini-Jeu" : "Lecture";
            return (
              <div key={course.id}
                onClick={() => { if (!isUnlocked) return; setActiveCourseId(course.id); setSubView("course"); }}
                style={{ padding: "14px 16px", borderRadius: 16, border: `2px solid ${isDone ? "#10b981" : isUnlocked ? activeSession.color + "55" : "#e0e4f0"}`, background: isDone ? activeSession.bgColor || "#f0fff8" : "rgba(255,255,255,0.92)", cursor: isUnlocked ? "pointer" : "not-allowed", opacity: isUnlocked ? 1 : 0.5, display: "flex", alignItems: "center", gap: 12, transition: "transform 0.15s", boxShadow: isUnlocked && !isDone ? `0 3px 12px ${activeSession.color}22` : "none" }}
                onMouseEnter={e => { if (isUnlocked) e.currentTarget.style.transform = "translateX(4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateX(0)"; }}>
                <div style={{ width: 44, height: 44, borderRadius: 13, background: isDone ? "linear-gradient(135deg,#10b981,#6ee7b7)" : `${activeSession.color}20`, border: `2px solid ${isDone ? "#10b981" : activeSession.color}55`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", flexShrink: 0 }}>
                  {isDone ? "✅" : typeIcon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "#333", marginBottom: 2 }}>{course.title}</div>
                  <div style={{ fontSize: "0.68rem", color: "#aaa", display: "flex", gap: 8 }}>
                    <span>{typeIcon} {typeLabel}</span>
                    <span style={{ color: activeSession.color, fontWeight: 700 }}>jusqu'à +{course.xp} XP ⭐</span>
                  </div>
                </div>
                {isDone && <span style={{ color: "#10b981", fontSize: "1.1rem" }}>✓</span>}
                {!isDone && isUnlocked && <span style={{ color: activeSession.color, fontSize: "1.2rem" }}>➜</span>}
                {!isUnlocked && <span>🔒</span>}
              </div>
            );
          })}
        </div>
        {(activeSession.cours || []).every(c => completed.courses[`${activeSession.id}-${c.id}`]) && !completed.sessions.has(sessions.findIndex(s => s.id === activeSession.id)) && (
          <button onClick={() => setSubView("quiz")} style={{ ...gBtn(activeSession.color), width: "100%", fontSize: "1.05rem", padding: "14px", animation: "pulseSoft 2s ease-in-out infinite" }}>🎯 Quiz de Session ➜</button>
        )}
        {completed.sessions.has(sessions.findIndex(s => s.id === activeSession.id)) && (
          <div style={{ textAlign: "center", padding: "16px", background: "#d1fae5", borderRadius: 16, border: "2px solid #6ee7b7" }}>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.1rem", color: "#065f46" }}>🎉 Session complétée!</div>
          </div>
        )}
      </div>
    );

    if (activeView === "achievements") return <AchievementsView sessions={sessions} completed={completed} finalQuizDone={finalQuizDone} color={THEME.color} />;
    if (activeView === "activite") return <ActiviteView sessions={sessions} completed={completed} xp={xp} color={THEME.color} />;
    if (activeView === "competences") return <CompetencesView sessions={sessions} completed={completed} />;
    if (activeView === "cours-debutant") return (
      <CoursOptionnels
        bonusCourses={BONUS_COURSES}
        bonusCompleted={bonusCompleted}
        debBonusCourses={DEBUTANT_BONUS_COURSES}
        debBonusCompleted={debBonusCompleted}
        finalQuizDone={true}
        color="rgb(124,58,237)"
        onMarkRead={(id, xpVal) => {
          const newBonus = { ...bonusCompleted, [id]: true };
          const newXp = xp + (xpVal || 30);
          setBonusCompleted(newBonus);
          setXp(newXp);
          setBonusUnlocked(true);
          if (userId) api.post("/api/progression/INTERMEDIAIRE", {
            completedSessions: [...completed.sessions], courses: completed.courses,
            bonusCompleted: newBonus, bonusUnlocked: true, xp: newXp,
            finalQuizDone, finalQuizScore: finalQuizScore?.score || 0, finalQuizTotal: finalQuizScore?.total || 0, levelUpUnlocked,
          }).catch(() => {});
        }}
        onMarkDebRead={(id) => setDebBonusCompleted(prev => ({ ...prev, [id]: true }))}
      />
    );
        if (activeView === "modules") return (
      <CoursOptionnels
        bonusCourses={BONUS_COURSES}
        bonusCompleted={bonusCompleted}
        debBonusCourses={DEBUTANT_BONUS_COURSES}
        debBonusCompleted={debBonusCompleted}
        finalQuizDone={finalQuizDone}
        color={THEME.color}
        onMarkRead={(id, xpVal) => {
          const newBonus = { ...bonusCompleted, [id]: true };
          const newXp = xp + (xpVal || 30);
          setBonusCompleted(newBonus);
          setXp(newXp);
          setBonusUnlocked(true);
          if (userId) api.post("/api/progression/INTERMEDIAIRE", {
            completedSessions: [...completed.sessions], courses: completed.courses,
            bonusCompleted: newBonus, bonusUnlocked: true, xp: newXp,
            finalQuizDone, finalQuizScore: finalQuizScore?.score || 0, finalQuizTotal: finalQuizScore?.total || 0, levelUpUnlocked,
          }).catch(() => {});
        }}
        onMarkDebRead={(id) => setDebBonusCompleted(prev => ({ ...prev, [id]: true }))}
      />
    );
    if (activeView === "sessions") return (
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.9rem", color: "#aaa", marginBottom: 14 }}>🎮 SESSIONS D'APPRENTISSAGE</div>
        <SessionsList sessions={sessions} completed={completed} onSelect={selectSession} getProgress={getProgress} />
      </div>
    );
    return (
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        {/* Hero */}
        <div style={{ borderRadius: 24, padding: "22px 24px", marginBottom: 16, background: "rgba(255,255,255,0.75)", backdropFilter: "blur(12px)", border: `3px solid ${THEME.color}33`, boxShadow: `0 8px 24px ${THEME.color}15`, display: "flex", alignItems: "center", gap: 18, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -20, top: -20, fontSize: "8rem", opacity: 0.06, animation: "mascotBop 4s ease-in-out infinite" }}>{THEME.mascot}</div>
          <div style={{ width: 70, height: 70, borderRadius: 22, flexShrink: 0, background: THEME.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.2rem", boxShadow: `0 8px 22px ${THEME.color}55`, animation: "mascotBop 3s ease-in-out infinite" }}>{THEME.mascot}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.4rem", color: THEME.color, marginBottom: 4 }}>Bonjour, {profile?.prenom || "Cyber Héros"} 🚀!</div>
            <div style={{ fontSize: "0.85rem", color: "#777", fontWeight: 600, marginBottom: 6 }}>Maîtrise les techniques intermédiaires!</div>
            {allSessionsDone && !finalQuizDone && finalQuizQuestions.length > 0 && (
              <div onClick={() => setShowFinalQuiz(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 99, background: `linear-gradient(135deg,${THEME.color},${THEME.color}cc)`, color: "#fff", fontFamily: "'Fredoka One',cursive", fontSize: "0.85rem", cursor: "pointer", animation: "pulseSoft 2s ease-in-out infinite" }}>
                🏆 Quiz Final Disponible! ➜
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 16 }}>
          {[
            { icon: "📚", label: "Sessions", value: `${completed.sessions.size}/${sessions.length}`, color: "#6366f1" },
            { icon: "⭐", label: "XP", value: xp, color: THEME.color },
            { icon: "🎯", label: "Cours", value: Object.keys(completed.courses).length, color: "#10b981" },
            { icon: "🏆", label: "Badges", value: completed.sessions.size + (finalQuizDone ? 1 : 0), color: "#f59e0b" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.85)", borderRadius: 16, padding: "12px", textAlign: "center", border: `2px solid ${s.color}22`, boxShadow: `0 3px 10px ${s.color}14`, animation: `fadeUp 0.4s ease ${0.05 * i}s both` }}>
              <div style={{ fontSize: "1.5rem", marginBottom: 3 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.25rem", color: s.color, marginBottom: 1 }}>{s.value}</div>
              <div style={{ fontSize: "0.6rem", color: "#bbb", fontWeight: 700, textTransform: "uppercase" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progression */}
        <div style={{ background: "rgba(255,255,255,0.85)", borderRadius: 18, padding: "16px 18px", marginBottom: 16, border: `2px solid ${THEME.color}22` }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.95rem", color: "#555" }}>📊 Progression</div>
            <div style={{ fontFamily: "'Fredoka One',cursive", color: THEME.color }}>{progress}%</div>
          </div>
          <div style={{ height: 14, background: "rgba(0,0,0,0.07)", borderRadius: 99, overflow: "hidden", marginBottom: 10 }}>
            <div style={{ width: `${progress}%`, height: "100%", background: THEME.grad, borderRadius: 99, transition: "width 1s ease", boxShadow: `0 0 10px ${THEME.color}55` }} />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "space-around" }}>
            {sessions.map((ses, i) => {
              const isUnlocked = i === 0 || completed.sessions.has(i - 1);
              const isDone = completed.sessions.has(i);
              const p = getProgress(ses);
              return (
                <div key={i} onClick={() => isUnlocked && selectSession(ses.id)} style={{ textAlign: "center", cursor: isUnlocked ? "pointer" : "default", flex: 1 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: isDone ? "linear-gradient(135deg,#10b981,#6ee7b7)" : isUnlocked ? THEME.grad : "#e0e0e0", margin: "0 auto 4px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", border: isDone ? "3px solid #6ee7b0" : isUnlocked ? `3px solid ${THEME.color}88` : "3px solid #d0d0d0", color: "#fff" }}>
                    {isDone ? "✓" : isUnlocked ? ses.emoji : "🔒"}
                  </div>
                  <div style={{ fontSize: "0.58rem", color: isDone ? "#10b981" : isUnlocked ? THEME.color : "#ccc", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{(ses.title || "").split(" ")[0]}</div>
                  <div style={{ fontSize: "0.55rem", color: "#bbb" }}>{p.done}/{p.total}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.9rem", color: "#aaa", marginBottom: 12 }}>🎮 MES SESSIONS</div>
        <SessionsList sessions={sessions} completed={completed} onSelect={selectSession} getProgress={getProgress} />

        {allSessionsDone && !finalQuizDone && finalQuizQuestions.length > 0 && (
          <div onClick={() => setShowFinalQuiz(true)} style={{ marginTop: 14, padding: "20px", borderRadius: 20, background: `linear-gradient(135deg,${THEME.color}22,${THEME.color}10)`, border: `3px solid ${THEME.color}55`, textAlign: "center", cursor: "pointer", animation: "pulseSoft 2s ease-in-out infinite", boxShadow: `0 6px 20px ${THEME.color}25` }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>🏆</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.2rem", color: THEME.color, marginBottom: 4 }}>Quiz Final Débloqué!</div>
            <div style={{ fontSize: "0.82rem", color: "#888" }}>Score ≥70% pour accéder au niveau Expert!</div>
          </div>
        )}

        {finalQuizDone && (
          <div style={{ marginTop: 14, padding: "18px", borderRadius: 20, background: "linear-gradient(135deg,#d1fae5,#a7f3d0)", border: "2px solid #6ee7b7", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: 6 }}>🎊🏆🎊</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.2rem", color: "#065f46", marginBottom: 4 }}>Niveau Intermédiaire Accompli!</div>
            <div style={{ fontSize: "0.82rem", color: "#047857", marginBottom: 10 }}>Score: {finalQuizScore?.score}/{finalQuizScore?.total} {levelUpUnlocked ? "· Niveau suivant débloqué! ⬆️" : ""}</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => consultRecommendation()} style={{ padding: "8px 16px", borderRadius: 99, background: "#10b981", color: "#fff", fontFamily: "'Fredoka One',cursive", fontSize: "0.8rem", border: "none", cursor: "pointer" }}>
                📋 Consulter recommandation
              </button>            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {showConfetti && <Confetti />}
      {badgePop && <BadgePopup session={badgePop} />}
      {showProfile && <ProfileModal profile={profile || {}} onSave={onProfileSave} onClose={() => setShowProfile(false)} color={THEME.color} />}

      {/* ── Modal Recommandations IA ── */}
      {(showRecoModal || recoLoading) && (
        <AIRecommendationsModal
          recommendations={recoData}
          loading={recoLoading}
          profil="ENFANT"
          onClose={closeRecoModal}
          onContinue={closeRecoModal}
        />
      )}
      <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: THEME.bg }}>
        <SharedSidebar
          theme={THEME} sessions={sessions} completed={completed} xp={xp} totalXP={totalXP > 0 ? totalXP : 1}
          activeView={activeView} activeSessionId={activeSessionId}
          bonusUnlocked={bonusUnlocked} bonusCourses={BONUS_COURSES} bonusCompleted={bonusCompleted}
          finalQuizDone={finalQuizDone} finalQuizScore={finalQuizScore}
          allSessionsDone={allSessionsDone} levelUpUnlocked={levelUpUnlocked}
          profile={profile}
          onSelectSession={selectSession}
          onSelectBonus={(bc) => { setActiveBonusCourse(bc); setSubView("bonuscourse"); setActiveSessionId(null); setActiveView("dashboard"); setShowFinalQuiz(false); }}
          onFinalQuiz={() => { setShowFinalQuiz(true); setActiveSessionId(null); setSubView("home"); setActiveView("dashboard"); }}
          onLevelUp={onLevelUp} onLogout={onLogout} onOpenProfile={() => openProfile()}
          onNavigate={navigate}
        />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* NAVBAR */}
          <div onClick={e => e.stopPropagation()} style={{ padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.88)", backdropFilter: "blur(14px)", borderBottom: "2px solid rgba(255,255,255,0.65)", flexShrink: 0, boxShadow: "0 2px 14px rgba(0,0,0,0.07)", position: "relative", zIndex: 50 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {canGoBack && <button onClick={() => { setSubView("home"); setActiveSessionId(null); setShowFinalQuiz(false); }} style={{ width: 34, height: 34, borderRadius: "50%", border: `2px solid ${THEME.color}44`, background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem", color: THEME.color }}>←</button>}
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1rem", color: "#333" }}>{navLabel()}</div>
            </div>
            <div style={{ padding: "5px 14px", borderRadius: 99, background: `${THEME.color}18`, border: `2px solid ${THEME.color}44`, fontSize: "0.8rem", fontWeight: 800, color: THEME.color }}>⭐ {xp} XP</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {/* Notifications */}
              <div style={{ position: "relative" }}>
                <button onClick={e => { e.stopPropagation(); setShowNotifications(v => !v); setShowProfileDropdown(false); }} style={{ width: 38, height: 38, borderRadius: "50%", border: `2px solid ${THEME.color}33`, background: "rgba(255,255,255,0.9)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", boxShadow: showNotifications ? `0 0 0 3px ${THEME.color}22` : "none", transition: "box-shadow 0.2s" }}>🔔</button>
                {unreadCount > 0 && <div style={{ position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: "50%", background: THEME.color, color: "#fff", fontSize: "0.6rem", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff" }}>{Math.min(unreadCount, 10)}</div>}
                {showNotifications && (
                  <div onClick={e => e.stopPropagation()} style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, background: "#fff", borderRadius: 18, boxShadow: "0 16px 40px rgba(0,0,0,0.13)", border: "2px solid rgba(0,0,0,0.06)", width: 300, zIndex: 200, overflow: "hidden" }}>
                    <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.95rem", color: "#333" }}>🔔 Notifications</span>
                      {unreadCount > 0 && <button onClick={markAllRead} style={{ fontSize: "0.7rem", fontWeight: 700, color: THEME.color, background: "transparent", border: "none", cursor: "pointer" }}>Tout lire</button>}
                    </div>
                    {notifications.length === 0 && <div style={{ padding: "20px", textAlign: "center", fontSize: "0.82rem", color: "#aaa" }}>Aucune notification</div>}
                    <div style={{ maxHeight: 320, overflowY: "auto" }}>
                    {notifications.map(n => (
                      <div key={n.id} onClick={() => markOneRead(n.id)} style={{ padding: "11px 16px", display: "flex", alignItems: "flex-start", gap: 10, borderBottom: "1px solid #fafafa", background: n.read ? "#fff" : `${THEME.color}08`, cursor: "pointer" }}>
                        <div style={{ width: 34, height: 34, borderRadius: "50%", flexShrink: 0, background: n.read ? "#f5f5f5" : `${THEME.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>{n.icon}</div>
                        <div style={{ flex: 1 }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#333", marginBottom: 2 }}>{n.text}</div><div style={{ fontSize: "0.65rem", color: "#aaa" }}>{n.time}</div></div>
                        {!n.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: THEME.color, flexShrink: 0, marginTop: 4 }} />}
                      </div>
                    ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Niveaux */}
              <button onClick={e => { e.stopPropagation(); routerNavigate("/DashboardAccess"); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 99, border: `2px solid ${THEME.color}44`, background: `${THEME.color}12`, color: THEME.color, fontFamily: "'Fredoka One',cursive", fontSize: "0.8rem", cursor: "pointer", transition: "background 0.2s,box-shadow 0.2s" }} onMouseEnter={e => { e.currentTarget.style.background = `${THEME.color}22`; e.currentTarget.style.boxShadow = `0 4px 12px ${THEME.color}33`; }} onMouseLeave={e => { e.currentTarget.style.background = `${THEME.color}12`; e.currentTarget.style.boxShadow = "none"; }}>🎮 Niveaux</button>

              {/* Profile dropdown */}
              <div style={{ position: "relative" }}>
                <div onClick={e => { e.stopPropagation(); setShowProfileDropdown(v => !v); setShowNotifications(false); }} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 5px", borderRadius: 99, border: "2px solid rgba(0,0,0,0.08)", background: "rgba(255,255,255,0.95)", cursor: "pointer", boxShadow: showProfileDropdown ? "0 4px 16px rgba(0,0,0,0.1)" : "none", transition: "box-shadow 0.2s" }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${THEME.color},${THEME.color}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.95rem", fontWeight: 900, color: "#fff", flexShrink: 0 }}>{profile?.prenom ? profile.prenom[0].toUpperCase() : "👤"}</div>
                  <div style={{ maxWidth: 80 }}><div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#333", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile?.prenom || "Héros"}</div><div style={{ fontSize: "0.6rem", color: "#aaa" }}>{THEME.label}</div></div>
                  <span style={{ fontSize: "0.65rem", color: "#bbb" }}>{showProfileDropdown ? "▲" : "▼"}</span>
                </div>
                {showProfileDropdown && (
                  <div onClick={e => e.stopPropagation()} style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, background: "#fff", borderRadius: 18, boxShadow: "0 16px 40px rgba(0,0,0,0.13)", border: "2px solid rgba(0,0,0,0.06)", minWidth: 200, padding: "10px 8px", zIndex: 200, animation: "popIn 0.25s cubic-bezier(.4,0,.2,1)" }}>
                    <div style={{ padding: "10px 12px 12px", borderBottom: "1px solid #f0f0f0", marginBottom: 6, textAlign: "center" }}>
                      <div style={{ width: 46, height: 46, borderRadius: "50%", background: `linear-gradient(135deg,${THEME.color},${THEME.color}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", fontWeight: 900, color: "#fff", margin: "0 auto 8px" }}>{profile?.prenom ? profile.prenom[0].toUpperCase() : "👤"}</div>
                      <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#333" }}>{profile?.prenom || ""} {profile?.nom || ""}</div>
                      <div style={{ fontSize: "0.68rem", color: "#aaa", marginBottom: 6 }}>{profile?.email || ""}</div>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 99, background: `${THEME.color}18`, color: THEME.color, fontSize: "0.7rem", fontWeight: 800 }}>{THEME.mascot} {THEME.label}</div>
                    </div>
                    <div onClick={() => { openProfile(); setShowProfileDropdown(false); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#444", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = "#f5f5f8"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><span>✏️</span>Modifier profil</div>
                    <div onClick={() => { routerNavigate("/DashboardAccess"); setShowProfileDropdown(false); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#444", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = "#f5f5f8"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><span>🎮</span>Mes Niveaux</div>
                    <div style={{ height: 1, background: "#f0f0f0", margin: "6px 0" }} />
                    <div onClick={() => { localStorage.removeItem("accessToken"); localStorage.removeItem("userLevel"); routerNavigate("/"); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#ef4444", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = "#fff5f5"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><span>🔓</span>Déconnecter</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contenu */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
            {renderContent()}
          </div>
        </div>
      </div>

      {/* CyberBot — Assistant Cybersécurité */}
      <ChatbotButton accentColor={THEME.color} position={{ bottom: 24, right: 24 }} />
    </>
  );
}


































































































































































































































































































































































































































































































