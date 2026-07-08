// src/pages/EnfantQuiz.jsx
// ✅ CORRIGÉ : questions hardcodées (10 questions) — plus de dépendance BDD pour le placement
//   - saveScore() et updateUserLevel() toujours appelés à la fin
//   - Plus jamais "2 questions" à cause de données BDD incomplètes

import QuizRecommendations from '../components/QuizRecommendations';
import { useState, useEffect, useRef, useCallback } from "react";
import { getLevelRoute, detectLevel } from '../utils/levelRoute';
import { getUserFromToken, getIdFromToken } from '../utils/token';
import { useNavigate } from 'react-router-dom';
import { saveScore, saveAnswers, updateUserLevel } from '../services/QuizService';
import { useQuizGuard } from '../hooks/useQuizGuard';
import QuizBlockedOverlay from '../components/QuizBlockedOverlay';
import api from '../api/axios';

const QUIZ_DURATION = 120;

// ── 10 questions de placement (hardcodées — indépendantes de la BDD) ────────
const PLACEMENT_QUESTIONS = [
  { id: null, question: "C'est quoi un mot de passe fort ? 🔐", options: ["abc123", "MonNomEtMaDate", "P@ssw0rd!Super#2024", "motdepasse"], correct: 2 },
  { id: null, question: "Quelqu'un d'inconnu t'envoie un message en ligne. Tu fais quoi ? 🤔", options: ["Tu lui donnes ton adresse", "Tu ignores et tu en parles à un adulte", "Tu réponds avec ton vrai nom", "Tu cliques sur tous ses liens"], correct: 1 },
  { id: null, question: "Que signifie le petit cadenas 🔒 dans la barre du navigateur ?", options: ["Le site est beau", "Il y a un trésor caché", "Tu dois payer pour entrer", "La connexion est sécurisée"], correct: 3 },
  { id: null, question: "Ton ami te demande ton mot de passe pour t'aider. Tu fais quoi ? 🤫", options: ["Tu le lui donnes car c'est ton ami", "Tu le partages par message", "Tu refuses, même avec les amis !", "Tu lui montres l'écran"], correct: 2 },
  { id: null, question: "Un email dit que tu as gagné un super prix ! 🎁 C'est probablement…", options: ["Vrai, tu as de la chance !", "Un piège pour voler tes infos", "Un cadeau de l'école", "Un message de tes parents"], correct: 1 },
  { id: null, question: "Quelle info est OK à partager en ligne ? 🌍", options: ["Ton adresse de maison", "Ton école et ta classe", "Ton équipe de sport préférée", "Ton numéro de téléphone"], correct: 2 },
  { id: null, question: "Qu'est-ce qu'un virus informatique ? 🦠", options: ["Une maladie des souris", "Un jeu vidéo dangereux", "Une publicité ennuyante", "Un programme qui abîme les ordinateurs"], correct: 3 },
  { id: null, question: "Pourquoi faut-il mettre à jour ses applications ? 🔄", options: ["Pour avoir de nouvelles couleurs", "Pour corriger les failles de sécurité", "Parce que c'est obligatoire", "Pour supprimer les anciens fichiers"], correct: 1 },
  { id: null, question: "Quelle est la meilleure astuce pour un mot de passe ? 🧠", options: ["Utiliser ta date de naissance", "Écrire le même partout", "Mélanger lettres, chiffres et symboles", "Mettre le nom de ton animal"], correct: 2 },
  { id: null, question: "Le meilleur super-héros de la cybersécurité, c'est… 🦸", options: ["Celui qui partage tout en ligne", "Celui qui clique sur chaque lien", "Celui qui utilise le même mot de passe", "Toi, quand tu protèges tes infos !"], correct: 3 },
];

