import { useState, useEffect, useRef, useCallback } from "react";

/* ─── QUESTIONS ──────────────────────────────────────────────────────────────── */
const QUESTIONS = [
  {
    id: 1, emoji: "🔐",
    q: "C'est quoi un mot de passe ?",
    opts: [
      "Un mot qu'on crie très fort à l'entrée d'un château 📢",
      "Un secret que TOI tu connais pour accéder à ton compte 🤫",
      "Le prénom de ton chien suivi de ta date de naissance 🐶",
      "Le mot 'motdepasse' parce que c'est facile 😅",
    ],
    correct: 1,
    funRight: "Exactement ! Un bon secret, ça se garde ! 🎉",
    funWrong: "Hihihi ! Si tout le monde le sait, c'est plus un secret… 😂",
  },
  {
    id: 2, emoji: "📧",
    q: "Un email d'inconnu dit : 'Clique ici pour gagner 1 MILLION d'euros !' 💰",
    opts: [
      "Je clique VITE avant que ça disparaisse ! 💨",
      "J'en parle à mes parents et je ne clique PAS 🧑‍👧",
      "J'envoie à tous mes amis pour partager la chance 🍀",
      "J'achète des bonbons avec l'argent imaginaire 🍬",
    ],
    correct: 1,
    funRight: "Super héros de l'internet ! Les adultes sont toujours utiles ! 🦸",
    funWrong: "HA ! Si c'était vrai, tout le monde serait millionnaire ! C'est un piège ! 😜",
  },
  {
    id: 3, emoji: "💪",
    q: "Un bon mot de passe ressemble à quoi ?",
    opts: [
      "123456 — facile à mémoriser ! 🐣",
      "MonPrénom2010 — ma date de naissance 🎂",
      "L3@P!n$aut3_H@ut — bizarre mais très fort ! 🐰",
      "motdepasse — c'est littéralement ça 😐",
    ],
    correct: 2,
    funRight: "Waouh ! Tu es un vrai ninja de la sécurité ! 🥷",
    funWrong: "Les pirates devinent ça en 2 secondes ! Bip bop bip… piraté ! ⏱️😂",
  },
  {
    id: 4, emoji: "🙈",
    q: "Ton ami t'envoie son mot de passe par message. Tu fais quoi ?",
    opts: [
      "Je le note dans mon carnet avec son nom 📒",
      "Je lui dis de changer son mot de passe tout de suite ! 🚨",
      "Je le montre à toute la classe — trop marrant 🤣",
      "Je l'encadre et le mets sur mon mur de chambre 🖼️",
    ],
    correct: 1,
    funRight: "Super ! Les mots de passe ne se partagent JAMAIS ! 🤝",
    funWrong: "Oh là là ! Les mots de passe ça se dit à personne ! 🙅",
  },
  {
    id: 5, emoji: "🕸️",
    q: "C'est quoi internet ?",
    opts: [
      "Un filet géant pour attraper des papillons numériques 🦋",
      "Un réseau mondial d'ordinateurs connectés entre eux 🌐",
      "Une grosse boîte magique dans le sous-sol d'une maison 📦",
      "Les pensées des robots qui habitent dans les nuages ☁️",
    ],
    correct: 1,
    funRight: "Excellent ! Tu mérites une médaille d'or en informatique ! 🥇",
    funWrong: "Les papillons numériques, belle idée… mais non ! 😂",
  },
  {
    id: 6, emoji: "🚫",
    q: "Un inconnu sur internet te demande ton adresse. Tu réponds ?",
    opts: [
      "Oui, il veut peut-être m'envoyer des cadeaux ! 🎁",
      "Non jamais ! J'en parle à un adulte de confiance 🛡️",
      "Je donne l'adresse de mon école à la place 🏫",
      "Je réponds '42 rue des Licornes' — c'est inventé ! 🦄",
    ],
    correct: 1,
    funRight: "PARFAIT ! On ne donne jamais ses infos perso à des inconnus ! 🦸‍♀️",
    funWrong: "On ne sait jamais qui est derrière l'écran. On ne donne RIEN ! 😮",
  },
  {
    id: 7, emoji: "🦠",
    q: "Un virus informatique, c'est quoi ?",
    opts: [
      "Un ordi qui a la grippe et éternue sur ton écran 🤧",
      "Un programme méchant qui abîme ton ordinateur 💻",
      "Un film d'horreur sur des bactéries numériques 🎬",
      "Ce qui arrive quand tu manges devant ton clavier 🍕",
    ],
    correct: 1,
    funRight: "Exactement ! Un virus = un programme malveillant ! 🎊",
    funWrong: "L'image est drôle mais non ! C'est un programme malveillant ! 🤣",
  },
  {
    id: 8, emoji: "🌐",
    q: "Tu vois 'HTTPS' dans la barre du navigateur. Ça veut dire…",
    opts: [
      "Hyper Tortue Très Pressée qui Surfe 🐢💨",
      "La connexion est sécurisée et chiffrée ! ✅",
      "Le site vend des chaussures de sport 👟",
      "Ton ordi a faim et veut du chocolat 🍫",
    ],
    correct: 1,
    funRight: "WAOUH ! HTTPS = connexion sécurisée ! 🔒",
    funWrong: "La tortue pressée 😂 HTTPS = connexion sécurisée, pas de reptile ! 🐢",
  },
  {
    id: 9, emoji: "🔄",
    q: "Combien de fois peut-on réutiliser le même mot de passe ?",
    opts: [
      "Autant que possible, c'est plus simple ! 😌",
      "Jamais ! Chaque compte = un mot de passe unique 🎯",
      "2 fois maximum, puis on change 🌈",
      "Autant qu'il y a de planètes dans le système solaire 🪐",
    ],
    correct: 1,
    funRight: "Super ! 1 compte = 1 mot de passe. Comme 1 serrure = 1 clé ! 🗝️",
    funWrong: "Si un site est piraté, tous tes comptes tombent ! Domino de la catastrophe ! 🃏",
  },
  {
    id: 10, emoji: "👀",
    q: "Quelqu'un dit qu'il est 'ton ami' sur internet mais tu ne le connais pas dans la vraie vie.",
    opts: [
      "C'est un vrai ami ! Les amis virtuels ça compte ! 🥰",
      "C'est un inconnu — prudence ! J'en parle à un adulte 🧑‍🏫",
      "C'est sûrement le Père Noël en avance 🎅",
      "C'est un fantôme numérique qui cherche des amis 👻",
    ],
    correct: 1,
    funRight: "Excellent réflexe ! Sur internet, les inconnus restent des inconnus ! 🛡️",
    funWrong: "Le Père Noël numérique 😂 On ne sait jamais qui est derrière l'écran ! ⚠️",
  },
];

