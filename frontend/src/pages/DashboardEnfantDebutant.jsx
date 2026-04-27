// ═══════════════════════════════════════════════════════════════
// DashboardEnfantDebutant.jsx
// Niveau Débutant 🌱 · CyberKids Academy
// VERSION BDD — toutes les données viennent du backend Spring Boot
// Design identique à l'original
// ═══════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/token";
import api from "../api/axios";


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
  "game-pentest":   GamePentest,
  "game-ctf":       GameCTF,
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
          { k: "profession", label: "Profession / Classe", placeholder: "Ex: Élève 6ème, Étudiant...", type: "text" },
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
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState(false);

  // Première question du quiz mini
  const q = quizData?.questions?.[0];
  if (!q) return <div style={{ textAlign: "center", padding: 16 }}><button onClick={() => onDone({})} style={gBtn(color)}>Continuer ➜</button></div>;

  const opts = q.options || [];
  const correctIdx = opts.findIndex(o => o.isCorrect === true);
  const correct = sel === correctIdx;

  const pick = (i) => {
    if (sel !== null) return;
    setSel(i);
    setTimeout(() => setDone(true), 800);
  };

  if (done) return (
    <div style={{ textAlign: "center", padding: "14px 0" }}>
      <div style={{ fontSize: "2rem", marginBottom: 6 }}>{correct ? "⭐" : "💡"}</div>
      <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "1.15rem", color: correct ? color : "#f59e0b", marginBottom: 6 }}>
        {correct ? "Super! Tu as bien compris!" : "Bonne tentative! Retiens bien!"}
      </div>
      {!correct && <div style={{ fontSize: "0.82rem", color: "#666", marginBottom: 10 }}>✅ Bonne réponse: <strong>{opts[correctIdx]?.optionText}</strong></div>}
      <button onClick={() => onDone({ quizId: quizData.id, questionId: q.id, selectedOptionId: opts[sel]?.id, isCorrect: correct })} style={{ ...gBtn(color) }}>Continuer ➜</button>
    </div>
  );

  return (
    <div>
      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#444", marginBottom: 12, lineHeight: 1.5 }}>🤔 {q.questionText}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {opts.map((opt, i) => {
          let bg = "#f8faff", border = `2px solid #e0e8ff`, col = "#555";
          if (sel !== null) {
            if (i === correctIdx) { bg = "#f0fff8"; border = "2px solid #10b981"; col = "#10b981"; }
            else if (i === sel) { bg = "#fff1f1"; border = "2px solid #f87171"; col = "#f87171"; }
          }
          return (
            <button key={opt.id} onClick={() => pick(i)} disabled={sel !== null}
              style={{ padding: "11px 14px", borderRadius: 12, border, background: bg, color: col, textAlign: "left", fontSize: "0.9rem", fontWeight: 600, cursor: sel !== null ? "default" : "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 26, height: 26, borderRadius: "50%", background: sel !== null && i === correctIdx ? "#10b981" : sel === i && i !== correctIdx ? "#f87171" : color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 700, flexShrink: 0 }}>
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

// ── Quiz général (session + final) ─────────────────────────────
// questions : tableau BDD [{id, questionText, options:[{id,optionText,isCorrect}]}]
function GeneralQuiz({ questions, onDone, onBack, color, timePerQ = 30, title, alwaysAllowContinue = false }) {
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});   // { qi: { optionId, isCorrect } }
  const [phase, setPhase] = useState("quiz");
  const [t, setT] = useState(timePerQ);
  const ref = useRef();

  const total = questions.length;
  const score = Object.values(answers).filter(a => a.isCorrect).length;
  const passed = score >= Math.ceil(total * 0.6);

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
            : <button onClick={() => { setQi(0); setSel(null); setAnswers({}); setT(timePerQ); setPhase("quiz"); }} style={gBtn("#f59e0b")}>🔄 Réessayer!</button>}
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
  const items = [{ pw: "azerty", good: false }, { pw: "1234", good: false }, { pw: "Bl3u@Sol!", good: true }, { pw: "chat", good: false }, { pw: "M@gie7!", good: true }, { pw: "papa", good: false }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const check = (v) => { const ok = items[step].good === v; setFb(ok ? "✅ Bien!" : "❌ Raté!"); if (ok) setScore(s => s + 1); setTimeout(() => { setFb(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 700); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  return (<div style={{ textAlign: "center" }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10 }}>{step + 1}/{items.length} — Fort ou Faible? 💪</div>{fb && <div style={{ fontSize: "1.4rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "14px 24px", background: `${color}18`, borderRadius: 16, border: `2px dashed ${color}`, fontSize: "1.5rem", fontWeight: 900, letterSpacing: 3, marginBottom: 14, color: "#333" }}>{items[step].pw}</div><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button onClick={() => check(true)} style={gBtn("#10b981")}>💪 Fort!</button><button onClick={() => check(false)} style={gBtn("#f87171")}>😬 Faible!</button></div></div>);
}
function GameVF({ onDone, color }) {
  const items = [{ q: "Un site dit 'Tu as gagné un iPhone!'", safe: false }, { q: "Le 🔒 apparaît dans la barre", safe: true }, { q: "Un email demande ton mot de passe", safe: false }, { q: "Tu vas sur le site de ton école", safe: true }, { q: "Un inconnu te demande ton adresse", safe: false }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const check = (v) => { const ok = v === items[step].safe; setFb(ok ? "✅ Correct!" : "⚠️ Attention!"); if (ok) setScore(s => s + 1); setTimeout(() => { setFb(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  return (<div style={{ textAlign: "center" }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10 }}>{step + 1}/{items.length} — Sûr ou Dangereux?</div>{fb && <div style={{ fontSize: "1.3rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "14px", background: `${color}15`, borderRadius: 14, border: `2px dashed ${color}`, fontSize: "0.95rem", fontWeight: 700, marginBottom: 14, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button onClick={() => check(true)} style={gBtn("#10b981")}>✅ Sûr!</button><button onClick={() => check(false)} style={gBtn("#f87171")}>⚠️ Danger!</button></div></div>);
}
function GameDetective({ onDone, color }) {
  const items = [{ q: "Quel email est suspect?", opts: ["contact@gouvernement.fr", "support@g0vernement-urgent.tk", "info@mairie.fr", "admin@finances.gouv.fr"], a: 1 }, { q: "Quelle URL est sûre?", opts: ["http://paypal-securite.com", "https://www.paypal.com", "paypal.hackme.ru", "paypal-verify.xyz"], a: 1 }, { q: "Quel message est du phishing?", opts: ["Votre commande est expédiée", "URGENT! Compte supprimé en 2h!!", "Votre abonnement se renouvelle", "Merci pour votre achat"], a: 1 }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const check = (i) => { const ok = i === items[step].a; setFb(ok ? "🕵️ Bien vu!" : "❌ Raté!"); if (ok) setScore(s => s + 1); setTimeout(() => { setFb(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🕵️ {step + 1}/{items.length} — Élément suspect?</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: 10, textAlign: "center" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => check(i)} style={{ padding: "9px 12px", borderRadius: 10, border: `2px solid ${color}33`, background: "#fff", textAlign: "left", cursor: "pointer", fontFamily: "monospace", fontSize: "0.82rem", fontWeight: 600, color: "#333" }}>{opt}</button>)}</div></div>);
}
function GameStrength({ onDone, color }) {
  const items = [{ pw: "abc", label: "Très faible", pct: 5 }, { pw: "password", label: "Faible", pct: 15 }, { pw: "Pass123", label: "Moyen", pct: 45 }, { pw: "P@ssw0rd!2024", label: "Fort", pct: 85 }, { pw: "X#9mK@pZ!4qR", label: "Très fort", pct: 98 }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const check = (i) => { const ok = i === step; setFb(ok ? "⭐ Correct!" : "💡 Pas tout à fait!"); if (ok) setScore(s => s + 1); setTimeout(() => { setFb(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 700); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>Quel mot de passe est "{items[step].label}"?</div>{fb && <div style={{ textAlign: "center", fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items.map((item, i) => <button key={i} onClick={() => check(i)} style={{ padding: "9px 14px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}><div style={{ flex: 1, height: 7, background: "#f0f0f0", borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${item.pct}%`, height: "100%", background: `linear-gradient(90deg,#f87171,${color})`, borderRadius: 99 }} /></div><code style={{ fontSize: "0.8rem", color: "#555", minWidth: 100 }}>{item.pw}</code></button>)}</div></div>);
}
function GameThreat({ onDone, color }) {
  const items = [{ s: "Tu reçois un jeu gratuit par email d'un inconnu", danger: true }, { s: "Tu visites le site officiel de YouTube", danger: false }, { s: "Une clé USB trouvée dans la rue", danger: true }, { s: "Tu updates Windows depuis les paramètres", danger: false }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const check = (v) => { const ok = v === items[step].danger; setFb(ok ? "🛡️ Bon réflexe!" : "💡 Attention!"); if (ok) setScore(s => s + 1); setTimeout(() => { setFb(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  return (<div style={{ textAlign: "center" }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10 }}>{step + 1}/{items.length} — Dangereux ou OK?</div>{fb && <div style={{ fontSize: "1.2rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "14px", background: `${color}15`, borderRadius: 14, border: `2px dashed ${color}`, fontSize: "0.95rem", fontWeight: 700, marginBottom: 14, lineHeight: 1.5, color: "#333" }}>{items[step].s}</div><div style={{ display: "flex", gap: 10, justifyContent: "center" }}><button onClick={() => check(true)} style={gBtn("#f87171")}>⚠️ DANGER!</button><button onClick={() => check(false)} style={gBtn("#10b981")}>✅ C'est OK</button></div></div>);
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
function GameCrypto({ onDone, color }) {
  const msgs = [{ c: "KHOOR", a: "HELLO" }, { c: "PHHW", a: "MEET" }, { c: "FIBA", a: "EHAZ" }];
  const [step, setStep] = useState(0); const [val, setVal] = useState(""); const [fb, setFb] = useState(null); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [tries, setTries] = useState(0);
  const check = () => { const ok = val.toUpperCase() === msgs[step].a; if (ok) { setFb("🔓 Déchiffré!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); if (step + 1 >= msgs.length) setDone(true); else setStep(s => s + 1); }, 700); } else { const newTries = tries + 1; setTries(newTries); if (newTries >= 3) { setFb("💡 Bonne réponse: " + msgs[step].a); setTimeout(() => { setFb(null); setVal(""); setTries(0); if (step + 1 >= msgs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Essaie encore... (" + (3 - newTries) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return <GameDone score={score} total={msgs.length} onDone={onDone} color={color} />;
  return (<div><div style={{ textAlign: "center", marginBottom: 10 }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 6 }}>{step + 1}/{msgs.length} — César +3</div><div style={{ fontFamily: "monospace", fontSize: "2rem", fontWeight: 900, color, letterSpacing: "0.3em", padding: "12px", background: `${color}15`, borderRadius: 12, border: `2px solid ${color}44`, color: "#333" }}>{msgs[step].c}</div></div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ display: "flex", gap: 8 }}><input value={val} onChange={e => setVal(e.target.value.toUpperCase())} onKeyDown={e => e.key === "Enter" && check()} placeholder="Tape ta réponse..." style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: `2px solid ${color}55`, fontSize: "0.9rem", fontFamily: "monospace", outline: "none", background: "#fff", color: "#333" }} /><button onClick={check} style={gBtn(color)}>OK ➜</button></div></div>);
}
function GamePentest({ onDone, color }) {
  const items = [{ q: "Un client te demande de tester son site. 1ère chose?", opts: ["Scanner immédiatement", "Obtenir l'autorisation écrite", "Utiliser un proxy", "Chercher sur Google"], a: 1 }, { q: "Tu trouves une faille SQL. Tu...", opts: ["Exploites la faille", "Informes et aides à corriger", "Vends l'info", "Ignores"], a: 1 }, { q: "Phase FINALE d'un pentest?", opts: ["L'attaque", "Le rapport détaillé", "La reconnaissance", "La pause"], a: 1 }];
  const [step, setStep] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [fb, setFb] = useState(null);
  const pick = (i) => { const ok = i === items[step].a; setFb(ok ? "✅ Bonne décision!" : "⚠️ L'éthique d'abord!"); if (ok) setScore(s => s + 1); setTimeout(() => { setFb(null); if (step + 1 >= items.length) setDone(true); else setStep(s => s + 1); }, 800); };
  if (done) return <GameDone score={score} total={items.length} onDone={onDone} color={color} />;
  return (<div><div style={{ fontSize: "0.8rem", fontWeight: 700, color, marginBottom: 10, textAlign: "center" }}>🎯 Scénario {step + 1}/{items.length}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ padding: "12px", borderRadius: 12, background: `${color}15`, border: `2px dashed ${color}`, fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, lineHeight: 1.5, color: "#333" }}>{items[step].q}</div><div style={{ display: "flex", flexDirection: "column", gap: 7 }}>{items[step].opts.map((opt, i) => <button key={i} onClick={() => pick(i)} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${color}44`, background: "#fff", textAlign: "left", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, color: "#444", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>{["A", "B", "C", "D"][i]}</span>{opt}</button>)}</div></div>);
}
function GameCTF({ onDone, color }) {
  const chs = [{ t: "Base64", clue: "Q1RGe0Jhc2U2NF9Jc19Ob3RfRW5jcnlwdGlvbn0=", a: "base64", hint: "Base64 = codage, pas chiffrement!" }, { t: "Hash ID", clue: "5f4dcc3b5aa765d61d8327deb882cf99", a: "md5", hint: "32 caractères hex = ?" }, { t: "Port HTTPS", clue: "Quel port utilise HTTPS par défaut?", a: "443", hint: "HTTP=80, HTTPS=?" }];
  const [step, setStep] = useState(0); const [val, setVal] = useState(""); const [fb, setFb] = useState(null); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [hint, setHint] = useState(false); const [tries, setTries] = useState(0);
  const check = () => { const ok = val.toLowerCase() === chs[step].a.toLowerCase(); if (ok) { setFb("🚩 FLAG CAPTURÉ!"); setScore(s => s + 1); setTries(0); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 800); } else { const newTries = tries + 1; setTries(newTries); if (newTries >= 3) { setFb("💡 Réponse: " + chs[step].a); setTimeout(() => { setFb(null); setVal(""); setHint(false); setTries(0); if (step + 1 >= chs.length) setDone(true); else setStep(s => s + 1); }, 1800); } else { setFb("❌ Mauvaise réponse (" + (3 - newTries) + " essai(s) restant)"); setTimeout(() => setFb(null), 1200); } } };
  if (done) return <GameDone score={score} total={chs.length} onDone={onDone} color={color} />;
  return (<div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontSize: "0.8rem", fontWeight: 700, color }}>🚩 {chs[step].t}</span><span style={{ fontSize: "0.75rem", color: "#999" }}>{step + 1}/{chs.length}</span></div><div style={{ fontFamily: "monospace", fontSize: "0.82rem", padding: "12px", background: "#f0f0f0", borderRadius: 10, border: `2px solid ${color}44`, marginBottom: 10, wordBreak: "break-all", color: "#222" }}>{chs[step].clue}</div>{fb && <div style={{ textAlign: "center", fontSize: "1.1rem", marginBottom: 8 }}>{fb}</div>}<div style={{ display: "flex", gap: 7, marginBottom: 8 }}><input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === "Enter" && check()} placeholder="Ton flag..." style={{ flex: 1, padding: "9px 12px", borderRadius: 9, border: `2px solid ${color}55`, fontSize: "0.85rem", fontFamily: "monospace", outline: "none", background: "#fff", color: "#333" }} /><button onClick={check} style={gBtn(color)}>OK ➜</button></div><button onClick={() => setHint(!hint)} style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${color}44`, background: "transparent", color: "#999", fontSize: "0.72rem", cursor: "pointer" }}>💡 {hint ? "Cacher" : "Indice"}</button>{hint && <div style={{ marginTop: 6, padding: "7px 10px", borderRadius: 7, background: `${color}15`, border: `1px solid ${color}44`, fontSize: "0.75rem", color }}>{chs[step].hint}</div>}</div>);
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
    { id: "modules", icon: "🧩", label: "Modules" },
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
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1.1rem", color: "#fff", lineHeight: 1.1 }}>CyberKids</div>
            <div style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.75)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>Academy · {theme.label}</div>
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
          return (
            <div key={item.id} onClick={() => onNavigate(item.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 11, background: isActive ? "rgba(255,255,255,0.88)" : "transparent", cursor: "pointer", marginBottom: 2, transition: "background 0.18s", border: isActive ? `1.5px solid rgba(255,255,255,0.5)` : "1.5px solid transparent" }}>
              <div style={{ width: 30, height: 30, borderRadius: 9, background: isActive ? `linear-gradient(135deg,${theme.color},${theme.color}99)` : "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem", flexShrink: 0 }}>{item.icon}</div>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: isActive ? theme.color : "rgba(255,255,255,0.88)" }}>{item.label}</span>
              {isActive && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: theme.color }} />}
            </div>
          );
        })}
        <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em", textTransform: "uppercase", padding: "10px 6px 4px" }}>Modules</div>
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
        {bonusUnlocked && bonusCourses?.length > 0 && (
          <>
            <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "rgba(255,220,80,0.8)", letterSpacing: "0.1em", textTransform: "uppercase", padding: "10px 6px 4px" }}>✨ Cours Bonus</div>
            {bonusCourses.map(bc => {
              const isDone = bonusCompleted[bc.id];
              return (
                <div key={bc.id} onClick={() => onSelectBonus(bc)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, background: "rgba(255,220,80,0.15)", cursor: "pointer", marginBottom: 2, border: "1px solid rgba(255,220,80,0.4)", transition: "all 0.2s" }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#f59e0b,#fbbf24)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", flexShrink: 0 }}>{isDone ? "✅" : bc.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "rgba(255,255,255,0.92)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{bc.title}</div>
                    <div style={{ fontSize: "0.6rem", color: "rgba(255,220,80,0.8)" }}>{isDone ? "✓ Complété" : `+${bc.xp} XP`}</div>
                  </div>
                </div>
              );
            })}
          </>
        )}
        {allSessionsDone && !finalQuizDone && (
          <div onClick={onFinalQuiz} style={{ margin: "8px 2px", padding: "11px 12px", borderRadius: 13, background: "rgba(255,255,255,0.22)", border: "2px solid rgba(255,255,255,0.5)", cursor: "pointer", textAlign: "center", animation: "pulseSoft 2s ease-in-out infinite" }}>
            <div style={{ fontSize: "1.4rem", marginBottom: 3 }}>🏆</div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: "0.85rem", color: "#fff", marginBottom: 1 }}>Quiz Final!</div>
            <div style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.75)" }}>20 questions</div>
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
  const isGame = course.type === "game";
  const isVideo = course.type === "video";

  // Rendu contenu selon le type
  const renderContent = () => {
    if (isGame) {
      return renderGame(course.gameUrl, () => setPhase("quiz"), sessionColor);
    }
    if (isVideo) {
      return (
        <div>
          {course.videoTitre && <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: "1rem", color: "#333", marginBottom: 8 }}>{course.videoTitre}</div>}
          {course.videoUrl && (
            <iframe
              src={course.videoUrl}
              style={{ width: "100%", aspectRatio: "16/9", borderRadius: 12, border: "none", marginBottom: 10 }}
              title={course.videoTitre || "Vidéo"} allowFullScreen
            />
          )}
          {course.videoDesc && <div style={{ fontSize: "0.85rem", color: "#666", lineHeight: 1.7, marginBottom: 10 }}>{course.videoDesc}</div>}
          <button onClick={() => setPhase("quiz")} style={{ ...gBtn(sessionColor), width: "100%" }}>🎯 Mini Quiz ➜</button>
        </div>
      );
    }
    // text — parse JSON array [{heading, detail}] ou fallback HTML
    let contentBlocks = null;
    if (course.content) {
      try {
        // Le content peut venir de text_cours.content (string JSON) ou directement
        let raw = course.content;
        // Si c'est déjà un objet/array (parsé par axios), on l'utilise directement
        if (typeof raw === 'object') {
          contentBlocks = Array.isArray(raw) ? raw : null;
        } else {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) contentBlocks = parsed;
        }
      } catch (e) { /* fallback HTML */ }
    }
    const ICONS = ["📖","🔍","💡","🛡️","⚡","🎯"];
    return (
      <div>
        {contentBlocks ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
            {contentBlocks.map((block, i) => (
              <div key={i} style={{
                background: `${sessionColor}08`,
                borderRadius: 16,
                padding: "16px 18px",
                border: `2px solid ${sessionColor}22`,
                animation: `fadeUp 0.3s ease ${0.08 * i}s both`
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 10,
                    background: `linear-gradient(135deg,${sessionColor},${sessionColor}99)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "0.85rem", flexShrink: 0, boxShadow: `0 3px 8px ${sessionColor}44`
                  }}>
                    {ICONS[i % ICONS.length]}
                  </div>
                  <span style={{
                    fontSize: "0.95rem", fontWeight: 800, color: "#333",
                    fontFamily: "'Baloo 2',cursive"
                  }}>{block.heading}</span>
                </div>
                <p style={{
                  fontSize: "0.88rem", color: "#555", lineHeight: 1.8,
                  paddingLeft: 42, margin: 0, fontWeight: 500
                }}>{block.detail || block.body}</p>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{ background: `${sessionColor}08`, borderRadius: 14, padding: "16px", border: `2px solid ${sessionColor}20`, marginBottom: 14, fontSize: "0.88rem", lineHeight: 1.9, color: "#444", fontWeight: 500 }}
            dangerouslySetInnerHTML={{ __html: course.content || "" }}
          />
        )}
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

// Cours bonus – données statiques (contenu pédagogique non lié aux sessions BDD)
const BONUS_COURSES = [
  { id: "b0", emoji: "🌟", title: "Super Héros de l'Internet!", xp: 40, type: "text", content: "<p><strong>BRAVO! Tu es un Super Héros du net! 🎉</strong></p><p>Tu sais maintenant:</p><ul><li>🦸 Protéger tes mots de passe</li><li>🦸 Éviter les pièges en ligne</li><li>🦸 Être gentil avec tout le monde</li></ul><p>Continue à apprendre!</p>" },
  { id: "b1", emoji: "🎨", title: "Crée ton Avatar Sécurisé", xp: 35, type: "text", content: "<p>Un avatar = ton personnage virtuel! 🎭</p><p>Bonnes règles:</p><ul><li>✅ Pseudo inventé (pas ton vrai nom)</li><li>✅ Photo d'un dessin</li><li>✅ Pas d'infos personnelles</li></ul><p>Exemples: CyberDragon77, PixelStar42</p>" },
];

// ══════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ══════════════════════════════════════════════════════════════
export default function DashboardEnfantDebutant() {
  const routerNavigate = useNavigate();
  const tokenUser = getUserFromToken();

  // ── État profil ──────────────────────────────────────────────
  const [userId, setUserId] = useState(null);
  const [profile, setProfile] = useState({
    prenom: tokenUser?.prenom || tokenUser?.name || "",
    nom: tokenUser?.nom || tokenUser?.family_name || "",
    email: tokenUser?.email || "",
    age: tokenUser?.age || "",
    profession: tokenUser?.profession || "",
  });

  // ── Sessions & données BDD ────────────────────────────────────
  const [sessions, setSessions] = useState([]);   // SessionDTO[] enrichis avec theme visuel
  const [finalQuizQuestions, setFinalQuizQuestions] = useState([]);  // questions du quiz final
  const [loading, setLoading] = useState(true);

  // ── État progression (persisté dans localStorage) ─────────────
  const STORAGE_KEY = "cyberkids_debutant_progress";
  const loadProgress = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        sessions: new Set(saved.sessions || []),
        courses: saved.courses || {},
      };
    } catch { return { sessions: new Set(), courses: {} }; }
  };
  const [completed, setCompleted] = useState(loadProgress);
  const [xp, setXp] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}").xp || 0; } catch { return 0; }
  });
  const [showConfetti, setShowConfetti] = useState(false);
  const [badgePop, setBadgePop] = useState(null);
  const [bonusUnlocked, setBonusUnlocked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}').bonusUnlocked || false; } catch { return false; }
  });
  const [levelUpUnlocked, setLevelUpUnlocked] = useState(() => {
    try { const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); return Boolean(d.levelUpUnlocked) || (d.finalQuizDone && (d.finalQuizScore?.score >= Math.ceil((d.finalQuizScore?.total || 10) * 0.7))); } catch { return false; }
  });
  const [activeBonusCourse, setActiveBonusCourse] = useState(null);
  const [bonusCompleted, setBonusCompleted] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}').bonusCompleted || {}; } catch { return {}; }
  });
  const [finalQuizDone, setFinalQuizDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}').finalQuizDone || false; } catch { return false; }
  });
  const [finalQuizScore, setFinalQuizScore] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}').finalQuizScore || null; } catch { return null; }
  });
  const [showProfile, setShowProfile] = useState(false);
  const [showFinalQuiz, setShowFinalQuiz] = useState(false);

  // Sauvegarder la progression à chaque changement (après toutes les déclarations useState)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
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
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cyberkids_notifications') || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return [
      { id: 1, icon: "🛡️", text: "Bienvenue sur CyberKids Academy!", time: "Maintenant", read: false },
      { id: 2, icon: "⭐", text: "Commence ta première session!", time: "Il y a 1 min", read: false },
    ];
  });
  const unreadCount = Math.min(notifications.filter(n => !n.read).length, 10);
  const markAllRead = () => {
    setNotifications(p => {
      const updated = p.map(n => ({ ...n, read: true }));
      try { localStorage.setItem('cyberkids_notifications', JSON.stringify(updated)); } catch {}
      return updated;
    });
    api.put("/api/notifications/read-all").catch(() => {});
  };
  const addNotification = (text, icon = "🔔") => {
    setNotifications(p => {
      if (p.slice(0, 5).some(n => n.text === text)) return p;
      const updated = [{ id: Date.now(), icon, text, time: "À l'instant", read: false }, ...p.slice(0, 9)];
      try { localStorage.setItem('cyberkids_notifications', JSON.stringify(updated)); } catch {}
      if (userId) api.post("/api/notifications", { icon, message: text, type: "INFO" }).catch(() => {});
      return updated;
    });
  };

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
          age: d.age || p.age || "",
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

          // Sessions complétées: FUSIONNER avec localStorage (ne jamais écraser)
          const enrolledIds = d.completedSessionIds || [];
          if (enrolledIds.length > 0) {
            const newIndices = new Set();
            enriched.forEach((ses, idx) => {
              if (enrolledIds.includes(ses.id)) newIndices.add(idx);
            });
            if (newIndices.size > 0)
              setCompleted(p => ({ ...p, sessions: new Set([...p.sessions, ...newIndices]) }));
          }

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

          // Notifications depuis la BDD (endpoint dédié)
          try {
            const notifRes = await api.get("/api/notifications");
            const notifs = Array.isArray(notifRes.data) ? notifRes.data.slice(0, 10).map(n => ({
              id:   n.id,
              icon: n.icon || "🔔",
              text: n.message || n.text || "",
              time: n.createdAt ? new Date(n.createdAt).toLocaleDateString("fr-FR") : "Récemment",
              read: n.isRead || n.read || false,
            })) : [];
            if (notifs.length > 0) {
              setNotifications(notifs);
              try { localStorage.setItem('cyberkids_notifications', JSON.stringify(notifs)); } catch {}
            }
          } catch (ne) { /* fallback localStorage déjà chargé */ }

        } catch (e) {
          console.warn("Progression non chargée:", e.message);
        }

        // Quiz final : récupérer les questions du quiz FINAL de la dernière session
        // (ou de la session avec le plus grand ordre)
        if (enriched.length > 0) {
          const lastSession = enriched[enriched.length - 1];
          try {
            const quizzesRes = await api.get(`/api/quizzes?sessionId=${lastSession.id}`);
            const allQuizzes = Array.isArray(quizzesRes.data) ? quizzesRes.data : [];
            const finalQuiz = allQuizzes.find(q => q.type === "FINAL");
            if (finalQuiz?.id) {
              const qs = finalQuiz.questions || [];
              if (qs.length > 0) {
                setFinalQuizQuestions(qs);
              } else {
                const fqRes = await api.get(`/api/questions/dto?quizId=${finalQuiz.id}`);
                setFinalQuizQuestions(Array.isArray(fqRes.data) ? fqRes.data : []);
              }
            }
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
  };

  const enrollInSession = async (backendSessionId) => {
    if (!userId || !backendSessionId) return;
    try {
      // Endpoint d'enrollment : POST /api/sessions/{id}/users/{userId}
      // Si non disponible, on ignore silencieusement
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
        user: { id: userId },
        question: { id: questionId },
        selectedOption: String(selectedOptionId),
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
      const payload = Object.values(answersObj).map(a => ({
        questionId: a.questionId,
        answerOption: a.optionId,
      }));
      // Utiliser la dernière session pour le quiz final
      const lastSession = sessions[sessions.length - 1];
      if (lastSession?.id) {
        await api.post(`/api/learning/general-quiz/${lastSession.id}/submit?userId=${userId}`, payload);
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
  const activeSession = sessions.find(s => s.id === activeSessionId);
  const activeCourse = activeSession?.cours?.find(c => c.id === activeCourseId);
  const progress = totalXP > 0 ? Math.round((xp / totalXP) * 100) : 0;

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
    setFinalQuizScore({ score, total });
    setFinalQuizDone(true);
    setBonusUnlocked(true);
    setShowFinalQuiz(false);
    await submitFinalQuiz(answersObj);

    const passed = score >= Math.ceil(total * 0.7);
    if (passed) {
      setLevelUpUnlocked(true);
      addNotification("Niveau suivant débloqué!", "🚀");
      await updateUserLevel("INTERMEDIAIRE");
    }

    // Sauvegarder en BDD immédiatement avec les nouvelles valeurs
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
          levelUpUnlocked:   passed,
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
    }).catch(err => console.warn("Profil non sauvegardé:", err.message));
  };

  const onLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userLevel");
    routerNavigate("/");
  };

  const onLevelUp = () => {
    localStorage.setItem("userLevel", "intermediaire");
    routerNavigate("/DashboardEnfantIntermediaire");
  };

  const navLabel = () => {
    if (showFinalQuiz) return "🏆 Quiz Final";
    if (subView === "bonuscourse" && activeBonusCourse) return `✨ ${activeBonusCourse.title}`;
    if (subView === "course" && activeCourse) return activeCourse.title;
    if (subView === "quiz") return `🎯 Quiz — ${activeSession?.title}`;
    if (activeSession) return activeSession.title;
    return { dashboard: "🏠 Dashboard", sessions: "📚 Sessions", modules: "🧩 Modules", competences: "🧠 Compétences", achievements: "🏅 Achievements", activite: "📊 Activité" }[activeView] || "🏠 Dashboard";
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
            ? <GeneralQuiz questions={finalQuizQuestions} onDone={handleFinalQuiz} onBack={() => setShowFinalQuiz(false)} color={THEME.color} timePerQ={45} title="Quiz Final" />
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
              <div style={{ fontSize: "0.72rem", color: "#aaa" }}>+{activeCourse.xp} XP ⭐</div>
            </div>
          </div>
          <CourseViewerInline
            course={activeCourse}
            sessionColor={activeSession.color}
            onDone={async (payload) => {
              // Sauvegarder réponse mini-quiz en BDD
              if (payload?.questionId) {
                await saveUserAnswer({
                  questionId: payload.questionId,
                  selectedOptionId: payload.selectedOptionId,
                  isCorrect: payload.isCorrect,
                  competenceTag: activeCourse.quiz?.questions?.[0]?.competenceTag,
                });
              }
              completeCourse(activeSession.id, activeCourse.id, activeCourse.xp || 0);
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
                // Sauvegarder via LearningService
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
                    <span style={{ color: activeSession.color, fontWeight: 700 }}>+{course.xp} XP</span>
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
    if (activeView === "modules" || activeView === "sessions") return (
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
            <div style={{ fontSize: "0.82rem", color: "#047857" }}>Score: {finalQuizScore?.score}/{finalQuizScore?.total} {levelUpUnlocked ? "· Niveau suivant débloqué! ⬆️" : ""}</div>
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
          onLevelUp={onLevelUp} onLogout={onLogout} onOpenProfile={() => setShowProfile(true)}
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
                    {notifications.slice(0, 5).map(n => (
                      <div key={n.id} style={{ padding: "11px 16px", display: "flex", alignItems: "flex-start", gap: 10, borderBottom: "1px solid #fafafa", background: n.read ? "#fff" : `${THEME.color}08` }}>
                        <div style={{ width: 34, height: 34, borderRadius: "50%", flexShrink: 0, background: n.read ? "#f5f5f5" : `${THEME.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>{n.icon}</div>
                        <div style={{ flex: 1 }}><div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#333", marginBottom: 2 }}>{n.text}</div><div style={{ fontSize: "0.65rem", color: "#aaa" }}>{n.time}</div></div>
                        {!n.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: THEME.color, flexShrink: 0, marginTop: 4 }} />}
                      </div>
                    ))}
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
    </>
  );
}