function getLevel(score, total) {
  const pct = total > 0 ? score / total : 0;
  if (pct >= 0.8) return {
    tier: "expert", emoji: "🏆", label: "Niveau EXPERT", mascot: "🦁",
    color: "#f59e0b", bg: "#fef3c7", border: "#fbbf24", stars: 3,
    desc: "Incroyable ! Tu es un vrai expert de la cybersécurité ! Continue comme ça, champion ! 🎉",
    dashColor: "#059669", dashGrad: "linear-gradient(135deg,#065f46,#059669,#34d399)",
  };
  if (pct >= 0.5) return {
    tier: "intermediaire", emoji: "🚀", label: "Niveau INTERMÉDIAIRE", mascot: "🦊",
    color: "#3b82f6", bg: "#dbeafe", border: "#60a5fa", stars: 2,
    desc: "Bien joué ! Tu connais beaucoup de choses. Encore un peu d'entraînement et tu seras au top ! 💪",
    dashColor: "#7c3aed", dashGrad: "linear-gradient(135deg,#5b21b6,#7c3aed,#a78bfa)",
  };
  return {
    tier: "debutant", emoji: "🌱", label: "Niveau DÉBUTANT", mascot: "🐣",
    color: "#22c55e", bg: "#dcfce7", border: "#4ade80", stars: 1,
    desc: "Bravo d'avoir essayé ! Chaque champion commence au début. On va apprendre ensemble et tu vas progresser ! 🌈",
    dashColor: "#ff6b9d", dashGrad: "linear-gradient(135deg,#ff3d7f,#ff6b9d,#ffcce0)",
  };
}