const QT = 90;
const TOTAL = QUESTIONS.length;

/* ─── LEVEL ──────────────────────────────────────────────────────────────────── */
// ≥70% → Expert  |  ≥40% → Intermédiaire  |  <40% → Débutant
function getLevel(pct) {
  if (pct >= 70) return {
    icon: "🏆", label: "Niveau Expert",
    color: "#a78bfa", bg: "rgba(167,139,250,.1)", border: "rgba(167,139,250,.25)",
    msg: "Extraordinaire ! Tu maîtrises déjà les bases. Direction le niveau Expert ! 🚀",
    route: "/DashboardProExpert",
    routeLabel: "Accéder au niveau Expert",
    routeIcon: "🏆",
  };
  if (pct >= 40) return {
    icon: "⭐", label: "Niveau Intermédiaire",
    color: "#34d399", bg: "rgba(52,211,153,.1)", border: "rgba(52,211,153,.25)",
    msg: "Bien joué ! Tu as de bonnes bases. Continue avec le niveau Intermédiaire ! 💪",
    route: "/DashboardProIntermediare",
    routeLabel: "Accéder au niveau Intermédiaire",
    routeIcon: "⭐",
  };
  return {
    icon: "🌱", label: "Niveau Débutant",
    color: "#f472b6", bg: "rgba(244,114,182,.1)", border: "rgba(244,114,182,.25)",
    msg: "Tout le monde commence quelque part ! Commence par les bases du niveau Débutant. 😊",
    route: "/DashboardProDebutant",
    routeLabel: "Accéder au niveau Débutant",
    routeIcon: "🌱",
  };
}

/* ─── CONFETTI ───────────────────────────────────────────────────────────────── */
const CC = ["#a78bfa","#34d399","#fbbf24","#f472b6","#60a5fa","#fb923c"];
function Confetti({ on }) {
  if (!on) return null;
  return <>
    {Array.from({ length: 60 }).map((_, i) => (
      <div key={i} style={{
        position: "fixed", top: "-12px", pointerEvents: "none", zIndex: 200,
        left: `${Math.random() * 100}%`,
        width: `${6 + Math.random() * 8}px`, height: `${6 + Math.random() * 8}px`,
        background: CC[i % CC.length],
        borderRadius: Math.random() > .5 ? "50%" : "2px",
        animation: `confettiFall ${1.4 + Math.random() * 2}s linear ${Math.random() * .9}s forwards`,
      }} />
    ))}
  </>;
}

