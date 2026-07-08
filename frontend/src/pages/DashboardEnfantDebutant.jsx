// ═══════════════════════════════════════════════════════════════
// DashboardEnfantDebutant.jsx
// Niveau Débutant 🌱 · CyberKids Academy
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

// ── Couleurs / Emojis par ordre de session (mapping visuel frontend) ──────────
// Les sessions viennent de la BDD triées par "ordre".
// On leur applique un habillage visuel côté React selon leur position.
const SESSION_THEMES = [
  { color: "#ff6b9d", bgColor: "#fff0f7", emoji: "🔑" },
  { color: "#f59e0b", bgColor: "#fffbeb", emoji: "🌐" },
  { color: "#ef4444", bgColor: "#fff5f5", emoji: "🦠" },
  { color: "#ec4899", bgColor: "#fdf2f8", emoji: "💝" },
  { color: "#8b5cf6", bgColor: "#f5f3ff", emoji: "🛡️" },
  { color: "#10b981", bgColor: "#f0fff8", emoji: "🌿" },
];

// Jeux locaux – identifiés par le champ gameUrl en BDD (ex: "game-pwd")
// Ces jeux sont purement front-end, pas stockés textuellement en BDD.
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

// ── Composant quiz mini (après cours) ──────────────────────────
// Reçoit un objet quiz BDD : { id, questions: [{id, questionText, options:[{id,optionText,isCorrect}]}] }
function CourseQuiz({ quizData, onDone, color }) {
  const questions = quizData?.questions || [];
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [phase, setPhase] = useState("quiz"); // "quiz" | "feedback" | "result"
  const [answers, setAnswers] = useState([]); // [{ questionId, selectedOptionId, isCorrect, competenceTag }]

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
      // Toutes les questions répondues → résultat
      const correctCount = newAnswers.filter(a => a.isCorrect).length;
      onDone({ quizId: quizData.id, answers: newAnswers, score: correctCount, total });
    }
  };

  // ── Écran résultat final ────────────────────────────────────
  if (phase === "result") {
    const correctCount = answers.filter(a => a.isCorrect).length;
    onDone({ quizId: quizData.id, answers, score: correctCount, total });
    return null;
  }

  return (
    <div>
      {/* Progression */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#aaa" }}>
          🤔 Question {qi + 1}/{total}
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {questions.map((_, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: "50%",
              background: i < qi ? "#10b981" : i === qi ? color : "#e0e8ff",
              transition: "background 0.3s"
            }} />
          ))}
        </div>
      </div>

      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#444", marginBottom: 12, lineHeight: 1.5 }}>
        {q.questionText}
      </div>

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

      {/* Feedback après sélection */}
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

// ── Quiz général (session + final) ─────────────────────────────
// questions : tableau BDD [{id, questionText, options:[{id,optionText,isCorrect}]}]
function GeneralQuiz({ questions, onDone, onBack, color, timePerQ = 30, title, alwaysAllowContinue = false, isFinalQuiz = false }) {
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});   // { qi: { optionId, isCorrect } }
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