function formatTime(s) {
  return `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
}

const StarIcon = ({ style }) => (
  <svg style={style} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);
const ChevronRight = ({ style }) => (
  <svg style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
  </svg>
);

const G = `
@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
button{cursor:pointer;border:none;outline:none;font-family:'Nunito',sans-serif;}
.fred{font-family:'Fredoka One',cursive;}
.nunito{font-family:'Nunito',sans-serif;}
.rainbow-text{background:linear-gradient(90deg,#f43f5e,#f97316,#eab308,#22c55e,#3b82f6,#8b5cf6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
.glass-kids{background:rgba(255,255,255,0.7);backdrop-filter:blur(16px);border:2.5px solid rgba(255,255,255,0.9);}
.dots-bg{background-image:radial-gradient(circle,rgba(255,255,255,0.6) 1px,transparent 1px);background-size:28px 28px;}
@keyframes float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-14px) rotate(2deg)}}
@keyframes bounce{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
@keyframes pop{0%{transform:scale(0.4);opacity:0}70%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}
@keyframes starPop{0%{transform:scale(0) rotate(-30deg);opacity:0}70%{transform:scale(1.25) rotate(5deg)}100%{transform:scale(1) rotate(0deg);opacity:1}}
.fl{animation:float 4s ease-in-out infinite;}
.fl2{animation:float 5s ease-in-out infinite;animation-delay:.8s;}
.fl3{animation:float 3.5s ease-in-out infinite;animation-delay:1.5s;}
.fu{animation:fadeUp .5s ease forwards;}
.pp{animation:pop .6s cubic-bezier(.175,.885,.32,1.275) forwards;}
.bounce{animation:bounce 1.5s ease-in-out infinite;}
.star1{animation:starPop .5s cubic-bezier(.175,.885,.32,1.275) forwards;animation-delay:0.1s;opacity:0;}
.star2{animation:starPop .5s cubic-bezier(.175,.885,.32,1.275) forwards;animation-delay:0.25s;opacity:0;}
.star3{animation:starPop .5s cubic-bezier(.175,.885,.32,1.275) forwards;animation-delay:0.4s;opacity:0;}
.opt-kids{background:rgba(255,255,255,0.85);border:2.5px solid rgba(255,255,255,0.9);border-radius:18px;padding:12px 15px;color:#374151;font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;text-align:left;width:100%;display:flex;align-items:center;gap:11px;transition:all .2s;box-shadow:0 3px 12px rgba(0,0,0,0.06);}
.opt-kids:hover:not(:disabled){transform:translateX(6px) scale(1.01);box-shadow:0 6px 20px rgba(0,0,0,0.1);}
.oc-kids{background:rgba(34,197,94,0.2)!important;border-color:#22c55e!important;color:#15803d!important;box-shadow:0 0 0 3px rgba(34,197,94,0.3)!important;}
.ow-kids{background:rgba(239,68,68,0.12)!important;border-color:#ef4444!important;color:#b91c1c!important;box-shadow:0 0 0 3px rgba(239,68,68,0.2)!important;}
.cbtn-kids{background:linear-gradient(135deg,#f43f5e,#f97316);color:white;font-family:'Nunito',sans-serif;font-weight:900;border-radius:50px;transition:all .25s;box-shadow:0 6px 20px rgba(244,63,94,0.4);}
.cbtn-kids:hover{transform:scale(1.05) translateY(-2px);box-shadow:0 10px 28px rgba(244,63,94,0.5);}
.badge-letter{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;flex-shrink:0;font-family:'Fredoka One',cursive;}
`;

const pageBg = {
  minHeight: "100vh",
  background: "linear-gradient(135deg,#fdf4ff 0%,#fef3c7 40%,#ecfdf5 100%)",
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: 20, position: "relative", overflow: "hidden",
  fontFamily: "'Nunito',sans-serif",
};

const FloatingEmojis = () => (
  <>
    <div className="fl" style={{ position: "fixed", top: "6%", left: "3%", fontSize: 34, pointerEvents: "none", opacity: .45 }}>🌟</div>
    <div className="fl2" style={{ position: "fixed", top: "11%", right: "4%", fontSize: 28, pointerEvents: "none", opacity: .4 }}>🛡️</div>
    <div className="fl3" style={{ position: "fixed", bottom: "14%", left: "4%", fontSize: 32, pointerEvents: "none", opacity: .4 }}>🔐</div>
    <div className="fl" style={{ position: "fixed", bottom: "8%", right: "3%", fontSize: 26, pointerEvents: "none", opacity: .35, animationDelay: "2s" }}>💡</div>
    <div className="fl2" style={{ position: "fixed", top: "48%", left: "1%", fontSize: 24, pointerEvents: "none", opacity: .3 }}>🚀</div>
    <div className="fl3" style={{ position: "fixed", top: "56%", right: "1%", fontSize: 24, pointerEvents: "none", opacity: .3 }}>🌈</div>
  </>
);

const LogoBadge = ({ small }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: small ? 8 : 12, marginBottom: small ? 0 : 24 }}>
    <div style={{ width: small ? 32 : 44, height: small ? 32 : 44, background: "linear-gradient(135deg,#f43f5e,#f97316)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(244,63,94,0.35)" }}>
      <StarIcon style={{ width: small ? 16 : 22, height: small ? 16 : 22, color: "white" }} />
    </div>
    <span className="fred rainbow-text" style={{ fontSize: small ? 13 : 19 }}>CyberKids Academy</span>
  </div>
);

const optionColors = [
  { bg: "#fef3c7", border: "#fbbf24", circleBg: "#f59e0b" },
  { bg: "#fce7f3", border: "#f472b6", circleBg: "#ec4899" },
  { bg: "#ede9fe", border: "#a78bfa", circleBg: "#8b5cf6" },
  { bg: "#d1fae5", border: "#34d399", circleBg: "#10b981" },
];

const Stars = ({ count }) => (
  <div style={{ display: "flex", justifyContent: "center", gap: 8, margin: "10px 0" }}>
    {[1, 2, 3].map(i => (
      <span key={i} className={`star${i}`} style={{
        fontSize: 34, opacity: i <= count ? 1 : 0.15,
        filter: i <= count ? "drop-shadow(0 2px 8px rgba(245,158,11,0.6))" : "none",
        display: "inline-block",
      }}>⭐</span>
    ))}
  </div>
);

// ── Nombre total de questions (toujours 10) ──────────────────────────────────
const TOTAL = PLACEMENT_QUESTIONS.length;

export default function QuizKids() {
  const [phase, setPhase] = useState("start");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const [correctFlash, setCorrectFlash] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showReco, setShowReco] = useState(false);

  // ── Anti-triche ──────────────────────────────────────────────
  const [blocked, setBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState(null);

  const intervalRef = useRef(null);
  const navigate = useNavigate();

  // Actif uniquement pendant la phase quiz et si non bloqué
  useQuizGuard(
    phase === 'quiz' && !blocked,
    (reason) => {
      setBlockReason(reason);
      setBlocked(true);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  );

  // Bloquer l'overlay avant tout autre rendu si bloqué
  if (blocked) return <QuizBlockedOverlay reason={blockReason} />;

  // Auth guard
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) navigate("/login");
  }, [navigate]);

  const endQuiz = useCallback(() => { clearInterval(intervalRef.current); setPhase("result"); }, []);
  const nextQuestion = useCallback(() => {
    if (current < TOTAL - 1) { setCurrent(c => c + 1); setSelected(null); }
    else endQuiz();
  }, [current, endQuiz]);

  useEffect(() => {
    if (phase !== "quiz") return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(intervalRef.current); endQuiz(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase, endQuiz]);

  // Sauvegarde en BDD quand le quiz se termine
  useEffect(() => {
    if (phase !== "result") return;

    const saveResultsToDB = async () => {
      const userId = getIdFromToken();
      if (!userId) return;
      setSaving(true);

      const score = PLACEMENT_QUESTIONS.reduce((a, q, i) => a + (answers[i] === q.correct ? 1 : 0), 0);
      const pct = Math.round((score / TOTAL) * 100);
      const niveau = detectLevel(score, TOTAL);
      const niveauEnum = niveau === 'expert' ? 'EXPERT' : niveau === 'intermediaire' ? 'INTERMEDIAIRE' : 'DEBUTANT';

      try {
        // ✅ positioning=true → bypass validation transition (quiz de positionnement enfant)
        await updateUserLevel(niveauEnum, true);
        await saveScore({ userId, scoreValue: pct, datePassage: new Date().toISOString(), label: 'Quiz Positionnement Enfant' });
        const answersToSave = PLACEMENT_QUESTIONS.map((q, i) => ({
          selectedOption: answers[i] !== undefined ? q.options[answers[i]] : 'Non répondu',
          isCorrect: answers[i] === q.correct,
          competenceType: 'cybersecurite-enfant',
        }));
        await saveAnswers({ userId, answers: answersToSave });
        setSaved(true);

        // ── Blocage automatique si score < 50% (niveau DÉBUTANT) ────────────
        if (pct < 50) {
          try {
            await api.post('/api/users/auto-block', { reason: 'QUIZ_FAILED_DEBUTANT' });
            // Le compte est bloqué en BDD (actif=false, niveau=DEBUTANT).
            // L'utilisateur voit son résultat normalement.
            // S'il essaie de se connecter après, le backend refusera avec :
            // "Votre compte est suspendu. Contactez l'administrateur."
          } catch (blockErr) {
            console.error('Erreur blocage automatique:', blockErr.message);
          }
        }
        // ────────────────────────────────────────────────────────────────────

      } catch (err) {
        console.error('Erreur sauvegarde:', err.message);
      } finally {
        setSaving(false);
      }
    };

    saveResultsToDB();
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    setAnswers(p => ({ ...p, [current]: idx }));
    if (idx === PLACEMENT_QUESTIONS[current]?.correct) setCorrectFlash(true);
    setTimeout(() => { setCorrectFlash(false); nextQuestion(); }, 900);
  };

  const score = PLACEMENT_QUESTIONS.reduce((a, q, i) => a + (answers[i] === q.correct ? 1 : 0), 0);
  const pct = Math.round((score / TOTAL) * 100);
  const timeUsed = QUIZ_DURATION - timeLeft;
  const danger = timeLeft <= 15;
  const warning = timeLeft <= 30 && timeLeft > 15;
  const level = getLevel(score, TOTAL);
  const timerColor = danger ? "#ef4444" : warning ? "#f97316" : "#22c55e";
  const radius = 28, circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - timeLeft / QUIZ_DURATION);

  // ── START ────────────────────────────────────────────────────────────────
  if (phase === "start") return (
    <>
      <style>{G}</style>
      <div style={pageBg} className="dots-bg">
        <FloatingEmojis />
        <div className="glass-kids fu" style={{ borderRadius: 32, padding: "40px 36px", maxWidth: 480, width: "100%", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}>
          <LogoBadge />
          <div className="bounce" style={{ fontSize: 60, marginBottom: 12 }}>🦸</div>
          <h1 className="fred" style={{ color: "#1e293b", fontSize: 27, marginBottom: 7 }}>
            Quiz <span style={{ color: "#f43f5e" }}>Cybersécurité</span> 🔐
          </h1>
          <p className="nunito" style={{ color: "#64748b", fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
            Tu veux devenir un super-héros du numérique ? C'est parti ! 🚀
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, margin: "18px 0", padding: "12px", background: "rgba(255,255,255,0.55)", borderRadius: 18, border: "2px solid rgba(255,255,255,0.9)" }}>
            {[
              { label: "Débutant", emoji: "🐣", color: "#ff6b9d", bg: "#fff0f7", border: "#ffb3d1", range: "< 50%", stars: "⭐" },
              { label: "Intermédiaire", emoji: "🦊", color: "#7c3aed", bg: "#f5f0ff", border: "#c4b5fd", range: "50–79%", stars: "⭐⭐" },
              { label: "Expert", emoji: "🦁", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", range: "≥ 80%", stars: "⭐⭐⭐" },
            ].map(l => (
              <div key={l.label} style={{ background: l.bg, border: `2px solid ${l.border}`, borderRadius: 14, padding: "10px 5px", textAlign: "center" }}>
                <div style={{ fontSize: 20 }}>{l.emoji}</div>
                <div className="fred" style={{ color: l.color, fontSize: 11, marginTop: 2 }}>{l.label}</div>
                <div style={{ fontSize: 9, marginTop: 1 }}>{l.stars}</div>
                <div className="nunito" style={{ color: "#94a3b8", fontSize: 9, fontWeight: 700, marginTop: 1 }}>{l.range}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10, marginBottom: 26 }}>
            {[["📋", `${TOTAL} questions`, "#fef3c7", "#fbbf24"], ["⏱", "2 minutes", "#fce7f3", "#f472b6"]].map(([icon, label, bg, border]) => (
              <div key={label} style={{ background: bg, border: `2px solid ${border}`, borderRadius: 16, padding: "11px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 22, marginBottom: 3 }}>{icon}</div>
                <div className="nunito" style={{ color: "#374151", fontSize: 12, fontWeight: 800 }}>{label}</div>
              </div>
            ))}
          </div>

          <button className="cbtn-kids" onClick={() => setPhase("quiz")} style={{ padding: "15px 0", fontSize: 16, width: "100%" }}>
            🎮 Commencer l'aventure !
          </button>
          <p className="nunito" style={{ color: "#94a3b8", fontSize: 11, marginTop: 10, fontWeight: 600 }}>
            ⏰ Le chronomètre démarre quand tu cliques !
          </p>
        </div>
      </div>
    </>
  );

  // ── QUIZ ─────────────────────────────────────────────────────────────────
  if (phase === "quiz") {
    const q = PLACEMENT_QUESTIONS[current];
    if (!q) return null;
    const prog = (current / TOTAL) * 100;
    return (
      <>
        <style>{G}</style>
        <div style={{
          ...pageBg,
          background: correctFlash
            ? "linear-gradient(135deg,#d1fae5,#ecfdf5,#fef9c3)"
            : "linear-gradient(135deg,#fdf4ff 0%,#fef3c7 40%,#ecfdf5 100%)",
          transition: "background 0.3s"
        }} className="dots-bg">
          <FloatingEmojis />
          <div className="glass-kids fu" style={{ borderRadius: 28, padding: "24px 28px", maxWidth: 580, width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <LogoBadge small />
              <div style={{ position: "relative", width: 68, height: 68 }}>
                <svg width="68" height="68" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="34" cy="34" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="6" />
                  <circle cx="34" cy="34" r={radius} fill="none" stroke={timerColor} strokeWidth="6"
                    strokeDasharray={circ} strokeDashoffset={dashOffset} strokeLinecap="round"
                    style={{ transition: "stroke-dashoffset 1s linear,stroke 0.3s" }}
                  />
                </svg>
                <div className="fred" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: timerColor }}>
                  {formatTime(timeLeft)}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ flex: 1, background: "#f1f5f9", borderRadius: 8, height: 9, overflow: "hidden" }}>
                <div style={{ height: 9, borderRadius: 8, background: "linear-gradient(90deg,#f43f5e,#f97316,#eab308)", width: `${prog}%`, transition: "width 0.4s ease" }} />
              </div>
              <span className="fred" style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>{current + 1}/{TOTAL} ⭐</span>
            </div>

            <div style={{ background: "linear-gradient(135deg,#fff7ed,#fdf4ff)", border: "2px solid rgba(244,63,94,0.15)", borderRadius: 18, padding: "13px 16px", marginBottom: 14 }}>
              <h2 className="nunito" style={{ color: "#1e293b", fontSize: 15, fontWeight: 900, lineHeight: 1.6 }}>{q.question}</h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {q.options.map((opt, idx) => {
                const col = optionColors[idx];
                let cls = "opt-kids";
                let extraStyle = selected === null ? { background: `${col.bg}dd`, borderColor: col.border } : {};
                if (selected !== null) {
                  if (idx === q.correct) cls += " oc-kids";
                  else if (idx === selected) cls += " ow-kids";
                }
                return (
                  <button key={idx} className={cls} style={extraStyle} onClick={() => handleAnswer(idx)} disabled={selected !== null}>
                    <span className="badge-letter" style={{
                      background: selected !== null ? (idx === q.correct ? "#22c55e" : idx === selected ? "#ef4444" : col.circleBg) : col.circleBg,
                      color: "white"
                    }}>{["A", "B", "C", "D"][idx]}</span>
                    <span style={{ flex: 1 }}>{opt}</span>
                    {selected !== null && idx === q.correct && <span style={{ fontSize: 17 }}>✅</span>}
                    {selected !== null && idx === selected && idx !== q.correct && <span style={{ fontSize: 17 }}>❌</span>}
                  </button>
                );
              })}
            </div>

            {danger && (
              <div className="fu" style={{ marginTop: 11, background: "rgba(239,68,68,0.1)", border: "2px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: "8px 14px", color: "#ef4444", fontSize: 12, fontWeight: 800, textAlign: "center" }}>
                ⏰ Dépêche-toi, le temps est presque écoulé !
              </div>
            )}
            {correctFlash && (
              <div className="pp" style={{ marginTop: 11, background: "rgba(34,197,94,0.15)", border: "2px solid rgba(34,197,94,0.4)", borderRadius: 12, padding: "8px 14px", color: "#15803d", fontSize: 14, fontWeight: 900, textAlign: "center", fontFamily: "'Fredoka One',cursive" }}>
                🎉 Bravo ! Super bonne réponse !
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // ── RESULT ───────────────────────────────────────────────────────────────
  return (
    <>
      <style>{G}</style>
      <div style={{ ...pageBg, alignItems: "flex-start", paddingTop: 32, paddingBottom: 32 }} className="dots-bg">
        <FloatingEmojis />
        <div className="glass-kids fu" style={{ borderRadius: 28, padding: "30px 34px", maxWidth: 580, width: "100%", margin: "0 auto", boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}>
          <LogoBadge />

          {saving && (
            <div style={{ marginBottom: 12, padding: "8px 14px", borderRadius: 12, background: "rgba(59,130,246,0.1)", border: "2px solid rgba(59,130,246,0.3)", color: "#1d4ed8", fontSize: 12, fontWeight: 700, textAlign: "center" }}>
              💾 Enregistrement de tes résultats...
            </div>
          )}
          {saved && !saving && (
            <div style={{ marginBottom: 12, padding: "8px 14px", borderRadius: 12, background: "rgba(34,197,94,0.1)", border: "2px solid rgba(34,197,94,0.3)", color: "#15803d", fontSize: 12, fontWeight: 700, textAlign: "center" }}>
              ✅ Résultats enregistrés !
            </div>
          )}

          <div style={{ background: level.bg, border: `3px solid ${level.border}`, borderRadius: 24, padding: "20px 22px", textAlign: "center", marginBottom: 18, boxShadow: `0 8px 30px ${level.color}28` }}>
            <div className="pp" style={{ fontSize: 56, marginBottom: 2 }}>{level.emoji}</div>
            <div className="fred" style={{ color: level.color, fontSize: 21, marginBottom: 2 }}>{level.label}</div>
            <Stars count={level.stars} />
            <p className="nunito" style={{ color: "#475569", fontSize: 13, fontWeight: 700, marginTop: 6, lineHeight: 1.5 }}>{level.desc}</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 9, marginBottom: 16 }}>
            {[
              { label: "Score", value: `${score}/${TOTAL}`, bg: "#fef3c7", border: "#fbbf24", color: "#92400e", icon: "🎯" },
              { label: "Réussite", value: `${pct}%`, bg: level.bg, border: level.border, color: level.color, icon: "📊" },
              { label: "Temps", value: formatTime(timeUsed), bg: "#ede9fe", border: "#a78bfa", color: "#5b21b6", icon: "⏱" },
            ].map(({ label, value, bg, border, color, icon }) => (
              <div key={label} style={{ background: bg, border: `2px solid ${border}`, borderRadius: 16, padding: "12px 6px", textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 3 }}>{icon}</div>
                <div className="fred" style={{ color, fontSize: 19 }}>{value}</div>
                <div className="nunito" style={{ color: "#475569", fontSize: 10, marginTop: 3, fontWeight: 800 }}>{label}</div>
              </div>
            ))}
          </div>

          <h3 className="fred" style={{ color: "#64748b", fontSize: 12, marginBottom: 7 }}>📋 Résumé de tes réponses</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 230, overflowY: "auto", marginBottom: 18, paddingRight: 3 }}>
            {PLACEMENT_QUESTIONS.map((q, i) => {
              const ok = answers[i] === q.correct;
              const na = answers[i] === undefined;
              return (
                <div key={i} style={{
                  background: ok ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.07)",
                  border: `2px solid ${ok ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.2)"}`,
                  borderRadius: 11, padding: "7px 11px", display: "flex", alignItems: "center", gap: 9
                }}>
                  <span style={{ fontSize: 15 }}>{na ? "⏰" : ok ? "✅" : "❌"}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="nunito" style={{ color: "#475569", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      Q{i + 1}: {q.question}
                    </div>
                    {!ok && !na && <div className="nunito" style={{ color: "#22c55e", fontSize: 10, marginTop: 1, fontWeight: 700 }}>✓ {q.options[q.correct]}</div>}
                    {na && <div className="nunito" style={{ color: "#f97316", fontSize: 10, marginTop: 1, fontWeight: 700 }}>Pas répondu à temps ⏰</div>}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ background: `linear-gradient(135deg,${level.dashColor}18,${level.dashColor}08)`, border: `2px solid ${level.dashColor}44`, borderRadius: 20, padding: "16px 18px", marginBottom: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.2rem", marginBottom: 6 }}>{level.mascot}</div>
            {showReco && (
              <QuizRecommendations
                userId={getIdFromToken()}
                profil="ENFANT"
                onClose={() => navigate(getLevelRoute(getUserFromToken()?.role ?? 'ENFANT'))}
              />
            )}
            <div className="nunito" style={{ fontSize: 12, color: "#94a3b8", fontWeight: 700, marginBottom: 14, marginTop: 10 }}>
              Tu vas accéder au niveau adapté à tes compétences.
            </div>
            <button
              onClick={() => {
                const lvl = detectLevel(score, TOTAL);
                localStorage.setItem('userLevel', lvl);
                navigate(getLevelRoute(getUserFromToken()?.role ?? 'ENFANT'));
              }}
              style={{
                width: "100%", padding: "16px",
                background: level.dashGrad, border: "none", borderRadius: 50,
                color: "white", fontFamily: "'Nunito',sans-serif",
                fontWeight: 900, fontSize: 16,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                boxShadow: `0 8px 24px ${level.dashColor}55`,
                cursor: "pointer", transition: "all .25s",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.03) translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1) translateY(0)"; }}
            >
              <span style={{ fontSize: 22 }}>{level.mascot}</span>
              Accéder à mon Dashboard !
              <ChevronRight style={{ width: 20, height: 20 }} />
            </button>
          </div>


        </div>
      </div>
    </>
  );
}