/* ─── CSS ────────────────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Baloo+2:wght@600;700;800&display=swap');

:root {
  --bg: #07091a;
  --surface: rgba(255,255,255,0.045);
  --surface2: rgba(255,255,255,0.075);
  --surface3: rgba(255,255,255,0.03);
  --border: rgba(255,255,255,0.08);
  --border2: rgba(255,255,255,0.14);
  --text: #eef0f8;
  --text2: #8892b8;
  --text3: #434d6e;
  --purple: #a78bfa;
  --pink: #f472b6;
  --teal: #34d399;
  --amber: #fbbf24;
  --red: #f87171;
  --blue: #60a5fa;
  --r: 14px;
  --r-lg: 22px;
  --r-xl: 28px;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-font-smoothing: antialiased; }
body { font-family: 'Nunito', sans-serif; background: var(--bg); color: var(--text); }
button { cursor: pointer; border: none; outline: none; font-family: inherit; }
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,.08); border-radius: 2px; }

.baloo { font-family: 'Baloo 2', cursive; }

/* ── Page ── */
.page {
  min-height: 100vh;
  background: var(--bg);
  background-image:
    radial-gradient(ellipse 80% 55% at 10% 5%, rgba(167,139,250,.1) 0%, transparent 55%),
    radial-gradient(ellipse 60% 45% at 90% 95%, rgba(244,114,182,.08) 0%, transparent 55%),
    radial-gradient(ellipse 50% 40% at 55% 50%, rgba(52,211,153,.04) 0%, transparent 65%);
  display: flex; align-items: center; justify-content: center;
  padding: 28px 20px; position: relative;
}
.page.top { align-items: flex-start; padding-top: 36px; padding-bottom: 44px; }
.page::before {
  content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background-image: radial-gradient(rgba(255,255,255,.025) 1px, transparent 1px);
  background-size: 32px 32px;
}

/* ── Orbs ── */
.orb {
  position: fixed; border-radius: 50%; pointer-events: none; z-index: 0;
  filter: blur(80px); animation: orbF var(--d,9s) ease-in-out infinite;
  animation-delay: var(--dl,0s); opacity: .75;
}
@keyframes orbF { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-28px)} }

/* ── Card ── */
.card {
  background: rgba(11,14,32,0.88);
  backdrop-filter: blur(32px) saturate(1.4);
  -webkit-backdrop-filter: blur(32px) saturate(1.4);
  border: 1px solid rgba(167,139,250,.16);
  border-radius: var(--r-xl);
  padding: 38px 36px;
  max-width: 600px; width: 100%;
  position: relative; z-index: 1;
  box-shadow:
    0 0 0 1px rgba(255,255,255,.04) inset,
    0 28px 80px rgba(0,0,0,.65),
    0 0 60px rgba(167,139,250,.06);
}

/* ── Mascot ── */
.mascot {
  width: 96px; height: 96px; border-radius: 50%;
  background: linear-gradient(135deg, rgba(167,139,250,.2) 0%, rgba(244,114,182,.15) 100%);
  border: 1.5px solid rgba(167,139,250,.3);
  display: flex; align-items: center; justify-content: center;
  font-size: 48px;
  animation: mascotHover 3.5s ease-in-out infinite;
  box-shadow: 0 0 50px rgba(167,139,250,.2), 0 0 100px rgba(167,139,250,.06);
  position: relative;
}
@keyframes mascotHover { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-12px) rotate(2deg)} }
.mascot-shadow {
  width: 64px; height: 10px; border-radius: 50%; margin: 0 auto;
  background: radial-gradient(ellipse, rgba(167,139,250,.35) 0%, transparent 70%);
  filter: blur(5px);
  animation: shadowPulse 3.5s ease-in-out infinite;
}
@keyframes shadowPulse { 0%,100%{transform:scaleX(1);opacity:.7} 50%{transform:scaleX(.6);opacity:.3} }

/* ── Logo ── */
.logo {
  display: inline-flex; align-items: center; gap: 9px;
  padding: 6px 14px; border-radius: 99px;
  background: rgba(167,139,250,.08); border: 1px solid rgba(167,139,250,.18);
}
.logo-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: linear-gradient(135deg, #a78bfa, #f472b6);
  animation: logoDotPulse 2.2s ease-in-out infinite;
}
@keyframes logoDotPulse { 0%,100%{box-shadow:0 0 0 0 rgba(167,139,250,.4)} 50%{box-shadow:0 0 0 5px rgba(167,139,250,0)} }
.logo-text { font-size: 11px; font-weight: 800; color: var(--purple); letter-spacing: .07em; text-transform: uppercase; }

/* ── Info pills ── */
.pill {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 16px 10px; border-radius: 18px;
  background: var(--surface); border: 1px solid var(--border);
  transition: border-color .2s, background .2s;
}
.pill:hover { border-color: var(--border2); background: var(--surface2); }
.pill-icon { font-size: 22px; }
.pill-val { font-family: 'Baloo 2', cursive; font-size: 20px; font-weight: 800; }
.pill-label { font-size: 10px; font-weight: 800; color: var(--text3); text-transform: uppercase; letter-spacing: .08em; }