// ── Mini-jeux (logique front-end uniquement) ───────────────────
function GameDone({ score, total, onDone, color }) {
  return (
    <div style={{ textAlign: "center", padding: "16px 0" }}>
      <div style={{ fontSize: "3rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>🎉</div>
      <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.5rem", color, marginBottom: 6 }}>{score}/{total} Correct!</div>
      <div style={{ fontSize: "0.85rem", color: "#666", marginBottom: 16 }}>
        {score === total ? "🌟 Parfait! Tu es un génie!" : score >= total / 2 ? "💪 Bien joué!" : "🤗 Réessaie!"}
      </div>
      <button onClick={onDone} style={gBtn(color)}>Continuer ➜</button>
    </div>
  );
}

function GamePwd({ onDone, color }) {
  const levels = [
    {
      instruction: "🔑 Construis un mot de passe FORT ! Ajoute les bons ingrédients :",
      ingredients: [
        { id: "upper", label: "ABC Majuscules", emoji: "🔠", good: true },
        { id: "lower", label: "abc minuscules", emoji: "🔡", good: true },
        { id: "number", label: "123 Chiffres", emoji: "🔢", good: true },
        { id: "symbol", label: "!@# Symboles", emoji: "✨", good: true },
        { id: "name", label: "Ton prénom", emoji: "👦", good: false },
        { id: "birth", label: "Date de naissance", emoji: "🎂", good: false },
        { id: "short", label: "Moins de 4 lettres", emoji: "🐛", good: false },
      ],
    },
    {
      instruction: "🔍 Ces mots de passe sont-ils FORTS ou FAIBLES ?",
      passwords: [
        { pw: "azerty", strong: false, why: "Trop simple, hackers l'essaient en premier !" },
        { pw: "1234", strong: false, why: "Classique, cracké en moins d'une seconde !" },
        { pw: "Bl3u@Sol!", strong: true, why: "Parfait ! Majuscule + chiffre + symbole + long 🏆" },
        { pw: "chat", strong: false, why: "Trop court et trop simple !" },
        { pw: "M@gie7★", strong: true, why: "Excellent ! Mélange de tout ce qu'il faut ✅" },
        { pw: "papa2010", strong: false, why: "Infos personnelles = facile à deviner !" },
      ],
    },
  ];

  const [phase, setPhase] = useState(0);
  const [selected, setSelected] = useState({});
  const [pwStep, setPwStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState(null);
  const [phaseSubmitted, setPhaseSubmitted] = useState(false);

  const toggle = (id) => { if (phaseSubmitted) return; setSelected(s => ({ ...s, [id]: !s[id] })); };

  const goodIds = levels[0].ingredients.filter(i => i.good).map(i => i.id);
  const badIds = levels[0].ingredients.filter(i => !i.good).map(i => i.id);
  const strength = Math.min(100,
    (goodIds.filter(id => selected[id]).length / goodIds.length) * 70 +
    (badIds.filter(id => !selected[id]).length / badIds.length) * 30
  );
  const strengthLabel = strength >= 90 ? "💪 Très fort !" : strength >= 60 ? "👍 Moyen" : "😬 Faible";
  const strengthColor = strength >= 90 ? "#10b981" : strength >= 60 ? "#f59e0b" : "#f87171";

  const submitPhase0 = () => {
    let s = 0;
    goodIds.forEach(id => { if (selected[id]) s++; });
    badIds.forEach(id => { if (!selected[id]) s++; });
    setScore(sc => sc + Math.round((s / levels[0].ingredients.length) * 2));
    setPhaseSubmitted(true);
    setTimeout(() => { setPhase(1); setPhaseSubmitted(false); }, 1800);
  };

  const checkPw = (strong) => {
    if (fb) return;
    const pw = levels[1].passwords[pwStep];
    const ok = strong === pw.strong;
    setFb({ ok, why: pw.why });
    if (ok) setScore(s => s + 1);
    setTimeout(() => {
      setFb(null);
      if (pwStep + 1 >= levels[1].passwords.length) setDone(true);
      else setPwStep(s => s + 1);
    }, 1600);
  };

  if (done) return <GameDone score={score} total={8} onDone={onDone} color={color} />;

  if (phase === 0) {
    return (
      <div>
        <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🔑 Mots de Passe Magiques — Étape 1/2</div>
        <div style={{ padding: "8px 12px", borderRadius: 10, background: `${color}12`, border: `1px dashed ${color}`, fontSize: "0.8rem", fontWeight: 600, color: "#555", marginBottom: 10 }}>{levels[0].instruction}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, marginBottom: 12 }}>
          {levels[0].ingredients.map(ing => (
            <button key={ing.id} onClick={() => toggle(ing.id)}
              style={{ padding: "10px 8px", borderRadius: 12, border: `2.5px solid ${selected[ing.id] ? (phaseSubmitted ? (ing.good ? "#10b981" : "#f87171") : color) : "#e0e8ff"}`, background: selected[ing.id] ? (phaseSubmitted ? (ing.good ? "#f0fff8" : "#fff1f1") : `${color}18`) : "#fff", cursor: phaseSubmitted ? "default" : "pointer", textAlign: "center", transition: "all 0.15s" }}>
              <div style={{ fontSize: "1.4rem", marginBottom: 3 }}>{ing.emoji}</div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#444" }}>{ing.label}</div>
              {phaseSubmitted && selected[ing.id] && <div style={{ fontSize: "0.65rem", fontWeight: 700, color: ing.good ? "#10b981" : "#f87171", marginTop: 2 }}>{ing.good ? "✅ Bon !" : "❌ Évite !"}</div>}
            </button>
          ))}
        </div>
        {!phaseSubmitted && (
          <>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700, marginBottom: 4 }}>
                <span>Force du mot de passe</span>
                <span style={{ color: strengthColor }}>{strengthLabel}</span>
              </div>
              <div style={{ height: 10, background: "#f0f0f0", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${strength}%`, height: "100%", background: strengthColor, borderRadius: 99, transition: "width 0.3s" }} />
              </div>
            </div>
            <button onClick={submitPhase0} disabled={Object.keys(selected).filter(k => selected[k]).length === 0}
              style={{ ...gBtn(color), width: "100%", opacity: Object.keys(selected).filter(k => selected[k]).length === 0 ? 0.5 : 1 }}>
              ✅ Valider mon choix
            </button>
          </>
        )}
        {phaseSubmitted && <div style={{ textAlign: "center", fontSize: "0.9rem", fontWeight: 700, color, padding: "8px" }}>Étape suivante… ➜</div>}
      </div>
    );
  }

  const pw = levels[1].passwords[pwStep];
  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🔑 Mots de Passe Magiques — Étape 2/2 ({pwStep + 1}/{levels[1].passwords.length})</div>
      <div style={{ fontFamily: "monospace", fontSize: "1.8rem", fontWeight: 900, letterSpacing: "0.15em", padding: "16px", background: `${color}15`, borderRadius: 14, border: `2px dashed ${color}`, textAlign: "center", color: "#333", marginBottom: 10 }}>{pw.pw}</div>
      {fb && (
        <div style={{ padding: "10px 12px", borderRadius: 11, background: fb.ok ? "#f0fff8" : "#fff1f1", border: `2px solid ${fb.ok ? "#10b981" : "#f87171"}`, fontSize: "0.83rem", fontWeight: 600, color: fb.ok ? "#065f46" : "#991b1b", marginBottom: 10, textAlign: "center" }}>
          {fb.ok ? "✅ " : "💡 "}{fb.why}
        </div>
      )}
      {!fb && (
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => checkPw(true)} style={{ flex: 1, ...gBtn("#10b981"), fontSize: "0.95rem" }}>💪 Fort !</button>
          <button onClick={() => checkPw(false)} style={{ flex: 1, ...gBtn("#f87171"), fontSize: "0.95rem" }}>😬 Faible !</button>
        </div>
      )}
    </div>
  );
}
function GameVF({ onDone, color }) {
  const cards = [
    { emoji: "🎁", q: "Un site dit 'Tu as gagné un iPhone ! Clique ici !'", safe: false, explain: "🚨 Personne ne donne des cadeaux gratuits sur Internet ! C'est un piège pour voler tes infos." },
    { emoji: "🔒", q: "Le petit cadenas 🔒 apparaît dans la barre d'adresse du site", safe: true, explain: "✅ Le cadenas signifie que la connexion est chiffrée. C'est un bon signe !" },
    { emoji: "📧", q: "Un email d'inconnu te demande ton mot de passe", safe: false, explain: "🚨 Jamais ! Aucun vrai site ne demande ton mot de passe par email. C'est du phishing !" },
    { emoji: "🏫", q: "Tu vas sur le site officiel de ton école", safe: true, explain: "✅ Sites officiels = sûrs ! Tu peux y aller sans problème." },
    { emoji: "👤", q: "Un inconnu en ligne te demande ton adresse et ton école", safe: false, explain: "🚨 Stop ! Jamais donner ton adresse ou école à quelqu'un qu'on ne connaît pas dans la vraie vie !" },
    { emoji: "📥", q: "Tu télécharges un jeu gratuit depuis un site inconnu", safe: false, explain: "🚨 Les fichiers d'inconnus peuvent cacher des virus ! Télécharge seulement depuis des sources officielles." },
    { emoji: "🔄", q: "Ton ordinateur te demande de mettre à jour son antivirus", safe: true, explain: "✅ Les mises à jour de sécurité protègent ton ordinateur. Toujours accepter les vraies mises à jour !" },
    { emoji: "💸", q: "Un message dit que tu dois payer pour débloquer ton ordinateur", safe: false, explain: "🚨 C'est un ransomware ! Dis-le immédiatement à un adulte, ne paie JAMAIS !" },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(null);

  const check = (safe) => {
    if (chosen !== null) return;
    const ok = safe === cards[step].safe;
    if (ok) setScore(s => s + 1);
    setChosen(safe);
    setTimeout(() => { setChosen(null); if (step + 1 >= cards.length) setDone(true); else setStep(s => s + 1); }, 2000);
  };

  if (done) return <GameDone score={score} total={cards.length} onDone={onDone} color={color} />;
  const card = cards[step];

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🌐 Internet : Sûr ou Dangereux ? — {step + 1}/{cards.length}</div>
      <div style={{ textAlign: "center", padding: "18px 14px", background: `${color}12`, borderRadius: 18, border: `2.5px dashed ${color}`, marginBottom: 12 }}>
        <div style={{ fontSize: "3rem", marginBottom: 8 }}>{card.emoji}</div>
        <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "#333", lineHeight: 1.5 }}>{card.q}</div>
      </div>
      {chosen !== null ? (
        <div style={{ padding: "12px 14px", borderRadius: 12, background: chosen === card.safe ? "#f0fff8" : "#fff1f1", border: `2px solid ${chosen === card.safe ? "#10b981" : "#f87171"}`, fontSize: "0.85rem", fontWeight: 600, color: chosen === card.safe ? "#065f46" : "#991b1b", lineHeight: 1.5, textAlign: "center" }}>
          {card.explain}
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => check(true)} style={{ flex: 1, ...gBtn("#10b981"), fontSize: "1rem", padding: "12px" }}>✅ Sûr !</button>
          <button onClick={() => check(false)} style={{ flex: 1, ...gBtn("#f87171"), fontSize: "1rem", padding: "12px" }}>⚠️ Danger !</button>
        </div>
      )}
    </div>
  );
}
function GameDetective({ onDone, color }) {
  const scenarios = [
    {
      emoji: "😢", situation: "Léa reçoit des messages méchants répétés d'un camarade sur les réseaux. Que faire ?",
      opts: ["😐 Ignorer, ça va passer", "📢 Le signaler à un adulte et bloquer l'auteur", "😠 Répondre méchamment", "🤫 Garder ça pour soi"],
      a: 1, explain: "✅ Les messages méchants répétés = cyberharcèlement. Il faut toujours en parler à un adulte de confiance et signaler !"
    },
    {
      emoji: "🤫", situation: "Un inconnu en ligne te demande de garder votre conversation secrète. Tu...",
      opts: ["✅ Acceptes, c'est votre secret spécial", "🚨 Dis-le à un adulte — les secrets avec des inconnus sont dangereux", "🤷 L'ignores sans rien dire", "📷 Lui envoies une photo pour qu'il te fasse confiance"],
      a: 1, explain: "🚨 Un adulte qui demande de garder des secrets à un enfant = signal d'alarme ! Toujours en parler à tes parents."
    },
    {
      emoji: "👀", situation: "Tu vois quelqu'un se faire moquer dans un groupe en ligne. Tu...",
      opts: ["😂 Participes pour ne pas être exclu", "😶 Restes silencieux, c'est pas ton problème", "💪 Défends la personne ou en parles à un adulte", "📲 Partages les moqueries à d'autres"],
      a: 2, explain: "✅ Défendre quelqu'un ou en parler à un adulte, c'est du courage ! Le silence peut faire autant de mal que les moqueries."
    },
    {
      emoji: "📸", situation: "Avant de publier une photo de ton ami en ligne, tu dois...",
      opts: ["📱 Vérifier qu'elle est belle et publier direct", "🙏 Demander sa permission d'abord", "⏰ Attendre qu'il soit en ligne pour voir sa réaction", "✂️ La modifier avec un filtre"],
      a: 1, explain: "✅ Toujours demander ! Chacun a le droit de décider ce qu'on publie de lui. C'est le respect de la vie privée."
    },
    {
      emoji: "💬", situation: "Quelqu'un en ligne dit être un enfant de ton âge. C'est forcément vrai ?",
      opts: ["😊 Oui, si il est sympa c'est un ami", "🕵️ Non — on ne peut pas savoir qui est vraiment derrière l'écran", "✅ Oui, Internet ne ment pas", "🤔 Oui, si il a un profil avec photo"],
      a: 1, explain: "🚨 Sur Internet, on ne sait jamais vraiment qui est derrière l'écran. Ne partage jamais tes infos personnelles avec des inconnus !"
    },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(null);

  const pick = (i) => {
    if (chosen !== null) return;
    const ok = i === scenarios[step].a;
    if (ok) setScore(s => s + 1);
    setChosen(i);
    setTimeout(() => { setChosen(null); if (step + 1 >= scenarios.length) setDone(true); else setStep(s => s + 1); }, 2000);
  };

  if (done) return <GameDone score={score} total={scenarios.length} onDone={onDone} color={color} />;
  const sc = scenarios[step];

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>💝 Être Gentil en Ligne — {step + 1}/{scenarios.length}</div>
      <div style={{ textAlign: "center", padding: "14px", background: `${color}12`, borderRadius: 16, border: `2px dashed ${color}`, marginBottom: 10 }}>
        <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>{sc.emoji}</div>
        <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#333", lineHeight: 1.5 }}>{sc.situation}</div>
      </div>
      {chosen !== null && (
        <div style={{ padding: "10px 12px", borderRadius: 11, background: chosen === sc.a ? "#f0fff8" : "#fff1f1", border: `2px solid ${chosen === sc.a ? "#10b981" : "#f87171"}`, fontSize: "0.82rem", fontWeight: 600, color: chosen === sc.a ? "#065f46" : "#991b1b", marginBottom: 8, lineHeight: 1.5, textAlign: "center" }}>
          {sc.explain}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {sc.opts.map((opt, i) => (
          <button key={i} onClick={() => pick(i)} disabled={chosen !== null}
            style={{ padding: "10px 12px", borderRadius: 11, border: `2px solid ${chosen !== null && i === sc.a ? "#10b981" : chosen === i ? "#f87171" : `${color}33`}`, background: chosen !== null && i === sc.a ? "#f0fff8" : chosen === i ? "#fff1f1" : "#fff", textAlign: "left", cursor: chosen !== null ? "default" : "pointer", fontSize: "0.85rem", fontWeight: 600, color: chosen !== null && i === sc.a ? "#065f46" : "#333" }}>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function GameStrength({ onDone, color }) {
  const items = [
    { q: "Tu postes une photo de toi. Tes paramètres Instagram sont sur 'Public'. Qui peut la voir?", opts: ["Seulement tes amis", "Tes abonnés uniquement", "N'importe qui sur Internet", "Seulement ta famille"], a: 2 },
    { q: "Un ami te demande de le taguer dans une photo embarrassante. Tu...", opts: ["Le tagues directement", "Demandes d'abord sa permission", "Partages sans le taguer", "Publies sur tous tes réseaux"], a: 1 },
    { q: "Quelle information NE doit PAS apparaître sur ton profil public?", opts: ["Ton pseudo rigolo", "Ton école et ta ville précise", "Tes centres d'intérêt", "Tes films préférés"], a: 1 },
    { q: "Une vidéo TikTok montre la routine du matin avec le nom de l'école visible. C'est...", opts: ["Super, ça humanise la personne", "Dangereux — donne ta localisation à des inconnus", "Normal pour gagner des abonnés", "Utile pour les amis locaux"], a: 1 },
    { q: "Une app demande l'accès à ta localisation en permanence. Tu...", opts: ["Acceptes, sinon l'app ne marche pas", "Actives seulement pendant l'utilisation", "Ignores le message", "Partages ta localisation en temps réel"], a: 1 },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const check = (i) => { const ok = i === items[step].a; setFb(ok ? "🛡️ Bonne protection!" : "⚠️ Attention à ta vie privée!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🛡️ Réseaux sociaux & Vie privée — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => check(i)} style={{ padding: "9px 12px", borderRadius: 10, border: `2px solid ${color}33`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, color: "#333" }}>{opt}</button>)}</div></div>);
}

function GameThreat({ onDone, color }) {
  const threats = [
    { emoji: "📧", label: "Jeu gratuit reçu par email d'un inconnu", danger: true, explain: "🦠 Les fichiers d'inconnus peuvent cacher des virus ou des malwares. N'ouvre jamais ça !" },
    { emoji: "📺", label: "Tu visites le site officiel de YouTube", danger: false, explain: "✅ YouTube est un site officiel et connu. Pas de danger ici !" },
    { emoji: "💾", label: "Une clé USB trouvée dans la rue", danger: true, explain: "🚨 Une clé USB trouvée peut être piégée ! Des pirates en posent exprès pour infecter les ordinateurs." },
    { emoji: "🔄", label: "Mise à jour Windows depuis les Paramètres", danger: false, explain: "✅ Les mises à jour officielles de Windows protègent ton ordi. Toujours les accepter !" },
    { emoji: "🎮", label: "Télécharger un jeu piraté sur un site inconnu", danger: true, explain: "🦠 Les jeux piratés cachent souvent des virus ! Joue seulement aux jeux officiels ou gratuits légaux." },
    { emoji: "📱", label: "App téléchargée depuis l'App Store officiel", danger: false, explain: "✅ Les magasins officiels (App Store, Google Play) vérifient les apps. C'est beaucoup plus sûr !" },
    { emoji: "🔗", label: "Un lien bizarre reçu sur WhatsApp de ton ami", danger: true, explain: "⚠️ Même un ami peut envoyer un virus sans le savoir ! Demande-lui avant de cliquer." },
    { emoji: "🌐", label: "Site web avec cadenas 🔒 et adresse connue", danger: false, explain: "✅ Cadenas + adresse officielle = connexion sécurisée. Tu peux naviguer en confiance !" },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(null);

  const check = (danger) => {
    if (chosen !== null) return;
    const ok = danger === threats[step].danger;
    if (ok) setScore(s => s + 1);
    setChosen(danger);
    setTimeout(() => { setChosen(null); if (step + 1 >= threats.length) setDone(true); else setStep(s => s + 1); }, 2000);
  };

  if (done) return <GameDone score={score} total={threats.length} onDone={onDone} color={color} />;
  const t = threats[step];

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🦠 Les Virus et les Méchants — {step + 1}/{threats.length}</div>
      <div style={{ textAlign: "center", padding: "18px 14px", background: `${color}12`, borderRadius: 18, border: `2.5px dashed ${color}`, marginBottom: 12 }}>
        <div style={{ fontSize: "3rem", marginBottom: 8 }}>{t.emoji}</div>
        <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "#333", lineHeight: 1.5 }}>{t.label}</div>
      </div>
      {chosen !== null ? (
        <div style={{ padding: "12px 14px", borderRadius: 12, background: chosen === t.danger ? "#f0fff8" : "#fff1f1", border: `2px solid ${chosen === t.danger ? "#10b981" : "#f87171"}`, fontSize: "0.85rem", fontWeight: 600, color: chosen === t.danger ? "#065f46" : "#991b1b", lineHeight: 1.5, textAlign: "center" }}>
          {t.explain}
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => check(true)} style={{ flex: 1, ...gBtn("#f87171"), fontSize: "1rem", padding: "12px" }}>🦠 DANGER !</button>
          <button onClick={() => check(false)} style={{ flex: 1, ...gBtn("#10b981"), fontSize: "1rem", padding: "12px" }}>✅ C'est OK !</button>
        </div>
      )}
    </div>
  );
}
function GameNetwork({ onDone, color }) {
  const tools = [{ id: "fw", name: "Firewall 🔥", cost: 2, val: 40 }, { id: "av", name: "Antivirus 🛡️", cost: 1, val: 25 }, { id: "vpn", name: "VPN 🔒", cost: 1, val: 20 }, { id: "ids", name: "IDS/IPS 🔍", cost: 2, val: 35 }, { id: "2fa", name: "2FA 📱", cost: 1, val: 30 }];
  const [budget, setBudget] = useState(5); const [owned, setOwned] = useState([]); const [result, setResult] = useState(null);
  const total = owned.reduce((s, d) => s + d.val, 0);
  const add = (t) => { if (budget < t.cost || owned.find(o => o.id === t.id)) return; setBudget(b => b - t.cost); setOwned(p => [...p, t]); };
  const sim = () => setResult(total >= 70 ? "defended" : "breached");
  if (result) return (<div style={{ textAlign: "center", padding: "10px 0" }}><div style={{ fontSize: "2.5rem", marginBottom: 8 }}>{result === "defended" ? "🏆" : "💥"}</div><div style={{ fontSize: "1.1rem", fontWeight: 900, color: result === "defended" ? color : "#f87171", marginBottom: 8 }}>{result === "defended" ? "RÉSEAU DÉFENDU! 🎉" : "Réseau compromis... 😢"}</div><div style={{ fontSize: "0.82rem", color: "#666", marginBottom: 14 }}>{result === "defended" ? "Firewall + IDS est essentiel!" : "Un Firewall est INDISPENSABLE!"}</div><button onClick={onDone} style={gBtn(color)}>Continuer ➜</button></div>);
  return (<div><div style={{ fontSize: "0.82rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>💰 Budget: {budget} pts — Choisis tes défenses!</div><div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 7, marginBottom: 12 }}>{tools.map(t => { const o = owned.find(x => x.id === t.id); return (<button key={t.id} onClick={() => add(t)} disabled={!!o || budget < t.cost} style={{ padding: "9px", borderRadius: 10, border: `2px solid ${o ? "#10b981" : color}44`, background: o ? "#f0fff8" : "#fff", cursor: o || budget < t.cost ? "not-allowed" : "pointer", opacity: budget < t.cost && !o ? 0.5 : 1, fontSize: "0.82rem", fontWeight: 700, color: o ? "#10b981" : "#555" }}><div>{t.name}</div><div style={{ fontSize: "0.7rem", color: o ? "#10b981" : "#999" }}>{o ? "✓ Installé" : `${t.cost} pts`}</div></button>); })}</div>{owned.length > 0 && <div style={{ height: 8, background: "#f0f0f0", borderRadius: 99, overflow: "hidden", marginBottom: 10 }}><div style={{ width: `${Math.min(total, 100)}%`, height: "100%", background: `linear-gradient(90deg,#f87171,${color})`, borderRadius: 99, transition: "width 0.3s" }} /></div>}<button onClick={sim} disabled={owned.length === 0} style={{ ...gBtn(color), width: "100%", opacity: owned.length === 0 ? 0.5 : 1 }}>⚡ Lancer la Simulation!</button></div>);
}
function GamePhone({ onDone, color }) {
  const apps = [
    {
      name: "🎮 MegaGame Pro", category: "Jeu",
      permissions: [
        { icon: "📷", label: "Accès à la caméra", needed: false },
        { icon: "🎤", label: "Accès au micro", needed: false },
        { icon: "📍", label: "Localisation GPS", needed: false },
        { icon: "📶", label: "Accès à Internet", needed: true },
      ],
      tip: "Un jeu n'a pas besoin de ta caméra, ton micro ou ta localisation ! Refuse ces permissions.",
    },
    {
      name: "🗺️ NaviMaps", category: "Navigation",
      permissions: [
        { icon: "📍", label: "Localisation GPS", needed: true },
        { icon: "📷", label: "Accès à la caméra", needed: false },
        { icon: "📒", label: "Accès aux contacts", needed: false },
        { icon: "📶", label: "Accès à Internet", needed: true },
      ],
      tip: "Une app de navigation a besoin de ta localisation et d'Internet, mais pas de ta caméra ou tes contacts !",
    },
    {
      name: "🤳 PhotoFun", category: "Photo",
      permissions: [
        { icon: "📷", label: "Accès à la caméra", needed: true },
        { icon: "🖼️", label: "Accès aux photos", needed: true },
        { icon: "📒", label: "Accès aux contacts", needed: false },
        { icon: "📍", label: "Localisation GPS", needed: false },
      ],
      tip: "Une app photo a besoin de ta caméra et tes photos, mais pas de tes contacts ou ta localisation !",
    },
    {
      name: "🔦 Lampe Torche", category: "Utilitaire",
      permissions: [
        { icon: "📍", label: "Localisation GPS", needed: false },
        { icon: "📒", label: "Accès aux contacts", needed: false },
        { icon: "📶", label: "Accès à Internet", needed: false },
        { icon: "📷", label: "Accès à la caméra", needed: false },
      ],
      tip: "🚨 Une lampe torche ne devrait avoir besoin d'AUCUNE permission ! Si elle en demande beaucoup, c'est suspect.",
    },
  ];

  const [appIdx, setAppIdx] = useState(0);
  const [choices, setChoices] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const toggle = (label) => { if (submitted) return; setChoices(c => ({ ...c, [label]: !c[label] })); };

  const submit = () => {
    const app = apps[appIdx];
    let s = 0;
    app.permissions.forEach(p => {
      const allowed = !!choices[p.label];
      if (allowed === p.needed) s++;
    });
    setScore(sc => sc + s);
    setSubmitted(true);
    setTimeout(() => {
      const next = appIdx + 1;
      setChoices({});
      setSubmitted(false);
      if (next >= apps.length) setDone(true);
      else setAppIdx(next);
    }, 3000);
  };

  if (done) return <GameDone score={score} total={apps.reduce((s, a) => s + a.permissions.length, 0)} onDone={onDone} color={color} />;
  const app = apps[appIdx];

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>📱 Mon Téléphone et Moi — App {appIdx + 1}/{apps.length}</div>
      {/* Faux écran smartphone */}
      <div style={{ borderRadius: 18, background: "#1c1c1e", padding: "12px", marginBottom: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.25)" }}>
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <div style={{ fontSize: "1.8rem" }}>{app.name.split(" ")[0]}</div>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#fff" }}>{app.name}</div>
          <div style={{ fontSize: "0.68rem", color: "#888" }}>{app.category} · Veut accéder à :</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {app.permissions.map(p => {
            const allowed = !!choices[p.label];
            const correct = submitted && allowed === p.needed;
            const wrong = submitted && allowed !== p.needed;
            return (
              <div key={p.label} onClick={() => toggle(p.label)}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderRadius: 11, background: submitted ? (correct ? "#1a3a2a" : "#3a1a1a") : allowed ? "#1a2a3a" : "#2c2c2e", border: `1.5px solid ${submitted ? (correct ? "#10b981" : "#f87171") : allowed ? color : "#444"}`, cursor: submitted ? "default" : "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: "1.1rem" }}>{p.icon}</span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#ddd" }}>{p.label}</span>
                </div>
                <div style={{ fontSize: "0.75rem", fontWeight: 700, color: submitted ? (correct ? "#10b981" : "#f87171") : allowed ? color : "#666" }}>
                  {submitted ? (correct ? "✅" : `❌ ${p.needed ? "Nécessaire" : "Pas besoin"}`) : (allowed ? "✅ Autorisé" : "❌ Refusé")}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {submitted ? (
        <div style={{ padding: "10px 12px", borderRadius: 11, background: `${color}15`, border: `1px solid ${color}44`, fontSize: "0.8rem", fontWeight: 600, color: "#444", lineHeight: 1.5, textAlign: "center" }}>
          💡 {app.tip}
        </div>
      ) : (
        <button onClick={submit}
          style={{ ...gBtn(color), width: "100%" }}>
          ✅ Valider mes choix
        </button>
      )}
    </div>
  );
}

function GameRGPD({ onDone, color }) {
  const items = [
    { q: "🇪🇺 RGPD veut dire...", opts: ["Réseau Global de Protection des Données", "Règlement Général sur la Protection des Données", "Règles Générales Pour les Données", "Registre Général de Protection Digitale"], a: 1, emoji: "📜" },
    { q: "🔍 Tu veux savoir quelles données Google a sur toi. Tu as le droit de...", opts: ["Rien faire, c'est impossible à savoir", "Demander à Google de te communiquer toutes tes données (droit d'accès)", "Payer un avocat pour obtenir ça", "Supprimer ton compte uniquement"], a: 1, emoji: "🔎" },
    { q: "❌ Tu veux qu'un site supprime tes données. C'est le...", opts: ["Droit à l'oubli (droit à l'effacement)", "Droit de rectification", "Droit à la portabilité", "Droit d'opposition au marketing"], a: 0, emoji: "🗑️" },
    { q: "📧 Un site t'envoie des pubs non désirées. Tu peux...", opts: ["Rien faire, c'est normal", "T'opposer et demander l'arrêt immédiat (droit d'opposition)", "Payer pour arrêter les pubs", "Seulement bloquer l'adresse email"], a: 1, emoji: "🚫" },
    { q: "🏛️ En France, qui protège tes données personnelles ?", opts: ["Le ministère de l'Intérieur", "La CNIL (Commission Nationale de l'Informatique et des Libertés)", "Interpol", "L'Union Européenne directement"], a: 1, emoji: "🛡️" },
    { q: "💶 Une entreprise viole le RGPD. Elle risque jusqu'à...", opts: ["Une simple avertissement", "100€ d'amende", "4% de son chiffre d'affaires mondial ou 20M€", "Fermeture immédiate"], a: 2, emoji: "⚖️" },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "⚖️ Bien connu tes droits!" : "💡 Relis le RGPD!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>⚖️ Défend tes Droits Numériques ! — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}><span style={{ fontSize: "1.3rem", marginRight: 6 }}>{items[step].emoji}</span>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}

function GameIoT({ onDone, color }) {
  const items = [
    { q: "🏠 Tu installes une caméra connectée chez toi. La première chose à faire c'est...", opts: ["La brancher et tester", "Changer immédiatement le mot de passe par défaut (admin/1234)", "La connecter au WiFi public", "Activer l'accès à distance"], a: 1, emoji: "🔐" },
    { q: "💡 Une ampoule connectée bon marché ne reçoit plus de mises à jour. Le risque c'est...", opts: ["Qu'elle éclaire moins bien", "Qu'elle soit piratée via des failles jamais corrigées", "Qu'elle consomme plus d'électricité", "Aucun risque, c'est juste une ampoule"], a: 1, emoji: "⚠️" },
    { q: "🌐 Le meilleur moyen de sécuriser tes objets IoT sur ton réseau c'est...", opts: ["Mettre le même mot de passe partout", "Les mettre sur un réseau WiFi séparé (réseau invité/VLAN)", "Couper Internet quand tu ne les utilises pas", "Acheter un antivirus pour chaque objet"], a: 1, emoji: "🛡️" },
    { q: "🤖 Un botnet, c'est...", opts: ["Un réseau de robots aspirateurs connectés", "Un réseau de milliers d'appareils infectés contrôlés par un pirate", "Un logiciel antivirus automatique", "Un protocole de sécurité IoT"], a: 1, emoji: "💻" },
    { q: "🎙️ Ton assistant vocal (Alexa, Google Home) t'écoute en permanence. Pour réduire ce risque...", opts: ["L'éteindre définitivement", "Désactiver le micro quand tu ne l'utilises pas / vérifier l'historique vocal", "Parler à voix basse", "Ne rien dire de secret dans la maison"], a: 1, emoji: "🔇" },
    { q: "📊 En 2016, l'attaque DDoS 'Mirai' a utilisé des milliers de caméras mal sécurisées pour...", opts: ["Espionner des personnes célèbres", "Rendre inaccessibles Amazon, Twitter et Spotify", "Voler des données bancaires", "Envoyer des emails de phishing"], a: 1, emoji: "⚡" },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🏠 Maison connectée sécurisée!" : "⚠️ Tes objets sont vulnérables!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🏠 Sécurise ta Maison Connectée — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}><span style={{ fontSize: "1.3rem", marginRight: 6 }}>{items[step].emoji}</span>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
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
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🧠 Tu résistes à la manipulation!" : "❌ Le pirate t'aurait manipulé!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🎭 Simulateur d'Ingénierie Sociale — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 14, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}><span style={{ fontSize: "1.3rem", marginRight: 6 }}>{items[step].emoji}</span>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}

function GameDeepfake({ onDone, color }) {
  const items = [
    {
      emoji: "🎬", title: "Une vidéo montre un chanteur célèbre tenant des propos très choquants",
      indices: ["👀 Les yeux ne clignent presque jamais", "💆 La peau semble trop lisse, irréelle", "👄 La bouche ne bouge pas naturellement"],
      q: "Cette vidéo est-elle probablement VRAIE ou un DEEPFAKE ?",
      verdict: "fake", explain: "🤖 Yeux fixes, peau parfaite, bouche bizarre = signes classiques d'un deepfake IA. Ne partage jamais sans vérifier !"
    },
    {
      emoji: "📸", title: "Une photo de catastrophe circule sur les réseaux sociaux",
      indices: ["🌩️ Les nuages ont des formes impossibles", "🏠 Les bâtiments ont des fenêtres déformées", "👥 Certaines personnes ont trop de doigts"],
      q: "Cette image est-elle RÉELLE ou GÉNÉRÉE par IA ?",
      verdict: "fake", explain: "🤖 L'IA rate souvent les détails : doigts, fenêtres, textures. Ces indices révèlent une image générée !"
    },
    {
      emoji: "📰", title: "Un article avec le logo d'un grand journal, auteur et date visibles",
      indices: ["📰 Source officielle et connue", "📅 Date, auteur et lieu mentionnés", "🔗 Lien vers le site officiel du journal"],
      q: "Cet article est-il plutôt FIABLE ou SUSPECT ?",
      verdict: "real", explain: "✅ Source officielle + auteur identifié + date = plus fiable. Mais vérifie toujours en allant sur le vrai site !"
    },
    {
      emoji: "🗣️", title: "Un message vocal ressemble à la voix de ta mère — elle demande de l'argent urgent",
      indices: ["🎙️ La voix semble légèrement robotique", "⏰ Message très urgent et inhabituel", "💸 Demande d'argent par vocal sans appel direct"],
      q: "Ce message vocal est-il VRAI ou un CLONE VOCAL IA ?",
      verdict: "fake", explain: "🚨 L'IA peut cloner n'importe quelle voix ! Si quelqu'un demande de l'argent par message vocal : rappelle-le en direct immédiatement !"
    },
    {
      emoji: "🌍", title: "Une vidéo d'actualité d'une grande chaîne TV avec journaliste identifié",
      indices: ["📺 Chaîne vérifiable et connue", "🎤 Journaliste avec nom affiché à l'écran", "📍 Lieu et contexte vérifiables"],
      q: "Cette vidéo est-elle plutôt FIABLE ou SUSPECTE ?",
      verdict: "real", explain: "✅ Chaîne officielle + journaliste identifié = plus crédible. Mais même les vraies chaînes peuvent se tromper — vérifie toujours !"
    },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(null);

  const check = (verdict) => {
    if (chosen !== null) return;
    const ok = verdict === items[step].verdict;
    if (ok) setScore(s => s + 1);
    setChosen(verdict);
    setTimeout(() => { setChosen(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 2200);
  };

  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  const it = items[step];

  return (
    <div>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 8, textAlign: "center" }}>🤖 L'IA et les Deepfakes — {step + 1}/{items.length}</div>
      <div style={{ padding: "12px 14px", background: `${color}12`, borderRadius: 16, border: `2px dashed ${color}`, marginBottom: 10 }}>
        <div style={{ textAlign: "center", fontSize: "2rem", marginBottom: 6 }}>{it.emoji}</div>
        <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#333", marginBottom: 10, textAlign: "center", lineHeight: 1.4 }}>{it.title}</div>
        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#888", marginBottom: 6, textTransform: "uppercase" }}>🔍 Indices observés :</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {it.indices.map((ind, i) => (
            <div key={i} style={{ fontSize: "0.8rem", fontWeight: 600, color: "#555", padding: "4px 8px", borderRadius: 7, background: "#fff", border: "1px solid #e0e8ff" }}>{ind}</div>
          ))}
        </div>
      </div>
      <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#333", marginBottom: 8, textAlign: "center" }}>{it.q}</div>
      {chosen !== null ? (
        <div style={{ padding: "11px 14px", borderRadius: 12, background: chosen === it.verdict ? "#f0fff8" : "#fff1f1", border: `2px solid ${chosen === it.verdict ? "#10b981" : "#f87171"}`, fontSize: "0.83rem", fontWeight: 600, color: chosen === it.verdict ? "#065f46" : "#991b1b", lineHeight: 1.5, textAlign: "center" }}>
          {it.explain}
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => check("real")} style={{ flex: 1, ...gBtn("#10b981"), fontSize: "0.9rem" }}>✅ Vrai / Fiable</button>
          <button onClick={() => check("fake")} style={{ flex: 1, ...gBtn("#8b5cf6"), fontSize: "0.9rem" }}>🤖 Faux / IA</button>
        </div>
      )}
    </div>
  );
}

function GameCrypto({ onDone, color }) {
  const msgs = [{ c: "KHOOR", a: "HELLO" }, { c: "PHHW", a: "MEET" }, { c: "FIBA", a: "EHAZ" }];
  const [step, setStep] = useState(0); const [val, setVal] = useState(""); const [fb, setFb] = useState(null); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [tries, setTries] = useState(0);
  const check = () => { const ok = val.toUpperCase() === msgs[step].a; if (ok) { setFb("🔓 Déchiffré!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); if (step + 1 >= msgs.length) setDone(true); else setStep(s => s + 1); }, 700); } else { const newTries = tries + 1; setTries(newTries); if (newTries >= 3) { setFb("💡 Bonne réponse: " + msgs[step].a); setTimeout(() => { setFb(null); setVal(""); setTries(0); if (step + 1 >= msgs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Essaie encore... (" + (3 - newTries) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return <GameDone score={score} total={msgs.length} onDone={onDone} color={color} />;
  if (step >= msgs.length || !msgs[step]) return null;
  return (<div><div style={{ textAlign: "center", marginBottom: 10 }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 6 }}>{step + 1}/{msgs.length} — César +3</div><div style={{ fontFamily: "monospace", fontSize: "2rem", fontWeight: 900, color, letterSpacing: "0.3em", padding: "12px", background: `${color}15`, borderRadius: 12, border: `2px solid ${color}44`, color: "#333" }}>{msgs[step].c}</div></div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ display: "flex", gap: 8 }}><input value={val} onChange={e => setVal(e.target.value.toUpperCase())} onKeyDown={e => e.key === "Enter" && check()} placeholder="Tape ta réponse..." style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: `2px solid ${color}55`, fontSize: "0.9rem", fontFamily: "monospace", outline: "none", background: "#fff", color: "#333" }} /><button onClick={check} style={gBtn(color)}>OK ➜</button></div></div>);
}
function GamePentest({ onDone, color }) {
  const items = [
    { q: "Tu reçois un SMS: 'URGENT — Votre colis bloqué. Payez 2€ ici: colissimo-secure.tk'. C'est...", opts: ["Légitime, La Poste utilise des liens courts", "Du smishing (phishing par SMS) — NE CLIQUE PAS", "Peut-être vrai, vérifie en cliquant", "Du spam normal"], a: 1 },
    { q: "Un email dit: 'Votre Paypal suspendu dans 24h! Connectez-vous ICI.' L'URL est paypal-secure-login.ru. C'est...", opts: ["Urgent, connecte-toi vite", "Du phishing — l'URL n'est pas paypal.com", "Un test de sécurité PayPal", "Normal"], a: 1 },
    { q: "Quelqu'un t'appelle en disant être du 'support Microsoft' et demande d'installer un logiciel. Tu...", opts: ["Installes, c'est Microsoft", "Raccroches — c'est du vishing (arnaque téléphonique)", "Donnes ton mot de passe", "Laisses prendre le contrôle de ton PC"], a: 1 },
    { q: "Email de 'ton directeur': 'Virement urgent 3000€ ce soir, discret svp.' Tu...", opts: ["Fais le virement, c'est le boss", "Vérifies en appelant directement ton directeur", "Réponds à l'email pour confirmer", "Attends demain"], a: 1 },
    { q: "Quel indice prouve qu'un site est LÉGITIME ?", opts: ["Le cadenas 🔒 dans la barre", "L'URL exacte correspond au vrai domaine (ex: paypal.com)", "Un design professionnel", "Un email de confirmation reçu"], a: 1 },
  ];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🕵️ Bien détecté!" : "❌ L'arnaqueur t'aurait eu!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🕵️ Détective Anti-Arnaque — {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 12, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}

function GameCTF({ onDone, color }) {
  const chs = [{ t: "Base64", clue: "Q1RGe0Jhc2U2NF9Jc19Ob3RfRW5jcnlwdGlvbn0=", a: "base64", hint: "Base64 = codage, pas chiffrement!" }, { t: "Hash ID", clue: "5f4dcc3b5aa765d61d8327deb882cf99", a: "md5", hint: "32 caractères hex = ?" }, { t: "Port HTTPS", clue: "Quel port utilise HTTPS par défaut?", a: "443", hint: "HTTP=80, HTTPS=?" }];
  const [step, setStep] = useState(0); const [val, setVal] = useState(""); const [fb, setFb] = useState(null); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [hint, setHint] = useState(false); const [tries, setTries] = useState(0);
  const check = () => { const ok = val.toLowerCase() === chs[step].a.toLowerCase(); if (ok) { setFb("🚩 FLAG CAPTURÉ!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 800); } else { const newTries = tries + 1; setTries(newTries); if (newTries >= 3) { setFb("💡 Réponse: " + chs[step].a); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Mauvaise réponse (" + (3 - newTries) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return <GameDone score={score} total={chs.length} onDone={onDone} color={color} />;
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
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "✅ Bonne décision!" : "⚠️ L'éthique d'abord!"); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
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
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "✅ Exact!" : "💡 Pas tout à fait..."); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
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
  const check = () => { const ok = val.trim().toUpperCase() === chs[step].a.toUpperCase(); if (ok) { setFb("🚩 FLAG CAPTURÉ!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 800); } else { const t = tries + 1; setTries(t); if (t >= 3) { setFb("💡 Réponse: " + chs[step].a); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Mauvaise réponse (" + (3 - t) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return <GameDone score={score} total={chs.length} onDone={onDone} color={color} />;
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
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "🔍 Bonne déduction!" : "💡 Réfléchis encore..."); if (ok) setScore(s => s + 1); const nextStep = step + 1; setTimeout(() => { setFb(null); if (nextStep >= items.length) setDone(true); else setStep(nextStep); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  if (step >= items.length || !items[step]) return null;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🔍 Forensics Numérique — Indice {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 12, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A","B","C","D"][i]}</span>{opt}</button>)}</div></div>);
}


function renderGame(gameUrl, onDone, color) {
  const GameComponent = GAME_TYPES[gameUrl];
  if (GameComponent) return <GameComponent onDone={onDone} color={color} />;
  // Fallback : jeu externe dans une iframe
  if (gameUrl && gameUrl.startsWith("http")) {
    return (
      <div>
        <iframe src={gameUrl} style={{ width: "100%", height: 320, borderRadius: 12, border: "none" }} title="jeu" />
        <button onClick={onDone} style={{ ...gBtn(color), width: "100%", marginTop: 12 }}>Continuer ➜</button>
      </div>
    );
  }
  return <div style={{ textAlign: "center", padding: 16 }}><button onClick={onDone} style={gBtn(color)}>Continuer ➜</button></div>;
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

// ── Visionneur de cours ─────────────────────────────────────────
// course = CoursDTO depuis la BDD
function CourseViewerInline({ course, sessionColor, onDone }) {
  const [phase, setPhase] = useState("content");
  const [gameDone, setGameDone] = useState(false);
  const isGame = course.type === "game";
  const isVideo = course.type === "video";
  const hasQuiz = course.quiz?.questions?.length > 0;

  const handleGameDone = () => {
    setGameDone(true);
    if (hasQuiz) setPhase("quiz");
    else onDone({});
  };

  // Rendu contenu selon le type
  const renderContent = () => {
    if (isGame) {
      if (gameDone && !hasQuiz) return null; // prevent flash on re-render
      return renderGame(course.gameUrl, handleGameDone, sessionColor);
    }
    if (isVideo) {
      return (
        <div>
          {course.videoTitre && <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1rem", color: "#333", marginBottom: 8 }}>{course.videoTitre}</div>}
          {course.videoUrl && (
            <iframe
              src={toEmbedUrl(course.videoUrl)}
              style={{ width: "100%", aspectRatio: "16/9", borderRadius: 12, border: "none", marginBottom: 10 }}
              title={course.videoTitre || "Vidéo"} allowFullScreen
            />
          )}
          {course.videoDesc && <div style={{ fontSize: "0.85rem", color: "#666", lineHeight: 1.7, marginBottom: 10 }}>{course.videoDesc}</div>}
          <button onClick={() => setPhase("quiz")} style={{ ...gBtn(sessionColor), width: "100%" }}>🎯 Mini Quiz ➜</button>
        </div>
      );
    }
    // ── Rendu intelligent du contenu texte/HTML/JSON ──────────────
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
      } catch (e) { /* fallback text/HTML parser */ }
    }

    const ICONS = ["📖","🔍","💡","🛡️","⚡","🎯","🔐","🌐","🧠","🔑"];
    const SECTION_ICONS = ["📖","🔍","💡","🛡️","⚡","🎯","🔐","🌐","🧠","🔑","🏆","🎪"];

    // ── Parser texte brut → sections jolies ────────────────────
    // Gère aussi bien le texte avec \n que le texte continu sans saut de ligne
    const parseRawText = (raw) => {
      if (!raw || typeof raw !== 'string') return null;
      const isHTML = /<[a-z][\s\S]*>/i.test(raw);
      if (isHTML) return null;

      const DANGER_WORDS = ['attention','danger','jamais','interdit','risque','piège','arnaque','méfie','alerte','règle d\'or','critique'];
      const TIP_WORDS = ['conseil','astuce','bonne pratique','recommande','protège','proteger','sécurise','sécuriser'];
      const WARN_WORDS = ['note','remarque','exemple','concret'];

      const classifyType = (heading) => {
        const lc = heading.toLowerCase();
        return DANGER_WORDS.some(w => lc.includes(w)) ? 'danger'
          : TIP_WORDS.some(w => lc.includes(w)) ? 'tip'
          : WARN_WORDS.some(w => lc.includes(w)) ? 'warn'
          : 'normal';
      };

      // Cas 1 : texte avec sauts de ligne → split par \n
      const hasNewlines = raw.includes('\n');
      if (hasNewlines) {
        const lines = raw.split(/\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length <= 1) return null;
        const sections = [];
        let current = null;
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const isTitle = line.length < 80 && (
            line.endsWith(':') ||
            (line.length < 65 && current && current.body.length > 15) ||
            (line.length < 65 && i === 0)
          );
          if (isTitle) {
            if (current) sections.push(current);
            current = { heading: line.replace(/:$/, ''), body: '', type: classifyType(line) };
          } else {
            if (!current) current = { heading: null, body: '', type: 'normal' };
            current.body += (current.body ? ' ' : '') + line;
          }
        }
        if (current) sections.push(current);
        const result = sections.filter(s => s.body.trim().length > 0);
        return result.length > 1 ? result : null;
      }

      // Cas 2 : texte continu SANS \n → split sur les patterns de titres
      // Pattern : phrase courte (<70 chars) suivie d'un point/! suivi d'une majuscule
      // OU : "Les X..." / "Ce qu..." / "Pourquoi..." / "Comment..." en début de sentence
      const TITLE_PATTERNS = [
        // Titres typiques de cours cybersécurité
        /(?:^|(?<=\. ))(?:Les |Ce |La |Le |Un |Une |Pour |Pourquoi |Comment |Quand |Où |Qui |Que |Quoi |Il faut|Il ne faut|N'utilise|N.utilise|Règle|Astuce|Conseil|Attention|Danger|Important|Note|Exemple)[^.!?]{3,60}(?=\s*[:\—–]|\s+[A-ZÀÁÂÈÉÊËÎÏÔÙÛÜ])/g,
      ];

      // Approche plus robuste : split sur ". " + majuscule + phrase courte + ":"
      // Cherche les segments "Titre : contenu" ou "Titre. Contenu long..."
      const titleRegex = /(?:^|(?:(?:[.!?])\s+))([A-ZÀÁÂÈÉÊËÎÏÔÙÛÜ][^.!?:\n]{5,65})\s*:\s*/g;
      const splits = [];
      let match;
      let lastIndex = 0;

      // Reset et cherche tous les titres avec ":"
      const re = /([A-ZÀÁÂÈÉÊËÎÏÔÙÛÜ][^.!?\n]{5,65})\s*:\s*/g;
      while ((match = re.exec(raw)) !== null) {
        const heading = match[1].trim();
        // Filtre : le titre ne doit pas être trop long et doit sembler être un titre
        if (heading.length < 70 && heading.split(' ').length <= 12) {
          splits.push({ index: match.index, heading, endIndex: match.index + match[0].length });
        }
      }

      if (splits.length === 0) {
        // Aucun titre trouvé : essai de split par phrases longues (au moins 2)
        const sentences = raw.split(/(?<=[.!?])\s+(?=[A-ZÀÁÂÈÉÊËÎÏÔÙÛÜ])/);
        if (sentences.length < 3) return null;
        // Groupe les phrases en sections de 2-3 phrases
        const sections = [];
        for (let i = 0; i < sentences.length; i += 2) {
          const body = sentences.slice(i, i+2).join(' ').trim();
          if (body.length > 20) sections.push({ heading: null, body, type: 'normal' });
        }
        return sections.length > 1 ? sections : null;
      }

      // Reconstruit les sections à partir des splits trouvés
      const sections = [];
      for (let i = 0; i < splits.length; i++) {
        const start = splits[i].endIndex;
        const end = i + 1 < splits.length ? splits[i+1].index : raw.length;
        const body = raw.slice(start, end).trim();
        if (body.length > 10) {
          sections.push({ heading: splits[i].heading, body, type: classifyType(splits[i].heading) });
        }
      }

      // Si du texte precède le premier titre, l'ajouter comme intro
      if (splits.length > 0 && splits[0].index > 30) {
        const intro = raw.slice(0, splits[0].index).trim();
        if (intro.length > 20) sections.unshift({ heading: null, body: intro, type: 'normal' });
      }

      return sections.length > 1 ? sections : null;
    };

    // ── Rendu d'un bloc de texte avec inline styling ────────────
    const renderInlineText = (text, color) => {
      if (!text) return null;
      // Gras **...**
      const parts = text.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((p, i) => p.startsWith('**') && p.endsWith('**')
        ? <strong key={i} style={{ color: '#1e293b', fontWeight: 800 }}>{p.slice(2,-2)}</strong>
        : <span key={i}>{p}</span>
      );
    };

    // ── Rendu sections parsées ──────────────────────────────────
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
          // Format JSON array [{heading, detail}]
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
          if (parsed && parsed.length > 0) {
            return renderParsedSections(parsed, sessionColor);
          }
          // HTML riche → rendu avec CSS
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
    if (!course.quiz || !course.quiz.questions?.length) {
      return <div style={{ textAlign: "center", padding: 16 }}><button onClick={() => onDone({})} style={gBtn(sessionColor)}>Continuer ➜</button></div>;
    }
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

function CoursOptionnels({ bonusCourses, bonusCompleted, finalQuizDone, onMarkRead, color }) {
  const [view, setView] = useState(null); // null=grid, cours=article

  if (!finalQuizDone) {
    return (
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"60px 20px", gap:16, textAlign:"center" }}>
        <div style={{ fontSize:48 }}>🔒</div>
        <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:"1.1rem", color:"#1e293b" }}>Cours Optionnels verrouillés</div>
        <div style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.55)", maxWidth:280, lineHeight:1.6 }}>
          Complète le Quiz Final pour déverrouiller 4 cours de cybersécurité approfondis !
        </div>
      </div>
    );
  }

  if (view) {
    const cours = bonusCourses.find(c => c.id === view);
    if (!cours) return null;
    return (
      <div style={{ animation:"fadeUp 0.3s ease both" }}>
        <style>{CO_STYLES}</style>
        <button onClick={() => setView(null)} style={{ display:"inline-flex", alignItems:"center", gap:7, padding:"6px 14px", borderRadius:8, fontSize:12, fontWeight:600, color:"#64748b", background:"#f1f5f9", border:"1px solid #e2e8f0", cursor:"pointer", marginBottom:18 }}>← Retour aux cours</button>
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
            {!bonusCompleted?.[cours.id] && (
              <button onClick={() => { onMarkRead(cours.id, cours.xp || 30); setView(null); }}
                style={{ marginTop:16, width:"100%", padding:"12px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${color},${color}cc)`, color:"#fff", fontFamily:"inherit", fontWeight:800, fontSize:14, cursor:"pointer" }}>
                ✅ Cours terminé · +{cours.xp || 30} XP
              </button>
            )}
            {bonusCompleted?.[cours.id] && (
              <div style={{ marginTop:12, textAlign:"center", fontSize:12, color:"#059669", fontWeight:700 }}>✓ Cours complété</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ animation:"fadeUp 0.3s ease both" }}>
      <style>{CO_STYLES}</style>
      <div style={{ marginBottom:20 }}>
        <div style={{ fontSize:"0.6rem", fontWeight:800, color:"#64748b", letterSpacing:".1em", textTransform:"uppercase", marginBottom:6 }}>🎓 Cours Optionnels</div>
        <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:"1rem", color:"#1e293b", marginBottom:4 }}>Approfondis tes connaissances</div>
        <div style={{ fontSize:"0.75rem", color:"#64748b" }}>{Object.keys(bonusCompleted || {}).length}/{bonusCourses.length} cours complétés</div>
      </div>
      <div className="co-emb-grid">
        {bonusCourses.map(cours => {
          const done = bonusCompleted?.[cours.id];
          return (
            <div key={cours.id} className="co-emb-card" onClick={() => setView(cours.id)}>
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

// ── Spinner de chargement ──────────────────────────────────────
function LoadingScreen({ color }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: "50%", border: `4px solid ${color}33`, borderTopColor: color, animation: "spin 0.8s linear infinite" }} />
      <div style={{ fontFamily: "'Fredoka One',cursive", color, fontSize: "1rem" }}>Chargement...</div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// THEME
// ══════════════════════════════════════════════════════════════
const THEME = {
  id: "debutant", label: "Débutant 🌱", mascot: "🐣",
  nextLevel: "intermediaire",
  color: "#ff6b9d",
  grad: "linear-gradient(135deg,#ff3d7f 0%,#ff9ebb 60%,#ffcce0 100%)",
  sidebar: "linear-gradient(180deg,#c2185b 0%,#e91e8c 35%,#ff6b9d 70%,#ff9ebb 100%)",
  bg: "linear-gradient(135deg,#fff0f7 0%,#ffe4f0 50%,#ffd6e8 100%)",
};

// Cours bonus – Niveau Débutant (6–10 ans) · contenu issu du cours de sensibilisation
const BONUS_COURSES = [
  {
    id: "b0", emoji: "📱", tag: "Mon téléphone", tagClass: "badge-amber",
    title: "Mon téléphone et mes secrets", readTime: "4 min", xp: 35,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=phone&backgroundColor=ffcce0&size=200",
    desc: "Ton téléphone contient des informations personnelles. Apprends à le garder secret !",
    content: `<h2>🐣 Qu'est-ce qui est personnel sur ton téléphone ?</h2><p>Ton téléphone contient des informations très importantes : <strong>tes photos</strong>, <strong>ton adresse</strong> et <strong>le nom de ton école</strong>. Ces informations s'appellent des <strong>informations personnelles</strong>.</p><div class="co-danger-e"><p>🚨 <strong>Règle d'or :</strong> Ne partage JAMAIS tes photos, ton adresse ou le nom de ton école avec quelqu'un que tu ne connais pas dans la vraie vie !</p></div><h2>🤔 Pourquoi c'est important ?</h2><p>Imagine que tu donnes ta clé de maison à un inconnu dans la rue. C'est pareil si tu partages tes informations personnelles en ligne ! Ces informations permettent aux gens de te retrouver.</p><div class="co-tip-e"><p>💡 <strong>Conseil de super-héros :</strong> Demande toujours à un adulte de confiance (parent, professeur) avant de partager quoi que ce soit sur ton téléphone !</p></div><h2>🎮 Ce que tu peux faire</h2><ul><li>Mettre un code secret sur ton téléphone</li><li>Ne jamais laisser ton téléphone sans surveillance</li><li>Dire à tes parents si quelqu'un te demande des informations personnelles</li></ul>`
  },
  {
    id: "b1", emoji: "🌐", tag: "Internet", tagClass: "badge-cyan",
    title: "Internet n'est pas toujours vrai", readTime: "4 min", xp: 35,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=internet&backgroundColor=dbeafe&size=200",
    desc: "Certaines vidéos et informations sur internet sont fausses. Apprenons à reconnaître les vraies !",
    content: `<h2>🌈 Internet : une grande bibliothèque... mais attention !</h2><p>Internet est comme une immense bibliothèque avec des millions de livres. Mais dans cette bibliothèque, il y a des livres avec des histoires <strong>vraies</strong> et des livres avec des histoires <strong>inventées ou fausses</strong> !</p><div class="co-danger-e"><p>🚨 <strong>Attention :</strong> Certaines vidéos montrent des choses qui semblent vraies mais qui sont en réalité des trucages ou des mensonges !</p></div><h2>🕵️ Comment reconnaître une fausse information ?</h2><ul><li>Est-ce que d'autres sites disent la même chose ?</li><li>Est-ce que l'image semble bizarre ou modifiée ?</li><li>Est-ce que ça semble <em>trop</em> incroyable pour être vrai ?</li></ul><div class="co-tip-e"><p>💡 <strong>La règle magique :</strong> Si tu doutes, demande à un adulte de confiance ! Un parent ou un professeur peut t'aider à vérifier si l'information est vraie.</p></div><h2>🦸 Sois un détective du vrai !</h2><p>Avant de croire quelque chose que tu vois sur internet ou de le partager avec tes amis, prends le temps de réfléchir. Les vrais super-héros du numérique vérifient toujours leurs informations !</p>`
  },
  {
    id: "b2", emoji: "🦹", tag: "Inconnus en ligne", tagClass: "badge-red",
    title: "Les inconnus en ligne", readTime: "5 min", xp: 40,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=stranger&backgroundColor=fee2e2&size=200",
    desc: "Les gens peuvent mentir sur leur identité en ligne. Ne parle jamais à des inconnus !",
    content: `<h2>🎭 Sur internet, on ne voit pas le vrai visage des gens</h2><p>Dans la vraie vie, quand tu parles à quelqu'un, tu vois son visage. Mais sur internet, n'importe qui peut <strong>prétendre être quelqu'un qu'il n'est pas</strong>. Un adulte peut se faire passer pour un enfant de ton âge !</p><div class="co-danger-e"><p>🚨 <strong>Danger :</strong> Quelqu'un qui dit être ton ami en ligne mais que tu n'as jamais rencontré dans la vraie vie est un <strong>INCONNU</strong>. Ne lui fais pas confiance !</p></div><h2>🚫 Ce qu'il ne faut JAMAIS faire avec un inconnu en ligne</h2><ul><li>Ne lui donne jamais ton prénom, ton adresse ou ton numéro de téléphone</li><li>Ne lui envoie jamais tes photos</li><li>Ne lui dis jamais où tu vas à l'école</li><li>Ne le rencontre jamais sans un adulte</li></ul><div class="co-tip-e"><p>💡 <strong>Souviens-toi :</strong> Si quelqu'un en ligne te fait sentir mal ou te demande de garder un secret avec lui, dis-le immédiatement à un adulte que tu connais et en qui tu as confiance !</p></div><h2>💪 Tu as le droit de dire NON !</h2><p>Si quelque chose te semble bizarre ou te met mal à l'aise en ligne, tu as toujours le droit de dire non, de partir et d'en parler à un adulte. Tu es le héros de ta propre sécurité !</p>`
  },
  {
    id: "b3", emoji: "😊", tag: "Gentillesse", tagClass: "badge-green",
    title: "Être gentil en ligne", readTime: "4 min", xp: 35,
    image: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=kindness&backgroundColor=d1fae5&size=200",
    desc: "Les mots peuvent blesser même derrière un écran. Sois toujours respectueux en ligne !",
    content: `<h2>💬 Les mots ont du pouvoir, même sur internet</h2><p>Quand tu parles à quelqu'un en ligne, tu ne le vois pas, mais <strong>il ressent vraiment ce que tu lui dis</strong>. Un message méchant peut faire autant de mal qu'une parole blessante dans la vraie vie.</p><div class="co-danger-e"><p>🚨 <strong>C'est du cyberharcèlement :</strong> Envoyer des messages méchants répétés à quelqu'un sur internet. C'est une chose sérieuse et les adultes peuvent intervenir !</p></div><h2>🌟 Les règles du bon comportement en ligne</h2><ul><li>Écris des messages comme si la personne était juste devant toi</li><li>Ne partage jamais les photos des autres sans leur permission</li><li>Si tu vois quelqu'un être méchant avec un autre, dis-le à un adulte</li><li>Utilise des mots gentils et encourageants</li></ul><div class="co-tip-e"><p>💡 <strong>Le test du miroir :</strong> Avant d'envoyer un message, demande-toi : "Est-ce que j'aimerais que quelqu'un me dise ça ?" Si la réponse est non, ne l'envoie pas !</p></div><h2>🦸 Sois un héros numérique !</h2><p>Les vrais héros du monde numérique traitent tout le monde avec gentillesse et respect. Si tu vois quelqu'un être harcelé en ligne, parles-en à un adulte. Tu peux faire la différence !</p>`
  },
];

// ══════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ══════════════════════════════════════════════════════════════
export default function DashboardEnfantDebutant() {
  const routerNavigate = useNavigate();
  const tokenUser = getUserFromToken();

  // ── État profil ──────────────────────────────────────────────
  const [userId, setUserId] = useState(null);

  // ── Recommandations IA (une seule fois par niveau) ──────────────
  const {
    recommendations: recoData,
    loading: recoLoading,
    showModal: showRecoModal,
    triggerRecommendation,
    consultRecommendation,
    closeModal: closeRecoModal,
  } = useRecommendationOnce({ userId, role: 'ENFANT', level: 'DEBUTANT' });

  const [profile, setProfile] = useState({
    prenom: tokenUser?.prenom || tokenUser?.name || "",
    nom: tokenUser?.nom || tokenUser?.family_name || "",
    email: tokenUser?.email || "",
    age: tokenUser?.age != null ? tokenUser.age : "",
    profession: tokenUser?.profession || "",
  });

  // ── Sessions & données BDD ────────────────────────────────────
  const [sessions, setSessions] = useState([]);   // SessionDTO[] enrichis avec theme visuel
  const [finalQuizQuestions, setFinalQuizQuestions] = useState([]);  // questions du quiz final
  const [loading, setLoading] = useState(true);

  // ── État progression (persisté dans localStorage) ─────────────
  const STORAGE_KEY = "cyberkids_debutant_progress";
  const CACHE_VERSION = "v3"; // v3 = BDD source de vérité, localStorage jamais utilisé pour init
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
  // levelUpUnlocked : initialisé à false, la BDD est la seule source de vérité (loadProgressionFromDB le met à jour)
  const [levelUpUnlocked, setLevelUpUnlocked] = useState(false);
  const [activeBonusCourse, setActiveBonusCourse] = useState(null);
  const [bonusCompleted, setBonusCompleted] = useState({});
  const [finalQuizDone, setFinalQuizDone] = useState(false);
  const [finalQuizScore, setFinalQuizScore] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showFinalQuiz, setShowFinalQuiz] = useState(false);

  // Sauvegarder la progression à chaque changement (après toutes les déclarations useState)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      _v: CACHE_VERSION,
      sessions: [...completed.sessions],
      courses: completed.courses,
      xp,
      bonusCompleted,
      bonusUnlocked,
      finalQuizDone,
      finalQuizScore,
      levelUpUnlocked,
    }));
  }, [completed, xp, bonusCompleted, bonusUnlocked, finalQuizDone, finalQuizScore, levelUpUnlocked]);

  // ── Navigation ───────────────────────────────────────────────
  const [activeView, setActiveView] = useState("dashboard");
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [subView, setSubView] = useState("home");

  // ── Navbar ───────────────────────────────────────────────────
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // ── Notifications API (polling 30s) ──────────────────────────
  const { notifications: apiNotifs, unreadCount: apiUnread, addNotification, markAllRead, markRead: markOneRead, refresh: refreshNotifs } = useNotifications();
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

  // 2. Sessions ENFANT DEBUTANT + quiz final + progression BDD
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        // Sessions complètes avec cours, quiz et options
        const res = await api.get("/api/sessions?niveau=DEBUTANT&profil=ENFANT");
        const raw = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.content) ? res.data.content : [];

        // Enrichir chaque session avec un thème visuel (couleur/emoji) selon son ordre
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
          // PAS les sessions complétées. On n'écrase pas la progression locale.
          // La complétion réelle est chargée via /api/progression/DEBUTANT (loadProgressionFromDB).

          // Cours complétés (via user_answers)
          const completedCoursIds = d.completedCoursIds || [];
          if (completedCoursIds.length > 0) {
            const coursMap = {};
            enriched.forEach(ses => {
              (ses.cours || []).forEach(c => {
                if (completedCoursIds.includes(c.id))
                  coursMap[`${ses.id}-${c.id}`] = true;
              });
            });
            if (Object.keys(coursMap).length > 0)
              setCompleted(p => ({ ...p, courses: { ...p.courses, ...coursMap } }));
          }

          // XP depuis la BDD (prendre le max, jamais régresser)
          if (d.xp > 0) setXp(prev => Math.max(prev, d.xp));

          // Quiz final (ne jamais passer de true à false)
          if (d.finalQuiz?.done) {
            setFinalQuizDone(true);
            setBonusUnlocked(true);
            if (d.finalQuiz.score > 0)
              setFinalQuizScore(prev => prev || { score: d.finalQuiz.score, total: 100 });
          }

        } catch (e) {
          console.warn("Progression non chargée:", e.message);
        }

        // Quiz final : agrégation de 15 questions depuis TOUS les quiz FINAL des sessions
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
  // SAUVEGARDE BDD — Actions utilisateur
  // ══════════════════════════════════════════════════════════════

  /**
   * Enregistrer l'inscription à une session (user_sessions)
   * POST /api/sessions/{sessionId}/enroll  — si l'endpoint existe
   * Fallback : l'enrollment est géré par le backend lors du premier accès
   */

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
      await api.post("/api/progression/DEBUTANT", payload);
    } catch (e) { console.warn("Progression non sauvegardée:", e.message); }
  };

  const loadProgressionFromDB = async (uid) => {
    try {
      const res = await api.get("/api/progression/DEBUTANT");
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

    // NOTE: le bloc level-status/DEBUTANT a été supprimé car il utilisait
    // l'endpoint PRO qui confondait le quiz de positionnement avec le quiz final
    // enfant, marquant toutes les sessions comme terminées dès le login.
  };

  const enrollInSession = async (backendSessionId) => {
    if (!userId || !backendSessionId) return;
    try {
      await api.post(`/api/sessions/${backendSessionId}/enroll`, { userId });
    } catch (e) {
      // Endpoint optionnel — pas bloquant
    }
  };

  /**
   * Sauvegarder les réponses d'un mini-quiz (après cours)
   * POST /api/user-answers
   */
  const saveUserAnswer = async ({ questionId, selectedOptionId, isCorrect, competenceTag }) => {
    if (!userId || !questionId) return;
    try {
      await api.post("/api/user-answers", {
        userId: userId,
        questionId: questionId,
        selectedOptionId: selectedOptionId ?? null,
        isCorrect,
        competenceType: competenceTag || null,
        dateAnswered: new Date().toISOString(),
      });
    } catch (e) {
      console.warn("UserAnswer non sauvegardé:", e.message);
    }
  };

  /**
   * Sauvegarder le score d'un quiz de session ou final
   * POST /api/scores
   */
  const saveScore = async ({ quizId, scoreValue, total }) => {
    if (!userId || !quizId) return;
    try {
      const pct = total > 0 ? (scoreValue / total) * 100 : 0;
      await api.post("/api/scores", {
        user: { id: userId },
        quiz: { id: quizId },
        score: pct,
        datePassage: new Date().toISOString(),
      });
    } catch (e) {
      console.warn("Score non sauvegardé:", e.message);
    }
  };

  /**
   * Soumettre un quiz de session complet via l'endpoint LearningService
   * POST /api/child-learning/submit-quiz?userId={id}
   * Body : [{ questionId, answerOption (id de l'option) }]
   */
  const submitSessionQuiz = async (sessionId, answersObj) => {
    if (!userId || !answersObj) return;
    try {
      // answersObj : { questionIndex: { questionId, optionId, isCorrect } }
      const payload = Object.values(answersObj).map(a => ({
        questionId: a.questionId,
        answerOption: a.optionId,
      }));
      await api.post(`/api/learning/general-quiz/${sessionId}/submit?userId=${userId}`, payload);
    } catch (e) {
      console.warn("Quiz session non soumis:", e.message);
    }
  };

  /**
   * Soumettre le quiz final
   */
  const submitFinalQuiz = async (answersObj) => {
    if (!userId || !answersObj) return;
    try {
      // Sauvegarder chaque réponse dans user_answers
      const savePromises = Object.values(answersObj).map(a =>
        api.post("/api/sessions/pro/save-answer", {
          questionId:     a.questionId,
          selectedOption: a.optionId ? String(a.optionId) : "",
          isCorrect:      a.isCorrect ?? false,
          competenceType: a.competenceType || "quiz-final-debutant",
        }).catch(() => {})
      );
      await Promise.all(savePromises);

      // Soumettre aussi via l'endpoint learning pour le score global
      const payload = Object.values(answersObj).map(a => ({
        questionId:   a.questionId,
        answerOption: a.optionId,
      }));
      const lastSession = sessions[sessions.length - 1];
      if (lastSession?.id) {
        await api.post(`/api/learning/general-quiz/${lastSession.id}/submit?userId=${userId}&isFinal=true`, payload);
      }
    } catch (e) {
      console.warn("Quiz final non soumis:", e.message);
    }
  };

  /**
   * Mise à jour du niveau utilisateur après quiz final réussi
   * POST /api/users/level
   */
  const updateUserLevel = async (niveau) => {
    try {
      await api.post("/api/users/level", { niveau });
    } catch (e) {
      console.warn("Niveau non mis à jour:", e.message);
    }
  };

  // ══════════════════════════════════════════════════════════════
  // LOGIQUE PROGRESSION FRONTEND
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
      { id: "s4", icon: "🎯", text: "Quiz Final débloqué — Teste tes connaissances !", time: "Il y a 1 min", read: true, cond: allSessionsDone && !finalQuizDone },
      { id: "s5", icon: "🏆", text: "Quiz Final complété — Passe au niveau suivant !", time: "Il y a 1 min", read: true, cond: finalQuizDone },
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
    // Sauvegarder immédiatement en BDD (sessions + xp)
    if (userId) {
      try {
        await api.post("/api/progression/DEBUTANT", {
          completedSessions: [...new Set([...completed.sessions, idx])],
          courses:           completed.courses,
          bonusCompleted,
          bonusUnlocked,
          xp,
          finalQuizDone,
          finalQuizScore:    finalQuizScore?.score || 0,
          finalQuizTotal:    finalQuizScore?.total || 0,
          levelUpUnlocked,
        });
      } catch(e) { console.warn("Save session completion:", e.message); }
    }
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
      api.post("/api/progression/DEBUTANT", {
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
    // finalQuizDone est encore false → c'est bien la 1ère tentative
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

    // Sauvegarder le score en BDD avec label pour que le backend puisse vérifier
    if (userId) {
      try {
        await api.post("/api/scores", {
          user: { id: userId },
          score: Math.round((score / total) * 100),
          label: "Quiz Final Niveau DEBUTANT",
          datePassage: new Date().toISOString(),
        });
      } catch (e) { console.warn("Labeled score non sauvegardé:", e.message); }
    }

    await updateUserLevel("INTERMEDIAIRE");

    // ── Enregistrer les XP du niveau Débutant dans User.nbXp ──────────
    if (userId && xp > 0) {
      try {
        await api.post("/api/users/xp", { xp, niveau: "DEBUTANT" });
      } catch(e) { console.warn("Save XP DEBUTANT:", e.message); }
    }

    // Sauvegarder la progression en BDD
    if (userId) {
      try {
        await api.post("/api/progression/DEBUTANT", {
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

  const navigate = (id) => {
    setActiveView(id); setActiveSessionId(null);
    setSubView("home"); setShowFinalQuiz(false);
  };

  const selectSession = (id) => {
    setActiveSessionId(id);
    setSubView("home");
    setActiveView("dashboard");
    setShowFinalQuiz(false);
    // Note: enroll is NOT called here — opening a session ≠ completing it
    // enroll is only called in completeSession (after quiz passed)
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

  const onLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userLevel");
    routerNavigate("/");
  };

  const onLevelUp = async () => {
    try {
      // Tente la mise à jour (idempotent : même niveau → autorisé)
      // Si le niveau est déjà INTERMEDIAIRE (mis à jour après le quiz), le backend l'accepte.
      await updateUserLevel("INTERMEDIAIRE");
      localStorage.setItem("userLevel", "intermediaire");
      try {
        const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...d, hasLeveledUp: true }));
      } catch {}
      routerNavigate("/DashboardEnfantIntermediaire");
    } catch (err) {
      // Si le backend refuse (ex: déjà à ce niveau ou token expiré),
      // on navigue quand même si le quiz final a été validé localement.
      console.warn("[onLevelUp] Backend level update warning:", err.message);
      localStorage.setItem("userLevel", "intermediaire");
      routerNavigate("/DashboardEnfantIntermediaire");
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
  // RENDU PRINCIPAL
  // ══════════════════════════════════════════════════════════════

  const renderContent = () => {
    if (loading) return <LoadingScreen color={THEME.color} />;

    // ── Quiz Final ──────────────────────────────────────────────
    if (showFinalQuiz) return (
      <div style={{ maxWidth: 600, margin: "0 auto", animation: "fadeUp 0.4s ease both" }}>
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 22, padding: "22px", border: `3px solid ${THEME.color}44`, boxShadow: `0 8px 30px ${THEME.color}22` }}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: "3rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>🏆</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.4rem", color: THEME.color, marginBottom: 6 }}>Quiz Final — Niveau Débutant!</div>
            <div style={{ fontSize: "0.8rem", color: "#aaa" }}>
              {finalQuizQuestions.length > 0 ? `${finalQuizQuestions.length} questions` : "Chargement des questions..."} · 45s/question · Score ≥70% pour débloquer le niveau suivant
            </div>
          </div>
          {finalQuizQuestions.length > 0
            ? <GeneralQuiz questions={finalQuizQuestions} onDone={handleFinalQuiz} onBack={() => setShowFinalQuiz(false)} color={THEME.color} timePerQ={45} title="Quiz Final" isFinalQuiz={true} />
            : <LoadingScreen color={THEME.color} />
          }
        </div>
      </div>
    );

    // ── Cours Bonus ─────────────────────────────────────────────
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
            ? <button onClick={() => { const newBonus = { ...bonusCompleted, [activeBonusCourse.id]: true }; const newXp = xp + activeBonusCourse.xp; setBonusCompleted(newBonus); setXp(newXp); setSubView("home"); if (userId) api.post("/api/progression/DEBUTANT", { completedSessions: [...completed.sessions], courses: completed.courses, bonusCompleted: newBonus, bonusUnlocked: true, xp: newXp, finalQuizDone, finalQuizScore: finalQuizScore?.score || 0, finalQuizTotal: finalQuizScore?.total || 0, levelUpUnlocked }).catch(e => console.warn("Save bonus:", e.message)); }} style={{ ...gBtn("#f59e0b"), width: "100%" }}>✅ Valider +{activeBonusCourse.xp} XP ➜</button>
            : <div style={{ textAlign: "center", padding: "12px", background: "#d1fae5", borderRadius: 12, fontFamily: "'Fredoka One',cursive", color: "#065f46" }}>🎉 Déjà complété!</div>}
        </div>
      </div>
    );

    // ── Vue cours ───────────────────────────────────────────────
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
              // ── Sauvegarder TOUTES les réponses du mini-quiz en BDD ──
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
              // ── XP dynamique selon score au quiz ──────────────────────
              const baseXp   = activeCourse.xp || 0;
              const correct  = payload?.score  ?? 0;
              const total    = payload?.total  ?? 0;
              const earnedXp = total === 0
                ? baseXp
                : correct === 0
                  ? 0
                  : Math.round(baseXp * (correct / total));
              completeCourse(activeSession.id, activeCourse.id, earnedXp);
              setActiveCourseId(null);
              setSubView("home");
            }}
          />
        </div>
      </div>
    );

    // ── Quiz de session ─────────────────────────────────────────
    if (subView === "quiz" && activeSession) {
      // Chercher le quiz FINAL de cette session dans la BDD
      // La session retournée par GET /api/sessions/{id} contient ses quizs
      // On utilise les questions du quiz NORMAL (quiz de session = dernier quiz NORMAL lié à session)
      const sessionQuizQuestions = activeSession.cours
        ?.flatMap(c => c.quiz?.questions || [])
        .filter(Boolean) || [];

      // Si pas de questions trouvées, on attend
      if (sessionQuizQuestions.length === 0) {
        return (
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 22, padding: "22px", textAlign: "center" }}>
              <div style={{ color: "#aaa", marginBottom: 12 }}>Aucune question de quiz disponible pour cette session.</div>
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
                // Vérification BDD : score ≥ 70% obligatoire pour valider la session
                await submitSessionQuiz(activeSession.id, answersObj);
                completeSession(activeSession.id);
              }}
              onBack={() => setSubView("home")}
              color={activeSession.color}
              alwaysAllowContinue={true}
              timePerQ={30}
              title={activeSession.title}
            />
          </div>
        </div>
      );
    }

    // ── Vue liste cours d'une session ───────────────────────────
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

    // ── Vues de navigation ──────────────────────────────────────
    if (activeView === "achievements") return <AchievementsView sessions={sessions} completed={completed} finalQuizDone={finalQuizDone} color={THEME.color} />;
    if (activeView === "activite") return <ActiviteView sessions={sessions} completed={completed} xp={xp} color={THEME.color} />;
    if (activeView === "competences") return <CompetencesView sessions={sessions} completed={completed} />;
    if (activeView === "modules") return (
      <CoursOptionnels
        bonusCourses={BONUS_COURSES}
        bonusCompleted={bonusCompleted}
        finalQuizDone={finalQuizDone}
        color={THEME.color}
        onMarkRead={(id, xpVal) => {
          const newBonus = { ...bonusCompleted, [id]: true };
          const newXp = xp + (xpVal || 30);
          setBonusCompleted(newBonus);
          setXp(newXp);
          setBonusUnlocked(true);
          if (userId) api.post("/api/progression/DEBUTANT", {
            completedSessions: [...completed.sessions], courses: completed.courses,
            bonusCompleted: newBonus, bonusUnlocked: true, xp: newXp,
            finalQuizDone, finalQuizScore: finalQuizScore?.score || 0, finalQuizTotal: finalQuizScore?.total || 0, levelUpUnlocked,
          }).catch(() => {});
        }}
      />
    );
    if (activeView === "sessions") return (
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.9rem", color: "#aaa", marginBottom: 14 }}>🎮 SESSIONS D'APPRENTISSAGE</div>
        <SessionsList sessions={sessions} completed={completed} onSelect={selectSession} getProgress={getProgress} />
      </div>
    );

    // ── Dashboard principal ─────────────────────────────────────
    return (
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        {/* Hero */}
        <div style={{ borderRadius: 24, padding: "22px 24px", marginBottom: 16, background: "rgba(255,255,255,0.75)", backdropFilter: "blur(12px)", border: `3px solid ${THEME.color}33`, boxShadow: `0 8px 24px ${THEME.color}15`, display: "flex", alignItems: "center", gap: 18, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -20, top: -20, fontSize: "8rem", opacity: 0.06, animation: "mascotBop 4s ease-in-out infinite" }}>{THEME.mascot}</div>
          <div style={{ width: 70, height: 70, borderRadius: 22, flexShrink: 0, background: THEME.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.2rem", boxShadow: `0 8px 22px ${THEME.color}55`, animation: "mascotBop 3s ease-in-out infinite" }}>{THEME.mascot}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.4rem", color: THEME.color, marginBottom: 4 }}>Bonjour, {profile?.prenom || "Super Héros"} 🌱!</div>
            <div style={{ fontSize: "0.85rem", color: "#777", fontWeight: 600, marginBottom: 6 }}>Continue ton aventure dans la cybersécurité!</div>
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

        {/* Barre de progression globale */}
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

        {/* Liste sessions */}
        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "0.9rem", color: "#aaa", marginBottom: 12 }}>🎮 MES SESSIONS</div>
        <SessionsList sessions={sessions} completed={completed} onSelect={selectSession} getProgress={getProgress} />

        {/* Appel quiz final */}
        {allSessionsDone && !finalQuizDone && finalQuizQuestions.length > 0 && (
          <div onClick={() => setShowFinalQuiz(true)} style={{ marginTop: 14, padding: "20px", borderRadius: 20, background: `linear-gradient(135deg,${THEME.color}22,${THEME.color}10)`, border: `3px solid ${THEME.color}55`, textAlign: "center", cursor: "pointer", animation: "pulseSoft 2s ease-in-out infinite", boxShadow: `0 6px 20px ${THEME.color}25` }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 8, animation: "bounce 1s ease infinite" }}>🏆</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.2rem", color: THEME.color, marginBottom: 4 }}>Quiz Final Débloqué!</div>
            <div style={{ fontSize: "0.82rem", color: "#888" }}>Score ≥70% pour accéder au niveau Intermédiaire!</div>
          </div>
        )}

        {/* Résultat quiz final */}
        {finalQuizDone && (
          <div style={{ marginTop: 14, padding: "18px", borderRadius: 20, background: "linear-gradient(135deg,#d1fae5,#a7f3d0)", border: "2px solid #6ee7b7", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: 6 }}>🎊🏆🎊</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.2rem", color: "#065f46", marginBottom: 4 }}>Niveau Débutant Accompli!</div>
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

  // ══════════════════════════════════════════════════════════════
  // RENDU JSX
  // ══════════════════════════════════════════════════════════════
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
          onLevelUp={onLevelUp} onLogout={onLogout} onOpenProfile={() => {
            api.get("/api/users/me").then(res => {
              const d = res.data;
              setProfile(p => ({ ...p,
                prenom: d.prenom || p.prenom || "",
                nom: d.nom || p.nom || "",
                email: d.email || p.email || "",
                age: d.age != null ? d.age : (p.age || ""),
              }));
            }).catch(() => {}).finally(() => setShowProfile(true));
          }}
          onNavigate={navigate}
        />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* ── NAVBAR ── */}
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
                    <div onClick={() => { setShowProfile(true); setShowProfileDropdown(false); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#444", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = "#f5f5f8"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><span>✏️</span>Modifier profil</div>
                    <div onClick={() => { routerNavigate("/DashboardAccess"); setShowProfileDropdown(false); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#444", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = "#f5f5f8"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><span>🎮</span>Mes Niveaux</div>
                    <div style={{ height: 1, background: "#f0f0f0", margin: "6px 0" }} />
                    <div onClick={() => { localStorage.removeItem("accessToken"); localStorage.removeItem("userLevel"); routerNavigate("/"); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11, cursor: "pointer", fontSize: "0.83rem", fontWeight: 700, color: "#ef4444", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = "#fff5f5"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><span>🔓</span>Déconnecter</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contenu principal */}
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