/* ── Bot bubble ── */
.bot-bubble {
  display: flex; gap: 13px; align-items: flex-start;
  padding: 16px 18px; border-radius: 18px;
  background: rgba(167,139,250,.06); border: 1px solid rgba(167,139,250,.14);
}
.bot-avatar {
  width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0;
  background: rgba(167,139,250,.12); border: 1px solid rgba(167,139,250,.22);
  display: flex; align-items: center; justify-content: center; font-size: 19px;
}

/* ── Start button ── */
.btn-start {
  width: 100%; padding: 17px;
  background: linear-gradient(135deg, #a78bfa 0%, #f472b6 100%);
  color: white; font-family: 'Baloo 2', cursive;
  font-size: 18px; font-weight: 800; border-radius: 16px;
  letter-spacing: .02em;
  box-shadow: 0 6px 28px rgba(167,139,250,.4);
  transition: all .2s;
}
.btn-start:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(167,139,250,.55); }
.btn-start:active { transform: translateY(0); box-shadow: 0 3px 14px rgba(167,139,250,.3); }

/* ── Buttons ── */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  padding: 12px 22px; border-radius: 12px;
  font-family: 'Baloo 2', cursive; font-size: 15px; font-weight: 700;
  transition: all .17s;
}
.btn-primary {
  background: linear-gradient(135deg, #a78bfa, #f472b6);
  color: white; box-shadow: 0 3px 20px rgba(167,139,250,.35);
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 7px 30px rgba(167,139,250,.5); }
.btn-primary:active { transform: translateY(0); }
.btn-ghost { background: var(--surface2); color: var(--text2); border: 1px solid var(--border); }
.btn-ghost:hover { background: var(--surface); color: var(--text); border-color: var(--border2); }

/* ── Topbar area ── */
.quiz-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 18px;
}
.header-info { display: flex; align-items: center; gap: 11px; }
.header-avatar {
  width: 40px; height: 40px; border-radius: 50%;
  background: rgba(167,139,250,.12); border: 1px solid rgba(167,139,250,.22);
  display: flex; align-items: center; justify-content: center; font-size: 20px;
}

/* ── Progress ── */
.prog-track {
  height: 8px; background: rgba(255,255,255,.06); border-radius: 99px; overflow: hidden;
}
.prog-fill {
  height: 100%; border-radius: 99px;
  background: linear-gradient(90deg, #a78bfa, #f472b6);
  transition: width .6s cubic-bezier(.4,0,.2,1);
  position: relative;
}
.prog-fill::after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent);
  background-size: 200% 100%;
  animation: shimmer 2s linear infinite;
}
@keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }

/* ── Step dots ── */
.step-dots { display: flex; gap: 4px; justify-content: center; margin-top: 9px; }
.step-dot { height: 6px; border-radius: 99px; transition: all .35s cubic-bezier(.34,1.56,.64,1); }

/* ── Question card ── */
.q-card {
  padding: 20px 22px; border-radius: 18px;
  background: rgba(167,139,250,.05); border: 1px solid rgba(167,139,250,.12);
  display: flex; align-items: flex-start; gap: 14px; margin-bottom: 14px;
  position: relative; overflow: hidden;
}
.q-card::after {
  content: ''; position: absolute; top: -50px; right: -50px;
  width: 130px; height: 130px; border-radius: 50%;
  background: radial-gradient(circle, rgba(244,114,182,.07) 0%, transparent 70%);
  pointer-events: none;
}
.q-icon {
  width: 52px; height: 52px; flex-shrink: 0; border-radius: 15px;
  background: var(--surface2); border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center; font-size: 26px;
  animation: iconWiggle 4s ease-in-out infinite;
}
@keyframes iconWiggle { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(3deg)} }

/* ── Answer options ── */
.ans {
  width: 100%; padding: 13px 16px;
  background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--r); color: var(--text2);
  font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 600;
  text-align: left; display: flex; align-items: center; gap: 12px;
  transition: all .17s; line-height: 1.45;
}
.ans:hover:not(:disabled) {
  background: rgba(167,139,250,.08); border-color: rgba(167,139,250,.3);
  color: var(--text); transform: translateX(5px);
}
.ans:disabled { cursor: not-allowed; }
.ans.correct {
  background: rgba(52,211,153,.1) !important;
  border-color: rgba(52,211,153,.4) !important;
  color: #34d399 !important;
  animation: ansCorrect .4s cubic-bezier(.34,1.56,.64,1);
}
.ans.wrong {
  background: rgba(248,113,113,.09) !important;
  border-color: rgba(248,113,113,.35) !important;
  color: #f87171 !important;
  animation: ansWrong .4s ease;
}
@keyframes ansCorrect { 0%{transform:scale(.97)} 60%{transform:scale(1.025)} 100%{transform:scale(1)} }
@keyframes ansWrong { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }

.ans-letter {
  width: 30px; height: 30px; border-radius: 9px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Baloo 2', cursive; font-size: 13px; font-weight: 800;
  background: rgba(255,255,255,.07); color: var(--text3);
  border: 1px solid rgba(255,255,255,.07); transition: all .2s;
}
.ans.correct .ans-letter { background: rgba(52,211,153,.2); color: #34d399; border-color: rgba(52,211,153,.35); }
.ans.wrong .ans-letter { background: rgba(248,113,113,.15); color: #f87171; border-color: rgba(248,113,113,.3); }

/* ── Feedback ── */
.feedback {
  border-radius: 14px; padding: 13px 16px;
  display: flex; align-items: flex-start; gap: 10px;
  animation: feedIn .4s cubic-bezier(.34,1.56,.64,1);
  font-size: 13px; font-weight: 700; line-height: 1.55;
}
@keyframes feedIn { 0%{transform:scale(.9) translateY(8px);opacity:0} 100%{transform:scale(1) translateY(0);opacity:1} }
.feedback.good { background: rgba(52,211,153,.09); border: 1px solid rgba(52,211,153,.22); color: #6ee7b7; }
.feedback.bad { background: rgba(251,191,36,.08); border: 1px solid rgba(251,191,36,.2); color: #fde68a; }
.feedback .fb-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }

/* ── Danger banner ── */
.danger {
  border-radius: 13px; padding: 10px 16px; margin-top: 10px;
  background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.22);
  color: #f87171; font-size: 13px; font-weight: 800; text-align: center;
  animation: feedIn .3s ease;
}

/* ── Timer ── */
.timer-pulse { animation: tPulse .7s ease-in-out infinite; }
@keyframes tPulse { 0%,100%{opacity:1} 50%{opacity:.4} }
.timer-shake { animation: tShake .5s ease infinite; }
@keyframes tShake { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-4deg)} 75%{transform:rotate(4deg)} }

/* ── Section label ── */
.section-label {
  font-size: 10px; font-weight: 800; color: var(--text3);
  text-transform: uppercase; letter-spacing: .09em; margin-bottom: 10px;
}

/* ── Separator ── */
.sep { height: 1px; background: var(--border); margin: 18px 0; }

/* ── KPI ── */
.kpi { padding: 16px 12px; border-radius: 16px; background: var(--surface2); border: 1px solid var(--border); text-align: center; }
.kpi-val { font-family: 'Baloo 2', cursive; font-size: 24px; font-weight: 800; margin-bottom: 4px; }
.kpi-label { font-size: 10px; font-weight: 800; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; }

/* ── Level badge ── */
.level-badge {
  display: inline-flex; align-items: center; gap: 9px;
  padding: 10px 24px; border-radius: 99px; border: 1.5px solid;
  font-family: 'Baloo 2', cursive; font-size: 17px; font-weight: 800;
}
.level-icon { font-size: 22px; }

/* ── Recap ── */
.recap-row {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 10px 14px; border-radius: 12px;
  font-size: 12px; font-weight: 700;
}
.recap-ok { background: rgba(52,211,153,.06); border: 1px solid rgba(52,211,153,.16); color: #6ee7b7; }
.recap-ko { background: rgba(248,113,113,.06); border: 1px solid rgba(248,113,113,.15); color: #fca5a5; }
.recap-na { background: rgba(251,191,36,.06); border: 1px solid rgba(251,191,36,.15); color: #fde68a; }

/* ── Confetti ── */
@keyframes confettiFall { 0%{transform:translateY(0) rotate(0);opacity:1} 100%{transform:translateY(110vh) rotate(720deg);opacity:0} }

/* ── Page animations ── */
@keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
@keyframes scaleIn { from{opacity:0;transform:scale(.94)} to{opacity:1;transform:scale(1)} }

.fu { animation: fadeUp .4s cubic-bezier(.4,0,.2,1) both; }
.si { animation: scaleIn .45s cubic-bezier(.34,1.56,.64,1) both; }
.d1{animation-delay:.05s} .d2{animation-delay:.1s} .d3{animation-delay:.15s}
.d4{animation-delay:.2s} .d5{animation-delay:.25s} .d6{animation-delay:.3s}

/* ── Responsive ── */
@media(max-width:540px) {
  .card { padding: 26px 18px; border-radius: 22px; }
  .kpi-val { font-size: 20px; }
  .score-big { font-size: 60px !important; }
}
`;

/* ─── TIMER RING ─────────────────────────────────────────────────────────────── */
function TimerRing({ t }) {
  const R = 24, C = 2 * Math.PI * R;
  const danger = t <= 15, warn = t <= 30 && !danger;
  const color = danger ? "#f87171" : warn ? "#fbbf24" : "#a78bfa";
  return (
    <div className={danger ? "timer-shake" : ""} style={{ position: "relative", width: 68, height: 68, flexShrink: 0 }}>
      <svg width="68" height="68" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="34" cy="34" r={R} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="5" />
        <circle cx="34" cy="34" r={R} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={C} strokeDashoffset={C * (1 - t / QT)}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s linear, stroke .3s" }}
        />
      </svg>
      <div className={danger ? "timer-pulse" : ""} style={{
        position: "absolute", inset: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Baloo 2', cursive", fontSize: danger ? 12 : 16, fontWeight: 800, color,
      }}>
        {danger ? "😱" : `${t}s`}
      </div>
    </div>
  );
}

/* ─── MAIN ───────────────────────────────────────────────────────────────────── */
export default function EnfantQuiz({ onNavigate }) {
  const [phase, setPhase] = useState("start");
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [t, setT] = useState(QT);
  const [showFb, setShowFb] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const timerRef = useRef();

  const nav = (p) => { if (onNavigate) onNavigate(p); };

  const end = useCallback(() => {
    clearInterval(timerRef.current);
    setPhase("result");
    setConfetti(true);
    setTimeout(() => setConfetti(false), 3500);
  }, []);

  const next = useCallback(() => {
    setShowFb(false);
    if (qi < TOTAL - 1) { setQi(q => q + 1); setSel(null); setT(QT); }
    else end();
  }, [qi, end]);

  useEffect(() => {
    if (phase !== "quiz") return;
    timerRef.current = setInterval(() => setT(t => {
      if (t <= 1) { clearInterval(timerRef.current); next(); return QT; }
      return t - 1;
    }), 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, next, qi]);

  const pick = (i) => {
    if (sel !== null) return;
    setSel(i); setAnswers(p => ({ ...p, [qi]: i }));
    setShowFb(true);
    setTimeout(next, 2300);
  };

  const resetQuiz = () => { setPhase("start"); setQi(0); setSel(null); setAnswers({}); setT(QT); setShowFb(false); };

  const score = QUESTIONS.reduce((a, q, i) => a + (answers[i] === q.correct ? 1 : 0), 0);
  const pct = Math.round(score / TOTAL * 100);
  const level = getLevel(pct);
  const q = phase === "quiz" ? QUESTIONS[qi] : null;

  /* ════════════════════════════════════════════════════════════════════ */
  /*  START                                                               */
  /* ════════════════════════════════════════════════════════════════════ */
  if (phase === "start") return (
    <>
      <style>{CSS}</style>
      <div className="orb" style={{ width: 360, height: 360, top: "0%", left: "-12%", background: "rgba(167,139,250,.08)", "--d": "10s" }} />
      <div className="orb" style={{ width: 280, height: 280, bottom: "0%", right: "-8%", background: "rgba(244,114,182,.07)", "--d": "13s", "--dl": "2s" }} />

      <div className="page">
        <div className="card si">

          {/* Logo */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
            <div className="logo">
              <div className="logo-dot" />
              <span className="logo-text">SafeCyber Kids</span>
            </div>
          </div>

          {/* Mascot */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, marginBottom: 28 }}>
            <div className="mascot">🤖</div>
            <div className="mascot-shadow" />
          </div>

          {/* Hero text */}
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <h1 className="baloo fu d1" style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.2, marginBottom: 8 }}>
              Quiz Cybersécurité
              <br />
              <span style={{ background: "linear-gradient(135deg,#a78bfa,#f472b6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                pour les enfants ! 🛡️
              </span>
            </h1>
            <p className="fu d2" style={{ fontSize: 14, color: "var(--text2)", fontWeight: 700 }}>
              Apprends à te protéger sur internet en t'amusant !
            </p>
          </div>

          {/* Stats pills */}
          <div className="fu d3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 22 }}>
            {[
              { icon: "📋", val: TOTAL, label: "Questions", color: "var(--purple)" },
              { icon: "⏱️", val: "90s", label: "Par question", color: "var(--pink)" },
              { icon: "🏆", val: "Badge", label: "À gagner", color: "var(--amber)" },
            ].map(({ icon, val, label, color }) => (
              <div key={label} className="pill">
                <div className="pill-icon">{icon}</div>
                <div className="pill-val" style={{ color }}>{val}</div>
                <div className="pill-label">{label}</div>
              </div>
            ))}
          </div>

          {/* Bot bubble */}
          <div className="bot-bubble fu d4" style={{ marginBottom: 24 }}>
            <div className="bot-avatar">🤖</div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text2)", lineHeight: 1.6 }}>
              <span style={{ color: "var(--purple)", fontWeight: 900 }}>Cyber-Bot</span> ici !{" "}
              Je vais te poser des questions sur la sécurité sur internet.{" "}
              <span style={{ color: "var(--text)" }}>Aucun stress, on rigole ET on apprend !</span> 😄
            </p>
          </div>

          {/* CTA */}
          <button className="btn-start fu d5" onClick={() => setPhase("quiz")}>
            🚀 C'est parti !
          </button>

          <p className="fu d6" style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", fontWeight: 800, marginTop: 14, letterSpacing: ".03em" }}>
            Chrono de 90 s par question — bonne chance !
          </p>
        </div>
      </div>
    </>
  );

  /* ════════════════════════════════════════════════════════════════════ */
  /*  QUIZ                                                                */
  /* ════════════════════════════════════════════════════════════════════ */
  if (phase === "quiz") {
    const isCorrect = sel === q.correct;
    const prog = (qi / TOTAL) * 100;

    return (
      <>
        <style>{CSS}</style>
        <div className="orb" style={{ width: 300, height: 300, top: "3%", left: "-8%", background: "rgba(167,139,250,.07)", "--d": "11s" }} />
        <div className="orb" style={{ width: 240, height: 240, bottom: "5%", right: "-6%", background: "rgba(244,114,182,.06)", "--d": "14s", "--dl": "1.5s" }} />

        <div className="page">
          <div className="card" style={{ maxWidth: 620 }}>

            {/* Header */}
            <div className="quiz-header">
              <div className="header-info">
                <div className="header-avatar">🤖</div>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "var(--purple)", textTransform: "uppercase", letterSpacing: ".08em" }}>SafeCyber Kids</div>
                  <div className="baloo" style={{ fontSize: 14, color: "var(--text2)", fontWeight: 700 }}>
                    Question <span style={{ color: "var(--text)", fontWeight: 800 }}>{qi + 1}</span> / {TOTAL}
                  </div>
                </div>
              </div>
              <TimerRing t={t} />
            </div>

            {/* Progress */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 11, fontWeight: 700, color: "var(--text3)" }}>
                <span>{qi} répondue{qi > 1 ? "s" : ""}</span>
                <span>{TOTAL - qi} restante{TOTAL - qi > 1 ? "s" : ""}</span>
              </div>
              <div className="prog-track">
                <div className="prog-fill" style={{ width: `${prog}%` }} />
              </div>
              <div className="step-dots">
                {QUESTIONS.map((_, i) => (
                  <div key={i} className="step-dot" style={{
                    width: i === qi ? 20 : 7,
                    background: i < qi ? "var(--purple)" : i === qi ? "var(--pink)" : "rgba(255,255,255,.07)",
                  }} />
                ))}
              </div>
            </div>

            {/* Question */}
            <div className="q-card">
              <div className="q-icon">{q.emoji}</div>
              <h2 className="baloo" style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", lineHeight: 1.45, flex: 1, paddingTop: 3 }}>
                {q.q}
              </h2>
            </div>

            {/* Options */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
              {q.opts.map((opt, i) => {
                let cls = "ans";
                if (sel !== null) {
                  if (i === q.correct) cls += " correct";
                  else if (i === sel) cls += " wrong";
                }
                return (
                  <button key={i} className={cls} onClick={() => pick(i)} disabled={sel !== null}>
                    <span className="ans-letter">{["A", "B", "C", "D"][i]}</span>
                    <span style={{ flex: 1 }}>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Feedback */}
            {showFb && (
              <div className={`feedback ${isCorrect ? "good" : "bad"}`}>
                <span className="fb-icon">{isCorrect ? "🎉" : "😅"}</span>
                <span>{isCorrect ? q.funRight : q.funWrong}</span>
              </div>
            )}

            {/* Danger */}
            {t <= 15 && !sel && (
              <div className="danger">
                😱 VITE VITE ! Plus que {t} seconde{t > 1 ? "s" : ""} !!!
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  /* ════════════════════════════════════════════════════════════════════ */
  /*  RESULT                                                              */
  /* ════════════════════════════════════════════════════════════════════ */
  return (
    <>
      <style>{CSS}</style>
      <Confetti on={confetti} />
      <div className="orb" style={{ width: 380, height: 380, top: "-5%", left: "-12%", background: "rgba(167,139,250,.09)", "--d": "11s" }} />
      <div className="orb" style={{ width: 300, height: 300, bottom: "-5%", right: "-8%", background: "rgba(244,114,182,.07)", "--d": "13s", "--dl": "1s" }} />

      <div className="page top">
        <div className="card si" style={{ margin: "0 auto" }}>

          {/* Logo */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
            <div className="logo"><div className="logo-dot" /><span className="logo-text">SafeCyber Kids</span></div>
          </div>

          {/* Score hero */}
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <div style={{ fontSize: 44, marginBottom: 12, display: "inline-block", animation: "mascotHover 3s ease-in-out infinite" }}>
              {pct >= 70 ? "🥳" : pct >= 50 ? "😄" : "😅"}
            </div>
            <div className="baloo score-big" style={{
              fontSize: 72, fontWeight: 800, lineHeight: 1,
              background: "linear-gradient(135deg,#a78bfa,#f472b6,#fbbf24)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              filter: "drop-shadow(0 0 30px rgba(167,139,250,.25))",
            }}>
              {score}/{TOTAL}
            </div>
            <div className="baloo" style={{ fontSize: 16, color: "var(--text2)", fontWeight: 700, marginTop: 6 }}>
              {pct}% de bonnes réponses
            </div>
          </div>

          {/* Level */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
            <div className="level-badge" style={{ background: level.bg, borderColor: level.border, color: level.color }}>
              <span className="level-icon">{level.icon}</span>
              {level.label}
            </div>
          </div>

          {/* Bot message */}
          <div className="bot-bubble" style={{ marginBottom: 20, background: level.bg, borderColor: level.border }}>
            <div className="bot-avatar">🤖</div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text2)", lineHeight: 1.6 }}>
              <span style={{ color: level.color, fontWeight: 900 }}>Cyber-Bot</span> dit :{" "}
              <span style={{ color: "var(--text)" }}>{level.msg}</span>
            </p>
          </div>

          {/* KPIs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
            {[
              { icon: "✅", val: score, label: "Bonnes réponses", c: "var(--teal)" },
              { icon: "❌", val: TOTAL - score, label: "À retravailler", c: "var(--red)" },
              { icon: "📊", val: `${pct}%`, label: "Score final", c: "var(--purple)" },
            ].map(({ icon, val, label, c }) => (
              <div key={label} className="kpi">
                <div style={{ fontSize: 20, marginBottom: 5 }}>{icon}</div>
                <div className="kpi-val" style={{ color: c }}>{val}</div>
                <div className="kpi-label">{label}</div>
              </div>
            ))}
          </div>

          <div className="sep" />

          {/* Recap */}
          <div className="section-label">Résumé des réponses</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 252, overflowY: "auto", marginBottom: 22, paddingRight: 4 }}>
            {QUESTIONS.map((qq, i) => {
              const ok = answers[i] === qq.correct;
              const na = answers[i] === undefined;
              return (
                <div key={i} className={`recap-row ${na ? "recap-na" : ok ? "recap-ok" : "recap-ko"}`}>
                  <span style={{ flexShrink: 0, fontSize: 14 }}>{na ? "⏰" : ok ? "✅" : "❌"}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      Q{i + 1} : {qq.q}
                    </div>
                    {!ok && !na && (
                      <div style={{ fontSize: 11, marginTop: 3, opacity: .85 }}>✓ {qq.opts[qq.correct]}</div>
                    )}
                    {na && <div style={{ fontSize: 11, marginTop: 3, opacity: .8 }}>Temps écoulé</div>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Level CTA — main action */}
          <div style={{
            padding: "20px 22px", borderRadius: 18, marginBottom: 10,
            background: level.bg, border: `1.5px solid ${level.border}`,
            display: "flex", flexDirection: "column", gap: 10,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 28 }}>{level.icon}</span>
              <div>
                <div className="baloo" style={{ fontSize: 14, fontWeight: 800, color: level.color }}>
                  Ton niveau détecté : {level.label}
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)", fontWeight: 600, marginTop: 2 }}>
                  {pct >= 70 ? "Score ≥ 70%" : pct >= 40 ? "Score ≥ 40%" : "Score < 40%"} · {pct}% obtenu
                </div>
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%", padding: "14px", fontSize: 16, justifyContent: "center" }}
              onClick={() => nav(level.route)}
            >
              {level.routeIcon} {level.routeLabel}
            </button>
          </div>

          {/* Secondary */}
          <button className="btn btn-ghost" style={{ width: "100%", fontSize: 13 }} onClick={() => nav("/")}>
            🏠 Retour à l'accueil
          </button>

          <p style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", fontWeight: 800, marginTop: 16, letterSpacing: ".03em" }}>
            🤖 Cyber-Bot est fier de toi — bonne continuation !
          </p>
        </div>
      </div>
    </>
  );
}
