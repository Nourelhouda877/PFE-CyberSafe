import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { toEmbedUrl } from "../utils/toEmbedUrl";
import useDashboardBDD from "../hooks/useDashboardBDD";
import AuthService from "../services/AuthService";
import { fetchUserProfile, updateUserProfile } from "../services/LevelService";
import AIRecommendationsModal from '../components/AIRecommendationsModal';
import useRecommendationOnce from '../hooks/useRecommendationOnce';
import ChatbotButton from '../components/CyberBot/chatbotButton';
import RecommendationsHistoryModal from '../components/RecommendationsHistoryModal';
import { useQuizGuard } from '../hooks/useQuizGuard';
import QuizBlockedOverlay from '../components/QuizBlockedOverlay';
import useNotifications from '../hooks/useNotifications';


// Convertit les réponses du format Pro (index d'option) en QuestionResult pour l'IA
function buildProQuestionResults(answersObj, questions) {
  if (!answersObj || !questions || questions.length === 0) return [];
  return questions.map((q, i) => {
    const selectedIdx = answersObj[i];
    const isTimeout = selectedIdx === -1 || selectedIdx === undefined;
    const isCorrect = !isTimeout && selectedIdx === q.a;
    return {
      questionText:  q.q || '',
      userAnswer:    (!isTimeout && selectedIdx >= 0) ? (q.opts[selectedIdx] || '') : '(pas de réponse - timeout)',
      correctAnswer: q.opts[q.a] || '',
      isCorrect,
      competenceTag: q.competenceTag || null,
    };
  }).filter(q => q.questionText);
}


// src/pages/DashboardProDebutant.jsx
// Dashboard Professionnel — Niveau Débutant

import ProDashboardCore from '../components/ProDashboard/ProDashboardCore';
import { SessionsView, ModulesView, AnalyticsView, AchievementsView, AchievementToast } from '../components/ProDashboard/DashboardSections';
import { useAchievements } from '../hooks/useAchievements';

const CONFIG = {
  niveau: 'DEBUTANT',
  levelLabel: 'Débutant',
  levelEmoji: '🌱',
  accent: '#22d3ee',
  accent2: '#a78bfa',
  nextLevel: 'INTERMEDIAIRE',
};

export function DashboardProDebutantCore() {
  return <ProDashboardCore config={CONFIG} />;
}
/* ══════════════════════════════════════════════════════════════════════════════
   STYLES — Thème dark professionnel
══════════════════════════════════════════════════════════════════════════════ */
const S = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --bg: #060810;
  --surface: #0c0f1a;
  --surface2: #111520;
  --surface3: #161b28;
  --border: rgba(255,255,255,0.055);
  --border2: rgba(255,255,255,0.10);
  --border3: rgba(255,255,255,0.16);
  --text: #e8edf5;
  --text2: #9ba3b4;
  --text3: #5a6377;
  --accent: #22d3ee;
  --accent2: #a78bfa;
  --green: #34d399;
  --amber: #fbbf24;
  --red: #f87171;
  --r: 12px; --r-sm: 8px; --r-lg: 18px;
}

*,*::before,*::after { box-sizing: border-box; margin: 0; padding: 0; }
html { font-size: 16px; -webkit-font-smoothing: antialiased; }
body { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; }
button { cursor: pointer; border: none; outline: none; font-family: inherit; }
input, select { font-family: inherit; }
::-webkit-scrollbar { width: 3px; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
.serif { font-family: 'Instrument Serif', serif; }
.mono { font-family: 'JetBrains Mono', monospace; }

.app { display: flex; height: 100vh; overflow: hidden; }
.sidebar { width: 248px; min-width: 248px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; }
.content-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.topbar { height: 56px; min-height: 56px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); background: var(--bg); }
.page { flex: 1; overflow-y: auto; padding: 28px 32px; }

.logo-mark { width: 32px; height: 32px; border-radius: 9px; background: linear-gradient(135deg,#22d3ee,#a78bfa); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.nav-section-label { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--text3); padding: 0 14px; margin: 18px 0 5px; }
.nav-link { display: flex; align-items: center; gap: 9px; padding: 8px 14px; border-radius: var(--r-sm); font-size: 13px; font-weight: 500; color: var(--text2); cursor: pointer; transition: all .14s; margin: 1px 8px; white-space: nowrap; overflow: hidden; }
.nav-link:hover { background: var(--surface3); color: var(--text); }
.nav-link.active { background: rgba(34,211,238,0.09); color: var(--accent); font-weight: 600; }
.nav-sub { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 28px; border-radius: var(--r-sm); font-size: 12px; font-weight: 400; color: var(--text3); cursor: pointer; transition: all .13s; margin: 1px 8px; }
.nav-sub:hover { color: var(--text2); background: var(--surface2); }
.nav-sub.active { color: var(--text); font-weight: 600; }

.btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 9px 18px; border-radius: var(--r-sm); font-size: 13px; font-weight: 600; transition: all .15s; white-space: nowrap; }
.btn-xs { padding: 5px 12px; font-size: 12px; border-radius: 6px; gap: 5px; }
.btn-sm { padding: 7px 14px; font-size: 12px; gap: 6px; }
.btn-lg { padding: 12px 24px; font-size: 14px; gap: 8px; }
.btn-primary { background: var(--accent); color: #060810; font-weight: 700; }
.btn-primary:hover { background: #38e0f8; box-shadow: 0 4px 16px rgba(34,211,238,.25); }
.btn-primary:disabled { opacity: .3; cursor: not-allowed; }
.btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
.btn-ghost:hover { background: var(--surface3); color: var(--text); border-color: var(--border3); }
.btn-subtle { background: rgba(255,255,255,.05); color: var(--text2); }
.btn-subtle:hover { background: rgba(255,255,255,.09); color: var(--text); }

.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); }
.card-inset { background: rgba(255,255,255,0.018); border: 1px solid var(--border); border-radius: var(--r-sm); }
.hoverable { transition: border-color .18s, box-shadow .18s, transform .18s; }
.hoverable:hover { border-color: var(--border2); box-shadow: 0 8px 32px rgba(0,0,0,.4); transform: translateY(-1px); }

.badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 600; letter-spacing: .03em; }
.badge-outline { border: 1px solid; background: transparent; }

.prog { height: 3px; background: rgba(255,255,255,.06); border-radius: 99px; overflow: hidden; }
.prog-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg,var(--accent),var(--accent2)); transition: width .9s cubic-bezier(.4,0,.2,1); }
.prog-sm { height: 2px; }

.kpi-label { font-size: 11px; font-weight: 500; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 10px; }
.kpi-value { font-size: 28px; font-weight: 300; color: var(--text); line-height: 1; margin-bottom: 4px; }
.kpi-sub { font-size: 12px; color: var(--text3); }

.ctab { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: var(--r-sm); font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all .15s; border: 1px solid transparent; text-align: left; width: 100%; background: transparent; color: var(--text2); }
.ctab:hover { background: var(--surface3); color: var(--text); }
.ctab.ct-on { background: rgba(34,211,238,0.07); border-color: rgba(34,211,238,0.18); color: var(--accent); }
.ctab.ct-done { color: var(--green); }

.qopt { width: 100%; padding: 13px 16px; background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: var(--r-sm); color: var(--text2); font-family: inherit; font-size: 14px; font-weight: 400; text-align: left; display: flex; align-items: center; gap: 12px; transition: all .16s; line-height: 1.45; }
.qopt:hover:not(:disabled) { background: rgba(34,211,238,.06); border-color: rgba(34,211,238,.2); color: var(--text); transform: translateX(2px); }
.qopt:disabled { cursor: not-allowed; }
.qopt.q-correct { background: rgba(52,211,153,.08)!important; border-color: rgba(52,211,153,.35)!important; color: #34d399!important; }
.qopt.q-wrong { background: rgba(248,113,113,.07)!important; border-color: rgba(248,113,113,.3)!important; color: #f87171!important; }
.qopt.q-selected-final { background: rgba(34,211,238,.08)!important; border-color: rgba(34,211,238,.3)!important; color: var(--accent)!important; }
.qopt.q-timeout { background: rgba(255,255,255,.03)!important; border-color: rgba(255,255,255,.08)!important; color: var(--text3)!important; }

.vid-wrap { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: var(--r); background: #0a0d17; }
.vid-wrap iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }

.inp { width: 100%; padding: 10px 14px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text); font-size: 13.5px; font-family: inherit; font-weight: 400; transition: border-color .15s; outline: none; }
.inp:focus { border-color: var(--accent); background: var(--surface3); box-shadow: 0 0 0 3px rgba(34,211,238,0.08); }
.inp::placeholder { color: var(--text3); }
.inp-label { font-size: 10.5px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 5px; display: block; }

.modal-bg { position: fixed; inset: 0; background: rgba(6,8,16,0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.drop-panel { position: absolute; top: calc(100% + 8px); background: var(--surface); border: 1px solid var(--border2); border-radius: var(--r); box-shadow: 0 16px 48px rgba(0,0,0,.5); z-index: 9999; overflow: hidden; animation: slideDown .18s ease; }
.sep { height: 1px; background: var(--border); }
.cp { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; background: rgba(255,255,255,.018); border: 1px solid var(--border); border-radius: var(--r-sm); transition: border-color .2s; }
.cp:hover { border-color: var(--border2); }
.cp-num { width: 22px; height: 22px; border-radius: 5px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-family: 'JetBrains Mono',monospace; font-size: 10px; font-weight: 500; }

.sess-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; transition: all .2s; cursor: pointer; }
.sess-card:hover:not(.locked) { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
.sess-card.locked { opacity: .35; cursor: not-allowed; pointer-events: none; }

.module-card { padding: 20px; border-radius: var(--r); background: var(--surface); border: 1px solid var(--border); cursor: pointer; transition: all .2s; position: relative; overflow: hidden; }
.module-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
.module-card .card-glow { position: absolute; top: -60px; right: -60px; width: 180px; height: 180px; border-radius: 50%; pointer-events: none; opacity: .35; filter: blur(50px); }

@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
@keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes timerW { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
@keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
@keyframes pop { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); } 100% { transform: scale(1); opacity: 1; } }
@keyframes finalPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(251,191,36,0.3); } 50% { box-shadow: 0 0 0 8px rgba(251,191,36,0); } }
@keyframes spin { to { transform: rotate(360deg); } }

.au { animation: fadeUp .35s cubic-bezier(.4,0,.2,1) both; }
.as { animation: scaleIn .3s cubic-bezier(.4,0,.2,1) both; }
.d1 { animation-delay: .04s; } .d2 { animation-delay: .08s; } .d3 { animation-delay: .12s; } .d4 { animation-delay: .16s; } .d5 { animation-delay: .2s; }
.timer-w { animation: timerW .7s ease-in-out infinite; }
.do-shake { animation: shake .4s ease; }
.final-pulse { animation: finalPulse 2s ease-in-out infinite; }

.level-bar { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 99px; background: rgba(251,191,36,.08); border: 1px solid rgba(251,191,36,.2); font-size: 11px; font-weight: 600; color: #fbbf24; }

.loading-spin { width: 28px; height: 28px; border: 2px solid rgba(34,211,238,0.15); border-top-color: var(--accent); border-radius: 50%; animation: spin .7s linear infinite; }

@media(max-width:900px) { .sidebar { display: none; } .page { padding: 18px; } }
`;

const MODULE_STYLES = [
  { emoji: "🛡️", accent: "#22d3ee", accentDim: "rgba(34,211,238,0.08)", accentBorder: "rgba(34,211,238,0.20)", tag: "Fondamentaux", color: "#22d3ee" },
  { emoji: "🔐", accent: "#f97316", accentDim: "rgba(249,115,22,0.08)", accentBorder: "rgba(249,115,22,0.20)", tag: "Auth", color: "#f97316" },
  { emoji: "🎣", accent: "#f87171", accentDim: "rgba(248,113,113,0.08)", accentBorder: "rgba(248,113,113,0.20)", tag: "Social Eng.", color: "#f87171" },
  { emoji: "💻", accent: "#a78bfa", accentDim: "rgba(167,139,250,0.08)", accentBorder: "rgba(167,139,250,0.20)", tag: "Endpoint", color: "#a78bfa" },
  { emoji: "🌐", accent: "#34d399", accentDim: "rgba(52,211,153,0.08)", accentBorder: "rgba(52,211,153,0.20)", tag: "Web", color: "#34d399" },
  { emoji: "🗄️", accent: "#fbbf24", accentDim: "rgba(251,191,36,0.08)", accentBorder: "rgba(251,191,36,0.20)", tag: "Data", color: "#fbbf24" },
];

const Ic = {
  shield:  (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  home:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  book:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  bar:     (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  layers:  (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  trophy:  (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 21 16 21"/><line x1="12" y1="17" x2="12" y2="21"/><path d="M7 4H17l-1 7a5 5 0 0 1-5 5 5 5 0 0 1-5-5L7 4z"/><path d="M5 9H3a2 2 0 0 1-2-2V5h4"/><path d="M19 9h2a2 2 0 0 0 2-2V5h-4"/></svg>,
  lock:    (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  check:   (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  arrow:   (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  back:    (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  clock:   (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  star:    (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill={c} stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  user:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  bell:    (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  edit:    (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  zap:     (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  logout:  (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  xmark:   (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  chevron: (d="down",c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points={d==="down"?"6 9 12 15 18 9":"6 15 12 9 18 15"}/></svg>,
  medal:   (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="15" r="6"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>,
};

/* ══════════════════════════════════════════════════════════════════════════════
   DATA TRANSFORMERS
══════════════════════════════════════════════════════════════════════════════ */
function buildParcours(backendSessions) {
  const sorted = [...backendSessions].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  const hasModule = sorted.some(s => s.moduleTitle || s.module);
  let groups = [];
  if (hasModule) {
    const map = new Map();
    sorted.forEach(s => {
      const key = s.moduleTitle || s.module || `Module ${Math.ceil((s.ordre || 1) / 4)}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    });
    groups = [...map.entries()].map(([title, sessions]) => ({ title, sessions }));
  } else {
    for (let i = 0; i < sorted.length; i += 4) {
      const chunk = sorted.slice(i, i + 4);
      groups.push({ title: chunk[0]?.title?.split(" — ")[0] || `Module ${Math.floor(i / 4) + 1}`, sessions: chunk });
    }
  }
  return groups.map((group, gIdx) => {
    const style = MODULE_STYLES[gIdx % MODULE_STYLES.length];
    return {
      id: gIdx,
      emoji: style.emoji,
      title: group.title,
      sub: group.sessions[0]?.description || "",
      accent: style.accent,
      accentDim: style.accentDim,
      accentBorder: style.accentBorder,
      tag: style.tag,
      color: style.color,
      xp: group.sessions.reduce((s, sess) => s + (sess.coursList || []).reduce((cs, c) => cs + (c.xp || 10), 0), 0),
      sessions: group.sessions.map(sess => buildSession(sess, style)),
    };
  });
}

function buildSession(sess, style) {
  const rawCours = sess.coursList || sess.cours || [];
  const coursList = [...rawCours].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  const sessionQuizRaw = sess.quizs || sess.quizzes || sess.quiz || null;
  const sessionQuiz = buildSessionQuizQuestions(sessionQuizRaw, coursList);
  return {
    id: `s-${sess.id}`,
    backendId: sess.id,
    title: sess.title,
    badge: "🥉",
    description: sess.description || "",
    cours: coursList.map(c => buildCours(c, style)),
    sessionQuizQuestions: sessionQuiz,
  };
}

function buildSessionQuizQuestions(sessionQuizRaw, coursList) {
  if (sessionQuizRaw) {
    const arr = Array.isArray(sessionQuizRaw) ? sessionQuizRaw : [sessionQuizRaw];
    const finalQuiz = arr.find(q => q.type === "FINAL" || q.type === "SESSION") || arr[0];
    if (finalQuiz?.questions?.length > 0) {
      return finalQuiz.questions.map(q => ({
        id: q.id,
        q: q.questionText,
        opts: (q.options || []).map(o => o.optionText),
        a: (q.options || []).findIndex(o => o.isCorrect === true || o.isCorrect === 1),
        optionIds: (q.options || []).map(o => o.id),
      })).filter(q => q.opts.length > 0);
    }
  }
  const all = [];
  for (const c of coursList) {
    const quiz = c.quiz;
    if (!quiz) continue;
    const quizObj = Array.isArray(quiz) ? quiz[0] : quiz;
    if (!quizObj?.questions) continue;
    for (const q of quizObj.questions) {
      if (!q.options?.length) continue;
      all.push({
        id: q.id,
        q: q.questionText,
        opts: (q.options || []).map(o => o.optionText),
        a: (q.options || []).findIndex(o => o.isCorrect === true || o.isCorrect === 1),
        optionIds: (q.options || []).map(o => o.id),
      });
    }
  }
  return all.filter(q => q.opts.length > 0);
}

function buildCours(c, style) {
  const type = c.type || "text";
  const quiz = buildQuiz(c.quiz);
  const base = {
    id: `c-${c.id}`,
    backendId: c.id,
    type,
    title: c.title,
    duration: `${Math.max(3, Math.round((c.xp || 10) / 2))} min`,
    quiz,
  };
  if (type === "video") {
    console.log("[DEBUG VIDEO] cours brut depuis API:", {
      id: c.id,
      title: c.title,
      videoUrl: c.videoUrl,
      url: c.url,
      videoTitre: c.videoTitre,
      allKeys: Object.keys(c),
    });
    const embedUrl = toEmbedUrl(c.videoUrl);
    console.log("[DEBUG VIDEO] après toEmbedUrl:", embedUrl);
    return { ...base, videoUrl: embedUrl || "", description: c.videoDesc || c.videoTitre || c.title || "" };
  }
  if (type === "game") {
    return { ...base, gameUrl: c.gameUrl || "" };
  }
  return { ...base, content: buildTextContent(c.content || "") };
}

function buildTextContent(rawContent) {
  if (Array.isArray(rawContent)) return rawContent;
  if (typeof rawContent !== "string" || rawContent.trim() === "") return [];
  if (rawContent.trim().startsWith("[")) {
    try { return JSON.parse(rawContent); } catch {}
  }
  if (rawContent.includes("<h2>") || rawContent.includes("<h3>") || rawContent.includes("<p>")) {
    const blocks = [];
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(rawContent, "text/html");
      const body = doc.body;
      let currentHeading = null;
      let currentParts = [];
      const flush = () => {
        if (currentHeading !== null) {
          blocks.push({ heading: currentHeading, detail: currentParts.join(" ").replace(/\s+/g, " ").trim(), html: true });
          currentParts = [];
        }
      };
      for (const node of body.childNodes) {
        const tag = node.nodeName?.toLowerCase();
        if (tag === "h2" || tag === "h3") { flush(); currentHeading = node.textContent?.trim() || ""; }
        else if (tag === "p" || tag === "ul" || tag === "ol") {
          if (currentHeading === null) currentHeading = "";
          currentParts.push(node.textContent?.trim() || "");
        }
      }
      flush();
      if (blocks.length > 0) return blocks;
    } catch {}
  }
  const sections = rawContent.split(/\n##\s+/).filter(Boolean);
  if (sections.length > 1) {
    return sections.map(s => { const [heading, ...rest] = s.split("\n"); return { heading: heading.trim(), detail: rest.join(" ").trim() }; });
  }
  return [{ heading: "Contenu", detail: rawContent.trim() }];
}

function buildQuiz(quizObj) {
  if (!quizObj) return [];
  const quiz = Array.isArray(quizObj) ? quizObj[0] : quizObj;
  if (!quiz || !quiz.questions) return [];
  return (quiz.questions || []).map(q => ({
    id: q.id,
    q: q.questionText,
    opts: (q.options || []).map(o => o.optionText),
    a: (q.options || []).findIndex(o => o.isCorrect === true || o.isCorrect === 1),
    optionIds: (q.options || []).map(o => o.id),
  })).filter(q => q.opts.length > 0 && q.a >= 0);
}

/* ══════════════════════════════════════════════════════════════════════════════
   QUIZ DE SESSION
══════════════════════════════════════════════════════════════════════════════ */
function SessionGeneralQuiz({ session, parcours, userId, onComplete, onBack, alreadyDone }) {
  const questions = session.sessionQuizQuestions || [];
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState(questions.length === 0 ? "empty" : "quiz");
  const [saving, setSaving] = useState(false);

  const total = questions.length;

  const score = useMemo(() =>
    questions.reduce((acc, q, i) => acc + (answers[i] === q.a ? 1 : 0), 0),
    [answers, questions]
  );
  const pct = total > 0 ? Math.round(score / total * 100) : 0;

  const saveAnswersToBDD = useCallback(async (answersObj) => {
    if (!userId) return;
    try {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const selectedIdx = answersObj[i] ?? 0;
        const isCorrect = selectedIdx === q.a;
        const selectedOptionId = q.optionIds?.[selectedIdx];
        if (q.id && selectedOptionId) {
          await api.post("/api/user-answers", {
            user: { id: userId },
            question: { id: q.id },
            selectedOption: String(selectedOptionId),
            isCorrect,
            competenceType: null,
            dateAnswered: new Date().toISOString(),
          }).catch(() => {});
        }
      }
      const sc = total > 0 ? (score / total) * 100 : 0;
      await api.post("/api/scores", {
        user: { id: userId },
        sessionId: session.backendId,
        score: sc,
        label: `Quiz session — ${session.title}`,
        datePassage: new Date().toISOString(),
      }).catch(() => {});
    } catch {}
  }, [userId, questions, score, total, session]);

  const handlePick = (optIdx) => {
    if (answers[qi] !== undefined) return;
    const newAnswers = { ...answers, [qi]: optIdx };
    setAnswers(newAnswers);
    setTimeout(() => {
      if (qi < total - 1) setQi(q => q + 1);
      else {
        setSaving(true);
        saveAnswersToBDD(newAnswers).finally(() => {
          setSaving(false);
          setPhase("result");
        });
      }
    }, 800);
  };

  if (alreadyDone) return (
    <div className="as" style={{ maxWidth: 540, margin: "0 auto" }}>
      <div className="card" style={{ padding: "36px 32px", textAlign: "center", borderColor: "rgba(52,211,153,0.22)", background: "rgba(52,211,153,0.03)" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 28 }}>🔒</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#34d399", marginBottom: 8 }}>Quiz de session déjà complété</div>
        <div style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.7, marginBottom: 20 }}>
          Vos réponses ont été enregistrées et sont utilisées pour<br />
          personnaliser vos recommandations de formation.<br />
          <span style={{ color: "var(--text2)", fontWeight: 500 }}>Ce quiz ne peut pas être repassé avec ce compte.</span>
        </div>
        <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour à la session</button>
      </div>
    </div>
  );

  if (phase === "empty") return (
    <div className="as" style={{ maxWidth: 540, margin: "0 auto" }}>
      <div className="card" style={{ padding: "32px 28px", textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
        <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text)", marginBottom: 8 }}>Aucun quiz disponible</div>
        <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 20 }}>Cette session n'a pas encore de quiz configuré.</div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button className="btn btn-primary btn-lg" onClick={() => onComplete({ score: 0, total: 0, answers: {}, session })}>
            {Ic.arrow()} Valider la session
          </button>
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
        </div>
      </div>
    </div>
  );

  if (phase === "result") {
    const grade = pct >= 80 ? { l: "Excellent", c: "#34d399", e: "🌟" }
                : pct >= 60 ? { l: "Bien", c: "#22d3ee", e: "✅" }
                : pct >= 40 ? { l: "Passable", c: "#fbbf24", e: "📘" }
                : { l: "À retravailler", c: "#f87171", e: "💪" };
    return (
      <div className="as" style={{ maxWidth: 600, margin: "0 auto" }}>
        <div className="card" style={{ padding: "32px 28px" }}>
          <div style={{ textAlign: "center", paddingBottom: 22, borderBottom: "1px solid var(--border)", marginBottom: 22 }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>{grade.e}</div>
            <div className="serif" style={{ fontSize: 24, color: grade.c, marginBottom: 5, fontStyle: "italic" }}>{grade.l}</div>
            <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 6 }}>Quiz de session — {session.title}</div>
            <div style={{ fontSize: 11, color: "#34d399" }}>✓ Résultats enregistrés</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
            {[
              { l: "Score", v: `${score}/${total}`, c: grade.c },
              { l: "Réussite", v: `${pct}%`, c: grade.c },
              { l: "Questions", v: total, c: "var(--text3)" },
            ].map(({ l, v, c }) => (
              <div key={l} style={{ padding: "14px 10px", borderRadius: 8, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 20, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Détail des réponses</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 280, overflowY: "auto" }}>
              {questions.map((q, i) => {
                const userIdx = answers[i] ?? 0;
                const ok = userIdx === q.a;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 12px", borderRadius: 8, background: "rgba(255,255,255,.02)", border: `1px solid ${ok ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.12)"}` }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: ok ? "rgba(52,211,153,.12)" : "rgba(248,113,113,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                      {ok ? Ic.check("#34d399", 9) : <span style={{ color: "#f87171", fontSize: 9, fontWeight: 700 }}>✕</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11.5, color: "var(--text2)", lineHeight: 1.4, marginBottom: 2 }}>{i + 1}. {q.q}</div>
                      <div style={{ fontSize: 11, color: ok ? "#34d399" : "#f87171" }}>
                        {ok ? "✓ " : "✗ Votre réponse : "}{q.opts[userIdx]}
                      </div>
                      {!ok && <div style={{ fontSize: 11, color: "#34d399" }}>✓ Bonne réponse : {q.opts[q.a]}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => onComplete({ score, total, pct, answers, session, questions })}>
              {Ic.arrow()} Continuer
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
          </div>
        </div>
      </div>
    );
  }

  if (saving) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 60, gap: 14 }}>
      <div className="loading-spin" />
      <div style={{ fontSize: 13, color: "var(--text3)" }}>Enregistrement des résultats...</div>
    </div>
  );

  const q = questions[qi];
  const answered = answers[qi] !== undefined;

  return (
    <div className="au" style={{ maxWidth: 580, margin: "0 auto" }}>
      <div className="card" style={{ padding: "24px", borderColor: parcours.accentBorder }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 14 }}>{parcours.emoji}</span>
              <span className="badge badge-outline" style={{ color: parcours.accent, borderColor: parcours.accentBorder, fontSize: 9 }}>Quiz de session</span>
              <span style={{ fontSize: 10, color: "var(--text3)" }}>{session.title}</span>
            </div>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              {questions.map((_, i) => (
                <div key={i} style={{ height: 3, width: 20, borderRadius: 99, background: answers[i] !== undefined ? (answers[i] === questions[i].a ? "#34d399" : "#f87171") : i === qi ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.07)", transition: "all .3s" }} />
              ))}
            </div>
          </div>
          <div className="mono" style={{ fontSize: 20, fontWeight: 300, color: parcours.accent, marginLeft: 16, flexShrink: 0 }}>
            {qi + 1}<span style={{ fontSize: 13, color: "var(--text3)" }}>/{total}</span>
          </div>
        </div>
        <div className="sep" style={{ marginBottom: 18 }} />
        <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--text)", lineHeight: 1.6, marginBottom: 18 }}>{q.q}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = "qopt";
            if (answered) {
              if (i === q.a) cls += " q-correct";
              else if (i === answers[qi] && i !== q.a) cls += " q-wrong";
            }
            return (
              <button key={i} className={cls} onClick={() => !answered && handlePick(i)} disabled={answered} style={{ borderRadius: 8, fontSize: 13 }}>
                <span className="mono" style={{ width: 24, height: 24, borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, background: "rgba(255,255,255,.06)", border: "1px solid var(--border2)", color: "var(--text3)" }}>
                  {["A","B","C","D"][i]}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 11, color: "var(--text3)" }}>Toutes les réponses sont enregistrées</div>
          {answered && qi < total - 1 && (
            <button className="btn btn-subtle btn-xs" onClick={() => setQi(q => q + 1)}>
              Question suivante {Ic.arrow()}
            </button>
          )}
        </div>
      </div>
      <div style={{ marginTop: 10, textAlign: "center" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack}>Abandonner</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   QUIZ FINAL DE NIVEAU
══════════════════════════════════════════════════════════════════════════════ */
function buildLevelQuizQuestions(parcours) {
  const all = [];
  for (const p of parcours) {
    for (const sess of p.sessions) {
      for (const q of (sess.sessionQuizQuestions || [])) {
        if (q.opts.length > 0) all.push({ ...q, module: p.title, sessionTitle: sess.title });
      }
      for (const c of sess.cours) {
        for (const q of c.quiz) {
          if (q.opts.length > 0 && q.a >= 0) {
            all.push({ ...q, module: p.title, sessionTitle: sess.title });
          }
        }
      }
    }
  }
  return all.sort(() => Math.random() - 0.5).slice(0, 20);
}

const TIMER_SECONDS = 30;

function FinalLevelQuizView({ parcours, userId, finalQuizDone, finalQuizScore: initialScore, onBack, onComplete, userName }) {
  const QUESTIONS = useMemo(() => buildLevelQuizQuestions(parcours), [parcours]);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("intro");
  const [saving, setSaving] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const timerRef = useRef(null);
  const savingRef = useRef(false);

  // ── Anti-triche ──────────────────────────────────────────────
  const [blocked, setBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState(null);
  useQuizGuard(
    phase === 'quiz' && !blocked,
    (reason) => {
      setBlockReason(reason);
      setBlocked(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  );
  if (blocked) return <QuizBlockedOverlay reason={blockReason} />;
  // ─────────────────────────────────────────────────────────────

  const total = QUESTIONS.length;

  const score = useMemo(() =>
    QUESTIONS.reduce((acc, q, i) => {
      const ans = answers[i];
      return acc + (ans !== undefined && ans !== -1 && ans === q.a ? 1 : 0);
    }, 0),
    [answers, QUESTIONS]
  );

  const saveAnswersToBDD = useCallback(async (answersObj) => {
    if (!userId) return;
    try {
      // ✅ Vérifier si le quiz final est déjà enregistré avant de sauvegarder
      for (let i = 0; i < QUESTIONS.length; i++) {
        const q = QUESTIONS[i];
        const selectedIdx = answersObj[i];
        const isTimeout = selectedIdx === -1 || selectedIdx === undefined;
        const isCorrect = !isTimeout && selectedIdx === q.a;
        const selectedOptionId = (!isTimeout && selectedIdx >= 0) ? q.optionIds?.[selectedIdx] : null;
        if (q.id) {
          await api.post("/api/user-answers", {
            user: { id: userId },
            question: { id: q.id },
            selectedOption: selectedOptionId ? String(selectedOptionId) : null,
            isCorrect,
            competenceType: "NIVEAU_FINAL",
            dateAnswered: new Date().toISOString(),
            timedOut: isTimeout,
          }).catch(() => {});
        }
      }
      const finalPct = total > 0 ? Math.round(
        QUESTIONS.reduce((acc, q, i) => {
          const ans = answersObj[i];
          return acc + (ans !== undefined && ans !== -1 && ans === q.a ? 1 : 0);
        }, 0) / total * 100
      ) : 0;
      await api.post("/api/scores", {
        user: { id: userId },
        score: finalPct,
        label: "Quiz Final — Pro Débutant",
        datePassage: new Date().toISOString(),
      }).catch(() => {});
    } catch {}
  }, [userId, QUESTIONS, total]);

  const advance = useCallback((newAnswers, currentQi) => {
    if (currentQi < total - 1) {
      setQi(currentQi + 1);
    } else {
      if (savingRef.current) return;
      savingRef.current = true;
      setSaving(true);
      const clean = Object.fromEntries(
        Object.entries(newAnswers).filter(([k]) => k !== "_save" && k !== "_final")
      );
      saveAnswersToBDD(clean).finally(() => {
        savingRef.current = false;
        setSaving(false);
        setPhase("result");
        setAnswers(clean);
      });
    }
  }, [total, saveAnswersToBDD]);

  useEffect(() => {
    if (phase !== "quiz") return;
    setTimeLeft(TIMER_SECONDS);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setAnswers(prev => {
            if (prev[qi] !== undefined) return prev;
            const newAnswers = { ...prev, [qi]: -1 };
            setTimeout(() => advance(newAnswers, qi), 800);
            return newAnswers;
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [qi, phase, advance]);

  const handlePick = (optIdx) => {
    if (answers[qi] !== undefined) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeLeft(0);
    const newAnswers = { ...answers, [qi]: optIdx };
    setAnswers(newAnswers);
    setTimeout(() => advance(newAnswers, qi), 600);
  };

  if (phase === "intro") {
    // Score précédent — afficher mais permettre de repasser
    const prevPct = initialScore?.pct ?? 0;
    const prevPassed = prevPct >= 70;

    if (finalQuizDone) return (
      <div className="as" style={{ maxWidth: 620, margin: "0 auto" }}>
        <div className="card" style={{ padding: "36px 32px", borderColor: prevPassed ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)", background: prevPassed ? "rgba(52,211,153,0.02)" : "rgba(248,113,113,0.02)", textAlign: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>{prevPassed ? "✅" : "🔄"}</div>
          <div className="serif" style={{ fontSize: 22, color: prevPassed ? "#34d399" : "#f87171", marginBottom: 8, fontStyle: "italic" }}>
            {prevPassed ? "Niveau Débutant validé !" : "Score insuffisant — Réessayez"}
          </div>
          <div style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.75, marginBottom: 22 }}>
            {prevPassed
              ? <>Votre dernier score : <strong style={{ color: "#34d399" }}>{prevPct}%</strong> — Vous avez validé ce niveau.<br />Vous pouvez repasser le quiz pour améliorer votre score.</>
              : <>Votre dernier score : <strong style={{ color: "#f87171" }}>{prevPct}%</strong> — Un score ≥ 70% est requis pour débloquer le niveau suivant.<br />Révisez le contenu et repassez le quiz.</>
            }
          </div>
          {initialScore && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, maxWidth: 360, margin: "0 auto 28px" }}>
              <div style={{ padding: "14px 10px", borderRadius: 10, background: prevPassed ? "rgba(52,211,153,.06)" : "rgba(248,113,113,.06)", border: `1px solid ${prevPassed ? "rgba(52,211,153,.2)" : "rgba(248,113,113,.2)"}`, textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 22, color: prevPassed ? "#34d399" : "#f87171", marginBottom: 4, fontWeight: 600 }}>{prevPct}%</div>
                <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>Dernier score</div>
              </div>
              <div style={{ padding: "14px 10px", borderRadius: 10, background: "rgba(34,211,238,.05)", border: "1px solid rgba(34,211,238,.15)", textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 22, color: "var(--accent)", marginBottom: 4, fontWeight: 600 }}>{initialScore.score ?? 0}/{total}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>Bonnes rép.</div>
              </div>
              <div style={{ padding: "14px 10px", borderRadius: 10, background: "rgba(251,191,36,.05)", border: "1px solid rgba(251,191,36,.15)", textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 22, color: "#fbbf24", marginBottom: 4, fontWeight: 600 }}>70%</div>
                <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>Seuil requis</div>
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary btn-lg" onClick={() => setPhase("quiz")} style={{ minWidth: 220 }}>
              {Ic.arrow()} Repasser le Quiz Final
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour au dashboard</button>
          </div>
          <div style={{ marginTop: 14, fontSize: 11, color: "var(--text3)" }}>
            ⚠️ Les tentatives sont illimitées — seul le dernier score est conservé
          </div>
        </div>
      </div>
    );

    return (
      <div className="as" style={{ maxWidth: 600, margin: "0 auto" }}>
        <div className="card" style={{ padding: "36px 32px", borderColor: "rgba(251,191,36,0.25)", background: "linear-gradient(135deg,rgba(251,191,36,0.04),transparent)", textAlign: "center" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🏆</div>
          <div className="serif" style={{ fontSize: 28, color: "var(--text)", marginBottom: 8, fontStyle: "italic" }}>Quiz Final — Niveau Débutant</div>
          <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 10, lineHeight: 1.65 }}>
            Ce quiz couvre l'ensemble des modules et sessions du niveau Débutant.<br/>
            <strong style={{ color: "var(--text2)" }}>{total} questions</strong> · <strong style={{ color: "#f87171" }}>{TIMER_SECONDS}s par question</strong> · Toutes les réponses sont enregistrées
          </p>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 8, background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)", marginBottom: 12 }}>
            {Ic.clock("#f87171", 13)}
            <span style={{ fontSize: 12, color: "#f87171", fontWeight: 600 }}>
              {TIMER_SECONDS} secondes par question — le temps écoulé compte comme une mauvaise réponse
            </span>
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 8, background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.2)", marginBottom: 20 }}>
            <span style={{ fontSize: 13 }}>🔄</span>
            <span style={{ fontSize: 12, color: "#34d399", fontWeight: 600 }}>
              Tentatives illimitées — score ≥ 70% requis pour débloquer le niveau suivant
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28, textAlign: "left" }}>
            {parcours.map(p => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 8, background: p.accentDim, border: `1px solid ${p.accentBorder}` }}>
                <span style={{ fontSize: 18 }}>{p.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text2)" }}>{p.title}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)" }}>{p.sessions.length} sessions · {p.sessions.reduce((a, s) => a + s.cours.length, 0)} cours</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button className="btn btn-primary btn-lg" onClick={() => setPhase("quiz")} style={{ minWidth: 200 }}>
              {Ic.arrow()} Commencer le quiz final
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    const finalScore = QUESTIONS.reduce((acc, q, i) => {
      const ans = answers[i];
      return acc + (ans !== undefined && ans !== -1 && ans === q.a ? 1 : 0);
    }, 0);
    const finalPct = total > 0 ? Math.round(finalScore / total * 100) : 0;
    const timedOutCount = QUESTIONS.filter((_, i) => answers[i] === -1).length;

    const grade = finalPct >= 90 ? { l: "Excellent", c: "#34d399", e: "🌟" }
                : finalPct >= 70 ? { l: "Bien", c: "#22d3ee", e: "✅" }
                : finalPct >= 50 ? { l: "Passable", c: "#fbbf24", e: "📘" }
                : { l: "À retravailler", c: "#f87171", e: "💪" };

    const byModule = {};
    QUESTIONS.forEach((q, i) => {
      if (!byModule[q.module]) byModule[q.module] = { total: 0, correct: 0, timedOut: 0 };
      byModule[q.module].total++;
      const ans = answers[i];
      if (ans === -1) byModule[q.module].timedOut++;
      else if (ans === q.a) byModule[q.module].correct++;
    });

    return (
      <div className="as" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="card" style={{ padding: "32px 28px" }}>
          <div style={{ textAlign: "center", paddingBottom: 24, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>{grade.e}</div>
            <div className="serif" style={{ fontSize: 26, color: grade.c, marginBottom: 6, fontStyle: "italic" }}>{grade.l}</div>
            <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 4 }}>Quiz Final Niveau Débutant{userName ? ` — ${userName}` : ""}</div>
            <div style={{ fontSize: 11, color: "#34d399" }}>✓ Résultats enregistrés en base de données</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 22 }}>
            {[
              { l: "Score", v: `${finalScore}/${total}`, c: grade.c },
              { l: "Réussite", v: `${finalPct}%`, c: grade.c },
              { l: "Questions", v: total, c: "var(--text3)" },
              { l: "Timeouts", v: timedOutCount, c: timedOutCount > 0 ? "#f87171" : "var(--text3)" },
            ].map(({ l, v, c }) => (
              <div key={l} style={{ padding: "14px 10px", borderRadius: 8, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 20, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Résultats par module</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {parcours.map(p => {
                const m = byModule[p.title] || { total: 0, correct: 0, timedOut: 0 };
                const mpct = m.total > 0 ? Math.round(m.correct / m.total * 100) : 0;
                return (
                  <div key={p.id} style={{ padding: "10px 14px", borderRadius: 8, background: p.accentDim, border: `1px solid ${p.accentBorder}`, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{p.emoji}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text2)", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</div>
                      <div className="prog prog-sm"><div className="prog-fill" style={{ width: `${mpct}%`, background: `linear-gradient(90deg,${p.accent},${p.accent}88)` }} /></div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                      <div className="mono" style={{ fontSize: 12, color: p.accent, flexShrink: 0, fontWeight: 500 }}>{m.correct}/{m.total}</div>
                      {m.timedOut > 0 && <div style={{ fontSize: 10, color: "#f87171" }}>⏱ {m.timedOut} timeout{m.timedOut > 1 ? "s" : ""}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Détail des réponses</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 320, overflowY: "auto" }}>
              {QUESTIONS.map((q, i) => {
                const userIdx = answers[i];
                const isTimeout = userIdx === -1 || userIdx === undefined;
                const ok = !isTimeout && userIdx === q.a;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 12px", borderRadius: 8, background: "rgba(255,255,255,.02)", border: `1px solid ${ok ? "rgba(52,211,153,.15)" : isTimeout ? "rgba(251,191,36,.12)" : "rgba(248,113,113,.12)"}` }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: ok ? "rgba(52,211,153,.12)" : isTimeout ? "rgba(251,191,36,.1)" : "rgba(248,113,113,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                      {ok ? Ic.check("#34d399", 9) : isTimeout ? <span style={{ color: "#fbbf24", fontSize: 8, fontWeight: 700 }}>⏱</span> : <span style={{ color: "#f87171", fontSize: 9, fontWeight: 700 }}>✕</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 1 }}>{q.sessionTitle}</div>
                      <div style={{ fontSize: 11.5, color: "var(--text2)", lineHeight: 1.4, marginBottom: 2 }}>{i + 1}. {q.q}</div>
                      {isTimeout
                        ? <div style={{ fontSize: 11, color: "#fbbf24" }}>⏱ Temps écoulé — pas de réponse</div>
                        : <div style={{ fontSize: 11, color: ok ? "#34d399" : "#f87171" }}>
                            {ok ? "✓ " : "✗ Votre réponse : "}{q.opts[userIdx]}
                          </div>
                      }
                      {!ok && !isTimeout && <div style={{ fontSize: 11, color: "#34d399" }}>✓ Bonne réponse : {q.opts[q.a]}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-primary btn-lg" style={{ flex: 1, minWidth: 180 }} onClick={() => onComplete(finalScore, finalPct, answers, QUESTIONS)}>
              {Ic.trophy("#060810")} Valider les résultats
            </button>
            {finalPct < 70 && (
              <button className="btn btn-ghost btn-lg" onClick={() => { setPhase("intro"); setAnswers({}); setQi(0); setTimeLeft(TIMER_SECONDS); }}>
                🔄 Repasser le quiz
              </button>
            )}
            <button className="btn btn-subtle btn-lg" onClick={onBack} style={{ minWidth: 100 }}>Retour</button>
          </div>
          <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 8, background: finalPct >= 70 ? "rgba(52,211,153,0.06)" : "rgba(248,113,113,0.06)", border: `1px solid ${finalPct >= 70 ? "rgba(52,211,153,0.2)" : "rgba(248,113,113,0.2)"}`, textAlign: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: finalPct >= 70 ? "#34d399" : "#f87171" }}>
              {finalPct >= 70 ? `✅ Niveau Débutant validé ! Score : ${finalPct}% — Niveau suivant débloqué` : `❌ Score insuffisant (${finalPct}%) — 70% requis. Vous pouvez repasser le quiz.`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (saving) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 60, gap: 14 }}>
      <div className="loading-spin" />
      <div style={{ fontSize: 13, color: "var(--text3)" }}>Enregistrement des résultats...</div>
    </div>
  );

  const q = QUESTIONS[qi];
  if (!q) return null;
  const answered = answers[qi] !== undefined;
  const isTimeout = answers[qi] === -1;
  const p = parcours.find(p => p.title === q.module);
  const timerPct = (timeLeft / TIMER_SECONDS) * 100;
  const timerColor = timeLeft <= 5 ? "#f87171" : timeLeft <= 10 ? "#fbbf24" : "var(--accent)";
  const timerBg = timeLeft <= 5 ? "rgba(248,113,113,0.12)" : timeLeft <= 10 ? "rgba(251,191,36,0.08)" : "rgba(34,211,238,0.06)";
  const timerBorder = timeLeft <= 5 ? "rgba(248,113,113,0.3)" : timeLeft <= 10 ? "rgba(251,191,36,0.25)" : "rgba(34,211,238,0.15)";

  return (
    <div className="au" style={{ maxWidth: 600, margin: "0 auto" }}>
      <div className="card" style={{ padding: "24px", borderColor: p ? p.accentBorder : "var(--border)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 14 }}>{p?.emoji}</span>
              <span className="badge badge-outline" style={{ color: p?.accent || "var(--accent)", borderColor: p?.accentBorder || "var(--border2)", fontSize: 9 }}>
                {q.module}
              </span>
              <span style={{ fontSize: 10, color: "var(--text3)" }}>Quiz Final · Débutant</span>
            </div>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              {QUESTIONS.map((_, i) => {
                const ans = answers[i];
                const isT = ans === -1;
                const isDone = ans !== undefined;
                const isOk = isDone && !isT && ans === QUESTIONS[i].a;
                return (
                  <div key={i} style={{
                    height: 3, width: 22, borderRadius: 99,
                    background: isDone
                      ? (isOk ? "#34d399" : isT ? "#fbbf24" : "#f87171")
                      : i === qi ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.07)",
                    transition: "all .3s"
                  }} />
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, marginLeft: 16, flexShrink: 0 }}>
            <div className="mono" style={{ fontSize: 20, fontWeight: 300, color: p?.accent || "var(--accent)" }}>
              {qi + 1}<span style={{ fontSize: 13, color: "var(--text3)" }}>/{total}</span>
            </div>
            {!answered && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 99, background: timerBg, border: `1px solid ${timerBorder}`, transition: "all 0.4s" }}>
                {Ic.clock(timerColor, 11)}
                <span className={`mono ${timeLeft <= 5 ? "timer-w" : ""}`} style={{ fontSize: 13, fontWeight: 700, color: timerColor, transition: "color 0.3s", minWidth: 24, textAlign: "right" }}>
                  {timeLeft}s
                </span>
              </div>
            )}
            {answered && isTimeout && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 99, background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)" }}>
                <span style={{ fontSize: 11, color: "#fbbf24", fontWeight: 600 }}>⏱ Timeout</span>
              </div>
            )}
          </div>
        </div>

        {!answered && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{
                height: "100%",
                borderRadius: 99,
                width: `${timerPct}%`,
                background: `linear-gradient(90deg, ${timerColor}, ${timerColor}88)`,
                transition: "width 1s linear, background 0.3s ease",
                boxShadow: timeLeft <= 10 ? `0 0 6px ${timerColor}66` : "none",
              }} />
            </div>
          </div>
        )}

        {isTimeout && (
          <div style={{ marginBottom: 14, padding: "8px 14px", borderRadius: 8, background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.2)", fontSize: 12, color: "#fbbf24", display: "flex", alignItems: "center", gap: 7 }}>
            ⏱ Temps écoulé — cette réponse a été enregistrée comme incorrecte
          </div>
        )}

        <div className="sep" style={{ marginBottom: 16 }} />
        <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 8 }}>{q.sessionTitle}</div>
        <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--text)", lineHeight: 1.6, marginBottom: 18 }}>{q.q}</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = "qopt";
            if (answered) {
              if (isTimeout) {
                if (i === q.a) cls += " q-correct";
                else cls += " q-timeout";
              } else {
                if (i === q.a) cls += " q-correct";
                else if (i === answers[qi] && i !== q.a) cls += " q-wrong";
              }
            }
            return (
              <button key={i} className={cls} onClick={() => !answered && handlePick(i)}
                disabled={answered} style={{ borderRadius: 8, fontSize: 13 }}>
                <span className="mono" style={{ width: 24, height: 24, borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, background: "rgba(255,255,255,.06)", border: "1px solid var(--border2)", color: "var(--text3)" }}>
                  {["A","B","C","D"][i]}
                </span>
                {opt}
                {answered && isTimeout && i === q.a && (
                  <span style={{ marginLeft: "auto", fontSize: 10, color: "#34d399", fontWeight: 600 }}>✓ Bonne réponse</span>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>
            {Ic.check("#34d399")} {Object.keys(answers).length} / {total} réponses enregistrées
          </div>
          {answered && qi < total - 1 && (
            <button className="btn btn-subtle btn-xs" onClick={() => advance(answers, qi)}>
              Question suivante {Ic.arrow()}
            </button>
          )}
          {answered && qi === total - 1 && (
            <button className="btn btn-primary btn-xs" onClick={() => {
              if (savingRef.current) return;
              savingRef.current = true;
              setSaving(true);
              const clean = Object.fromEntries(Object.entries(answers).filter(([k]) => k !== "_save" && k !== "_final"));
              saveAnswersToBDD(clean).finally(() => {
                savingRef.current = false;
                setSaving(false);
                setAnswers(clean);
                setPhase("result");
              });
            }}>
              Voir les résultats {Ic.arrow()}
            </button>
          )}
        </div>
      </div>
      <div style={{ marginTop: 10, textAlign: "center" }}>
        <button className="btn btn-subtle btn-xs" onClick={() => { if (timerRef.current) clearInterval(timerRef.current); onBack(); }}>
          Abandonner le quiz
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   PROFILE MODAL
══════════════════════════════════════════════════════════════════════════════ */
function ProfileModal({ user, userId, onSave, onClose }) {
  const [form, setForm] = useState({ prenom: user.prenom||"", nom: user.nom||"", email: user.email||"", profession: user.profession||"" });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get("/api/users/me")
      .then(res => {
        const d = res.data;
        setForm({
          prenom: d.prenom || user.prenom || "",
          nom: d.nom || user.nom || "",
          email: d.email || user.email || "",
          profession: d.profession || user.profession || "",
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!form.nom.trim() || !form.email.trim()) { setError("Nom et email sont requis."); return; }
    if (!userId) { setError("Utilisateur non identifié. Veuillez vous reconnecter."); return; }
    setSaving(true); setError(null);
    try {
      const updated = await updateUserProfile(userId, {
        prenom: form.prenom.trim(),
        nom: form.nom.trim(),
        email: form.email.trim(),
        profession: form.profession.trim(),
      });
      setSuccess(true);
      setTimeout(() => { onSave(updated || form); }, 900);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la sauvegarde. Réessayez.");
    } finally { setSaving(false); }
  };

  const initials = form.prenom
    ? (form.prenom[0] + (form.nom ? form.nom[0] : "")).toUpperCase()
    : form.nom ? form.nom.slice(0,2).toUpperCase()
    : form.email?.slice(0,2).toUpperCase() || "SC";

  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="as" style={{ width:"100%", maxWidth:480, margin:"0 16px", background:"var(--surface)", border:"1px solid var(--border2)", borderRadius:16, padding:"28px 30px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:28, height:28, borderRadius:8, background:"rgba(34,211,238,0.12)", border:"1px solid rgba(34,211,238,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>{Ic.user("var(--accent)",14)}</div>
            <span style={{ fontSize:15, fontWeight:600, color:"var(--text)" }}>Mon Profil</span>
          </div>
          <button className="btn btn-subtle btn-xs" style={{ borderRadius:"50%", padding:"6px" }} onClick={onClose}>{Ic.xmark("var(--text2)")}</button>
        </div>
        <div style={{ textAlign:"center", marginBottom:20 }}>
          <div style={{ width:72, height:72, borderRadius:"50%", background:"linear-gradient(135deg,var(--accent),var(--accent2))", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 8px", fontSize:24, fontWeight:700, color:"#060810" }}>{initials}</div>
          <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{[form.prenom,form.nom].filter(Boolean).join(" ")||"Professionnel"}</div>
          <div style={{ fontSize:11, color:"var(--text3)" }}>{form.email}</div>
        </div>
        {loading ? (
          <div style={{ textAlign:"center", padding:"16px 0", color:"var(--text3)", fontSize:13 }}>Chargement des données…</div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div><label className="inp-label">Prénom</label><input className="inp" placeholder="Votre prénom" value={form.prenom} onChange={e=>set("prenom",e.target.value)} /></div>
              <div><label className="inp-label">Nom *</label><input className="inp" placeholder="Votre nom" value={form.nom} onChange={e=>set("nom",e.target.value)} /></div>
            </div>
            <div><label className="inp-label">Email *</label><input className="inp" type="email" placeholder="Votre email" value={form.email} onChange={e=>set("email",e.target.value)} /></div>
            <div><label className="inp-label">Profession</label><input className="inp" placeholder="Ex: Développeur, Analyste SOC..." value={form.profession} onChange={e=>set("profession",e.target.value)} /></div>
          </div>
        )}
        {error && <div style={{ marginTop:12, padding:"10px 14px", borderRadius:8, background:"rgba(248,113,113,.08)", border:"1px solid rgba(248,113,113,.2)", fontSize:12, color:"#f87171" }}>⚠️ {error}</div>}
        {success && <div style={{ marginTop:12, padding:"10px 14px", borderRadius:8, background:"rgba(52,211,153,.08)", border:"1px solid rgba(52,211,153,.22)", fontSize:12, color:"#34d399" }}>✓ Profil mis à jour avec succès !</div>}
        <div style={{ display:"flex", gap:10, marginTop:20 }}>
          <button className="btn btn-primary btn-lg" style={{ flex:1, justifyContent:"center" }} onClick={handleSave} disabled={saving||success||loading}>
            {saving ? "Enregistrement…" : success ? "✓ Sauvegardé !" : <>{Ic.shield("var(--bg)",14)} Sauvegarder</>}
          </button>
          <button className="btn btn-ghost btn-lg" onClick={onClose} disabled={saving}>Annuler</button>
        </div>
        <div style={{ marginTop:12, fontSize:10, color:"var(--text3)", textAlign:"center" }}>Les modifications sont enregistrées en base de données</div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   USER DROPDOWN
══════════════════════════════════════════════════════════════════════════════ */
function UserDropdown({ user, onEditProfile, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  const displayName = user.prenom ? `${user.prenom} ${user.nom || ""}`.trim() : "Professionnel";
  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button onClick={() => setOpen(o => !o)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 5px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border2)", cursor: "pointer", transition: "all .15s" }}
        onMouseEnter={e => e.currentTarget.style.background = "var(--surface3)"}
        onMouseLeave={e => e.currentTarget.style.background = "var(--surface2)"}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 10, fontWeight: 700, color: "var(--bg)", letterSpacing: ".02em" }}>
          {user.prenom && user.nom ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : user.prenom ? user.prenom.slice(0,2).toUpperCase() : user.email ? user.email.slice(0,2).toUpperCase() : "SC"}
        </div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", lineHeight: 1.1 }}>{displayName}</div>
          <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 500 }}>Niveau Débutant</div>
        </div>
        {Ic.chevron("down", "var(--text3)", 11)}
      </button>
      {open && (
        <div className="drop-panel" style={{ right: 0, width: 210, padding: "6px 0" }}>
          <div style={{ padding: "12px 16px 10px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", fontSize: 15, fontWeight: 700, color: "var(--bg)" }}>
              {user.prenom && user.nom ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : user.prenom ? user.prenom.slice(0,2).toUpperCase() : user.email ? user.email.slice(0,2).toUpperCase() : "SC"}
            </div>
            <div style={{ textAlign: "center", fontSize: 12.5, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{user.prenom ? `${user.prenom} ${user.nom||""}`.trim() : "Professionnel"}</div>
            <div style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>{user.email || ""}</div>
          </div>
          <div style={{ padding: "6px 4px" }}>
            {[
              { icon: Ic.edit, label: "Modifier profil", action: () => { onEditProfile(); setOpen(false); }, color: "var(--text2)" },
              { icon: Ic.logout, label: "Déconnecter", action: () => { onLogout(); setOpen(false); }, color: "#f87171" },
            ].map(({ icon, label, action, color }) => (
              <button key={label} onClick={action} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 7, background: "transparent", color, fontSize: 13, fontWeight: 500, transition: "background .13s", textAlign: "left" }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                {icon(color, 13)} {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   NOTIFICATION BELL
══════════════════════════════════════════════════════════════════════════════ */
function NotifBell({ notifications, readIds, onMarkRead, onMarkAllRead }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const unread = notifications.filter(n => !readIds.has(n.id)).length;
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  const iconBg = { "🛡️": "rgba(34,211,238,0.15)", "⭐": "rgba(251,191,36,0.15)", "🏅": "rgba(167,139,250,0.15)", "🔓": "rgba(52,211,153,0.15)", "🏆": "rgba(249,115,22,0.15)" };
  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button onClick={() => setOpen(o => !o)} style={{ width: 36, height: 36, borderRadius: 8, cursor: "pointer", background: unread ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)", border: `1px solid ${unread ? "rgba(251,191,36,0.28)" : "rgba(255,255,255,0.10)"}`, backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", transition: "all .15s", color: unread ? "#fbbf24" : "var(--text2)" }}>
        {unread ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{display:"block",flexShrink:0}}>
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text2)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{display:"block",flexShrink:0}}>
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        )}
        {unread > 0 && <span style={{ position: "absolute", top: -5, right: -5, minWidth: 17, height: 17, borderRadius: 99, background: "linear-gradient(135deg,#ef4444,#f87171)", fontSize: 9, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid var(--bg)", padding: "0 3px", boxShadow: "0 2px 8px rgba(239,68,68,0.4)" }}>{unread}</span>}
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 340, background: "rgba(12,15,26,0.95)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", animation: "slideDown .18s ease", zIndex: 9999 }}>
          <div style={{ padding: "14px 18px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(135deg,rgba(34,211,238,0.04),transparent)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{display:"block",flexShrink:0}}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></div>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text)" }}>Notifications</span>
              {unread > 0 && <span style={{ padding: "1px 7px", borderRadius: 99, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", fontSize: 10, fontWeight: 700, color: "#f87171" }}>{unread} nouveau{unread > 1 ? "x" : ""}</span>}
            </div>
            {unread > 0 && <button onClick={onMarkAllRead} style={{ background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.18)", borderRadius: 7, padding: "4px 10px", fontSize: 11, fontWeight: 600, color: "var(--accent)", cursor: "pointer" }}>Tout lire</button>}
          </div>
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {notifications.length === 0
              ? <div style={{ padding: "32px 20px", textAlign: "center" }}><div style={{ fontSize: 32, marginBottom: 10, opacity: .5 }}>🔔</div><div style={{ fontSize: 13, color: "var(--text3)" }}>Aucune notification</div></div>
              : notifications.map((n, idx) => {
                const isR = readIds.has(n.id);
                return (
                  <div key={n.id} onClick={() => onMarkRead(n.id)} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 18px", borderBottom: idx < notifications.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", cursor: "pointer", background: isR ? "transparent" : "rgba(34,211,238,0.025)", transition: "background .14s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                    onMouseLeave={e => e.currentTarget.style.background = isR ? "transparent" : "rgba(34,211,238,0.025)"}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: iconBg[n.icon] || "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{n.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: isR ? 400 : 600, color: isR ? "var(--text2)" : "var(--text)", marginBottom: 3, lineHeight: 1.35 }}>{n.title}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--text3)", opacity: .5 }} /><span style={{ fontSize: 11, color: "var(--text3)" }}>{n.time}</span></div>
                    </div>
                    {!isR && <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, marginTop: 5, background: "var(--accent)", boxShadow: "0 0 6px rgba(34,211,238,0.5)" }} />}
                  </div>
                );
              })}
          </div>
          <div style={{ padding: "10px 18px", borderTop: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.015)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>{notifications.length} notification{notifications.length > 1 ? "s" : ""} · SafeCyber</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MINI QUIZ (par cours)
══════════════════════════════════════════════════════════════════════════════ */
function MiniQuiz({ quiz, accent, onComplete, userId }) {
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("quiz");
  const total = quiz.length;
  const score = quiz.reduce((a, q, i) => a + (answers[i] === q.a ? 1 : 0), 0);
  const pct = total > 0 ? Math.round(score / total * 100) : 0;
  const earnedXp = total === 0 ? 5 : score === 0 ? 0 : Math.round(5 * (score / total));

  const next = () => { if (qi < total - 1) { setQi(q => q + 1); setSel(null); } else setPhase("result"); };
  const pick = async (i) => {
    if (sel !== null) return;
    setSel(i);
    const newAnswers = { ...answers, [qi]: i };
    setAnswers(newAnswers);
    if (qi + 1 >= total) {
      // Sauvegarder en BDD si c'est la dernière question
      if (userId) {
        await Promise.all(quiz.map((q2, idx) => {
          if (!q2.id) return Promise.resolve();
          const isCorrect = newAnswers[idx] === q2.a;
          const selectedOptionId = q2.optionIds?.[newAnswers[idx]] ?? null;
          return api.post('/api/user-answers', {
            user: { id: userId },
            question: { id: q2.id },
            selectedOption: selectedOptionId ? String(selectedOptionId) : null,
            isCorrect,
            competenceType: q2.competenceTag || 'COURS_QUIZ',
            dateAnswered: new Date().toISOString(),
          }).catch(() => {});
        }));
      }
    }
    setTimeout(next, 900);
  };
  const q = quiz[qi];
  if (!q) return null;
  if (phase === "result") return (
    <div style={{ padding: "16px", background: "rgba(52,211,153,.05)", border: "1px solid rgba(52,211,153,.2)", borderRadius: 10, textAlign: "center" }}>
      <div style={{ fontSize: 24, marginBottom: 6 }}>✅</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#34d399", marginBottom: 4 }}>Quiz complété !</div>
      <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 12 }}>{score}/{total} correctes · +{earnedXp} XP</div>
      <button className="btn btn-xs" style={{ background: "rgba(52,211,153,.1)", color: "#34d399", border: "1px solid rgba(52,211,153,.2)" }} onClick={() => onComplete({ quiz, answers, score, total, earnedXp })}>
        Continuer {Ic.arrow("#34d399")}
      </button>
    </div>
  );
  return (
    <div style={{ padding: "16px", background: "rgba(255,255,255,.02)", border: "1px solid var(--border)", borderRadius: 10 }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Mini Quiz — Q{qi + 1}/{total}</div>
      <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
        {quiz.map((_, i) => <div key={i} style={{ height: 2, flex: 1, borderRadius: 99, background: i < qi ? accent : i === qi ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.06)", transition: "all .3s" }} />)}
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text)", marginBottom: 12, lineHeight: 1.55 }}>{q.q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {q.opts.map((opt, i) => {
          let cls = "qopt";
          if (sel !== null) { if (i === q.a) cls += " q-correct"; else if (i === sel) cls += " q-wrong"; }
          return (
            <button key={i} className={cls} onClick={() => pick(i)} disabled={sel !== null} style={{ borderRadius: 8, fontSize: 13 }}>
              <span className="mono" style={{ width: 22, height: 22, borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, background: "rgba(255,255,255,.06)", border: "1px solid var(--border2)", color: "var(--text3)" }}>
                {["A","B","C","D"][i]}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   SESSION VIEW
══════════════════════════════════════════════════════════════════════════════ */
function SessionView({ parcours, session, completedCours, coursQuizDone, onMarkCours, onMarkCoursQuiz, onSessionQuiz, onBack, onCoursConsulted, onMiniQuizPersist, userId }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showMiniQuiz, setShowMiniQuiz] = useState(false);
  const cours = session.cours[activeIdx];
  const allRead = session.cours.every(c => completedCours.has(c.id));
  const readCount = session.cours.filter(c => completedCours.has(c.id)).length;

  const selectCours = (idx) => {
    setActiveIdx(idx);
    setShowMiniQuiz(false);
    onMarkCours(session.cours[idx].id);
    onCoursConsulted?.({ courseTitle: session.cours[idx].title, sessionTitle: session.title });
  };

  const handleMiniQuizComplete = (payload) => {
    onMarkCoursQuiz(cours.id);
    setShowMiniQuiz(false);
    if (payload?.quiz && payload?.answers !== undefined) {
      const questions = payload.quiz.map(q => ({ q: q.q, opts: q.opts, a: q.a }));
      const total = payload.total ?? questions.length;
      const score = payload.score ?? questions.reduce((a, q, i) => a + (payload.answers[i] === q.a ? 1 : 0), 0);
      const earnedXp = payload.earnedXp ?? (total === 0 ? 5 : score === 0 ? 0 : Math.round(5 * (score / total)));
      onMiniQuizPersist?.({ sessionTitle: session.title, courseTitle: cours.title, questions, answersObj: payload.answers, score, total, earnedXp });
    }
  };

  if (!cours) return null;

  return (
    <div className="au" style={{ maxWidth: 980, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22, fontSize: 12, color: "var(--text3)" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack} style={{ gap: 5 }}>{Ic.back()} Dashboard</button>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: parcours.color }}>{parcours.emoji} {parcours.title}</span>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: "var(--text2)", fontWeight: 500 }}>{session.title}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "256px 1fr", gap: 12, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card" style={{ padding: "16px", borderColor: parcours.accentBorder, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: 100, height: 100, borderRadius: "50%", background: `radial-gradient(circle,${parcours.accentDim},transparent 70%)`, transform: "translate(30px,-30px)", pointerEvents: "none" }} />
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: parcours.accentDim, border: `1px solid ${parcours.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{parcours.emoji}</div>
                <div>
                  <span className="badge badge-outline" style={{ color: parcours.accent, borderColor: parcours.accentBorder, fontSize: 9, marginBottom: 4, display: "block" }}>{parcours.tag}</span>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", lineHeight: 1.3 }}>{session.title}</div>
                </div>
              </div>
              <p style={{ fontSize: 11.5, color: "var(--text3)", lineHeight: 1.55, marginBottom: 10 }}>{session.description}</p>
              <div className="prog prog-sm"><div className="prog-fill" style={{ width: `${Math.round(readCount / session.cours.length * 100)}%`, background: `linear-gradient(90deg,${parcours.accent},${parcours.accent}88)` }} /></div>
              <div style={{ fontSize: 10.5, color: "var(--text3)", marginTop: 5 }}>{readCount}/{session.cours.length} cours consultés</div>
            </div>
          </div>
          <div className="card" style={{ padding: "10px 8px" }}>
            <div style={{ fontSize: 9.5, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".08em", padding: "0 6px", marginBottom: 7 }}>Contenus</div>
            {session.cours.map((c, idx) => {
              const done = completedCours.has(c.id);
              const quizDone = coursQuizDone.has(c.id);
              const isAct = activeIdx === idx;
              return (
                <button key={c.id} className={`ctab ${isAct ? "ct-on" : ""} ${done && !isAct ? "ct-done" : ""}`} onClick={() => selectCours(idx)}>
                  <div style={{ width: 26, height: 26, borderRadius: 7, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: quizDone ? "rgba(52,211,153,.1)" : done ? `${parcours.accentDim}` : "rgba(255,255,255,.04)", border: `1px solid ${quizDone ? "rgba(52,211,153,.25)" : done ? parcours.accentBorder : "var(--border)"}`, fontSize: 11 }}>
                    {quizDone ? Ic.check("#34d399", 10) : c.type === "video" ? "▶" : "▤"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                      <span style={{ padding: "1px 5px", borderRadius: 4, fontSize: 9, fontWeight: 600, background: c.type === "video" ? "rgba(248,113,113,.1)" : "rgba(167,139,250,.1)", color: c.type === "video" ? "#f87171" : "var(--accent2)" }}>{c.type === "video" ? "Vidéo" : "Lecture"}</span>
                      <span style={{ fontSize: 10, color: "var(--text3)" }}>{c.duration}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {allRead
            ? <button className="btn btn-primary" style={{ justifyContent: "center", borderRadius: 10, fontSize: 13 }} onClick={onSessionQuiz}>
                📋 Quiz de session {Ic.arrow()}
              </button>
            : <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", fontSize: 11.5, color: "var(--text3)", textAlign: "center" }}>
                {Ic.lock("var(--text3)", 11)} Consultez tous les cours pour débloquer
              </div>
          }
        </div>

        <div>
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "18px 22px 14px", borderBottom: "1px solid var(--border)", background: `linear-gradient(135deg,${parcours.accentDim},transparent)`, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: 160, height: 160, borderRadius: "50%", background: `radial-gradient(circle,${parcours.accentDim},transparent 70%)`, transform: "translate(60px,-60px)", pointerEvents: "none" }} />
              <div style={{ position: "relative" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span className="badge badge-outline" style={{ color: parcours.accent, borderColor: parcours.accentBorder, fontSize: 9 }}>{parcours.tag}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--text3)" }}>{Ic.clock()} {cours.duration}</span>
                      {completedCours.has(cours.id) && <span style={{ fontSize: 11, color: "#34d399", display: "flex", alignItems: "center", gap: 3 }}>{Ic.check("#34d399")} Consulté</span>}
                      {coursQuizDone.has(cours.id) && <span style={{ fontSize: 11, color: "#34d399" }}>· Quiz ✓</span>}
                    </div>
                    <h2 style={{ fontSize: 17, fontWeight: 600, color: "var(--text)", lineHeight: 1.35 }}>{cours.title}</h2>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button className="btn btn-subtle btn-xs" onClick={() => setActiveIdx(i => Math.max(0, i - 1))} disabled={activeIdx === 0}>{Ic.back()} Préc.</button>
                    <button className="btn btn-subtle btn-xs" onClick={() => selectCours(Math.min(session.cours.length - 1, activeIdx + 1))} disabled={activeIdx === session.cours.length - 1}>Suiv. {Ic.arrow()}</button>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: "22px" }}>
              {cours.type === "video" ? (
                <div style={{ marginBottom: 16 }}>
                  <div className="vid-wrap" style={{ marginBottom: 14 }}>
                    <iframe src={toEmbedUrl(cours.videoUrl)} title={cours.title} allowFullScreen allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" />
                  </div>
                  <div style={{ padding: "12px 14px", borderRadius: 9, background: "rgba(248,113,113,.04)", border: "1px solid rgba(248,113,113,.1)" }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: "#f87171", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 4 }}>À propos</div>
                    <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.65 }}>{cours.description}</p>
                  </div>
                </div>
              ) : cours.type === "game" ? (
                <div style={{ marginBottom: 16 }}>
                  <iframe src={cours.gameUrl} title={cours.title} style={{ width: "100%", height: 480, border: "none", borderRadius: 12, background: "#0a0d17" }} />
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 16 }}>
                  {(cours.content || []).map((block, i) => (
                    <div key={i} className={`cp au d${Math.min(i + 1, 5)}`}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="cp-num" style={{ background: parcours.accentDim, border: `1px solid ${parcours.accentBorder}`, color: parcours.accent }}>{String(i + 1).padStart(2, "0")}</div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{block.heading}</span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, paddingLeft: 32 }}>{block.detail || block.body}</p>
                    </div>
                  ))}
                </div>
              )}
              {!completedCours.has(cours.id) && (
                <div style={{ marginBottom: 14 }}>
                  <button className="btn btn-xs" style={{ background: parcours.accentDim, color: parcours.accent, border: `1px solid ${parcours.accentBorder}` }} onClick={() => { onMarkCours(cours.id); onCoursConsulted?.({ courseTitle: cours.title, sessionTitle: session.title }); }}>
                    {Ic.check(parcours.accent)} Marquer comme consulté
                  </button>
                </div>
              )}
              {completedCours.has(cours.id) && !coursQuizDone.has(cours.id) && !showMiniQuiz && cours.quiz?.length > 0 && (
                <div style={{ padding: "12px 14px", borderRadius: 9, background: "rgba(255,255,255,.02)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>Quiz de vérification</div>
                    <div style={{ fontSize: 11.5, color: "var(--text3)" }}>{cours.quiz.length} questions — validez votre compréhension</div>
                  </div>
                  <button className="btn btn-xs btn-primary" onClick={() => setShowMiniQuiz(true)}>Démarrer {Ic.arrow()}</button>
                </div>
              )}
              {showMiniQuiz && !coursQuizDone.has(cours.id) && <MiniQuiz quiz={cours.quiz} accent={parcours.accent} onComplete={handleMiniQuizComplete} userId={userId} />}
              {coursQuizDone.has(cours.id) && (
                <div style={{ padding: "10px 14px", borderRadius: 9, background: "rgba(52,211,153,.05)", border: "1px solid rgba(52,211,153,.18)", display: "flex", alignItems: "center", gap: 9 }}>
                  {Ic.check("#34d399")} <div style={{ fontSize: 13, fontWeight: 500, color: "#34d399" }}>Quiz de cours validé</div>
                </div>
              )}
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 11.5, color: "var(--text3)" }}>Contenu {activeIdx + 1} / {session.cours.length}</span>
                {activeIdx < session.cours.length - 1 && <button className="btn btn-subtle btn-xs" onClick={() => selectCours(activeIdx + 1)}>Suivant {Ic.arrow()}</button>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg)", gap: 16 }}>
      <div className="logo-mark" style={{ width: 44, height: 44, borderRadius: 13 }}>{Ic.shield("var(--bg)", 22)}</div>
      <div className="loading-spin" />
      <div style={{ fontSize: 13, color: "var(--text3)", fontWeight: 500 }}>Chargement du parcours...</div>
    </div>
  );
}

function ErrorScreen({ onRetry }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg)", gap: 14 }}>
      <div style={{ fontSize: 36 }}>⚠️</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>Impossible de charger le parcours</div>
      <div style={{ fontSize: 13, color: "var(--text3)" }}>Vérifiez votre connexion ou contactez l'administrateur.</div>
      <button className="btn btn-primary btn-sm" onClick={onRetry}>Réessayer</button>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════════════════════════ */
export default function DashboardProDebutant({ onNavigateToPro, onNavigate, initialUser }) {
  const navigate = useNavigate();
  const [user, setUser] = useState({ prenom: "", nom: "", email: "", profession: "" });
  const [userId, setUserId] = useState(null);
  // ── FLAG : empêche d'écraser le localStorage avant que la BDD réponde ──
  const [bddRestored, setBddRestored] = useState(false);

  const STORAGE_KEY = `safecyber_progress_debutant_${user?.email || "default"}`;

  const loadProgress = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      return JSON.parse(saved);
    } catch { return null; }
  };
  const savedProgress = loadProgress();

  const [parcours, setParcours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // ── Tous les états restaurés depuis localStorage dès le démarrage ──
  const [completedSessions, setCompletedSessions] = useState(() => new Set(savedProgress?.completedSessions || []));
  const [completedCours, setCompletedCours] = useState(() => new Set(savedProgress?.completedCours || []));
  const [coursQuizDone, setCoursQuizDone] = useState(() => new Set(savedProgress?.coursQuizDone || []));
  const [sessionQuizDone, setSessionQuizDone] = useState(() => new Set(savedProgress?.sessionQuizDone || []));
  const [finalQuizDone, setFinalQuizDone] = useState(() => savedProgress?.finalQuizDone || false);
  const [finalQuizScore, setFinalQuizScore] = useState(() => savedProgress?.finalQuizScore || null);
  // ── Scores réels pour calcul XP proportionnel ──
  const [sessionQuizScores, setSessionQuizScores] = useState(() => savedProgress?.sessionQuizScores || {});
  const [miniQuizScores, setMiniQuizScores] = useState(() => savedProgress?.miniQuizScores || {});

  // ── Sauvegarde localStorage — SEULEMENT après restauration BDD ──
  useEffect(() => {
    if (!bddRestored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completedSessions: [...completedSessions],
        completedCours: [...completedCours],
        coursQuizDone: [...coursQuizDone],
        sessionQuizDone: [...sessionQuizDone],
        finalQuizDone,
        finalQuizScore,
        sessionQuizScores,
        miniQuizScores,
      }));
    } catch {}
  }, [bddRestored, completedSessions, completedCours, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore, sessionQuizScores, miniQuizScores, STORAGE_KEY]);

  const [view, setView] = useState({ s: "dash", pIdx: null, sessionId: null });
  const [expandedParcours, setExpandedParcours] = useState(new Set([0]));
  const [showProfile, setShowProfile] = useState(false);
  const [activeNav, setActiveNav] = useState("dash");

  // ── Recommandations IA (une seule fois par niveau) ────────────
  const {
    recommendations: aiRecos,
    loading: aiLoading,
    showModal: showRecoModal,
    triggerRecommendation,
    consultRecommendation,
    closeModal: closeRecoModal,
    reset: resetAI,
  } = useRecommendationOnce({ userId, role: 'PRO', level: 'DEBUTANT' });
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [pendingContinue, setPendingContinue] = useState(null);

  const { enrollInSession, onCoursConsulted, onSessionComplete, onFinalQuizComplete } = useDashboardBDD({ profil: "PROFESSIONNEL", niveau: "DEBUTANT" });

  // ── Récupérer le profil complet depuis la BDD ──
  useEffect(() => {
    fetchUserProfile().then(prof => {
      if (!prof) return;
      setUserId(prof.id);
      setUser({ prenom: prof.prenom || "", nom: prof.nom || "", email: prof.email || "", profession: prof.profession || "" });
    }).catch(() => {});
  }, []);

  // ── Restauration depuis BDD via /api/sessions/my (basé sur JWT) ──
  useEffect(() => {
    if (parcours.length === 0) return;

    api.get("/api/sessions/my")
      .then(res => {
        const enrolledIds = res.data?.enrolledSessionIds || [];
        const serverUserId = res.data?.userId;
        if (serverUserId) setUserId(serverUserId);

        if (enrolledIds.length > 0) {
          const doneBackendIds = new Set(enrolledIds.map(id => String(id)));
          const doneSessionsFront = new Set();
          const doneFrontIds = new Set();
          for (const p of parcours) {
            for (const sess of p.sessions) {
              if (doneBackendIds.has(String(sess.backendId))) {
                doneSessionsFront.add(sess.id);
                doneFrontIds.add(sess.id);
              }
            }
          }
          setCompletedSessions(doneSessionsFront);
          setSessionQuizDone(doneFrontIds);

          // ✅ FALLBACK : Si une session est complétée, tous ses cours sont forcément consultés
          // Corrige le bug "Cours consultés : 0" quand la BDD a les sessions mais pas les consultations
          if (doneSessionsFront.size > 0) {
            const impliedCours = new Set();
            for (const p of parcours) {
              for (const sess of p.sessions) {
                if (doneSessionsFront.has(sess.id)) {
                  for (const c of sess.cours) impliedCours.add(c.id);
                }
              }
            }
            if (impliedCours.size > 0) {
              setCompletedCours(prev => new Set([...prev, ...impliedCours]));
            }
          }
        }

        // ✅ Restaurer les cours consultés + quiz final en séquence garantie
        const uid = res.data?.userId;
        if (uid) {
          const restoreConsultations = api.get(`/api/user-answers/consultations/${uid}`)
            .then(r => {
              const titles = r.data?.consultedCourseTitles || [];
              if (titles.length > 0) {
                const titleToFrontId = {};
                const titleToFrontIdNorm = {};
                for (const p of parcours) {
                  for (const sess of p.sessions) {
                    for (const c of sess.cours) {
                      if (c.title) {
                        titleToFrontId[c.title] = c.id;
                        titleToFrontIdNorm[c.title.trim().toLowerCase()] = c.id;
                      }
                    }
                  }
                }
                const restored = new Set(
                  titles
                    .map(t => titleToFrontId[t] || titleToFrontIdNorm[t?.trim().toLowerCase()])
                    .filter(Boolean)
                );
                const finalRestored = restored.size > 0 ? restored : new Set(savedProgress?.completedCours || []);
                if (finalRestored.size > 0) setCompletedCours(finalRestored);
              }
            })
            .catch(() => {});

          const restoreQuizFinal = api.get("/api/scores/final-quiz-done", { params: { userId: uid, label: "Pro Débutant" } })
            .then(r => {
              if (r.data?.done) {
                setFinalQuizDone(true);
                return api.get("/api/scores", { params: { userId: uid } })
                  .then(r2 => {
                    const scores = Array.isArray(r2.data) ? r2.data : [];
                    const entry = scores.find(s => s.label?.includes("Pro Débutant"));
                    if (entry) setFinalQuizScore({ score: Math.round((entry.score / 100) * 20), pct: Math.round(entry.score) });
                  }).catch(() => {});
              }
            })
            .catch(() => {});

          // Restaurer les scores des quiz de session → recalcul XP correct après reconnexion
          const restoreSessionScores = api.get("/api/scores", { params: { userId: uid } })
            .then(r2 => {
              const scores = Array.isArray(r2.data) ? r2.data : [];
              const sessionScores = scores.filter(s => s.label?.startsWith("Quiz session —"));
              if (sessionScores.length > 0) {
                const titleToSessId = {};
                for (const p of parcours) {
                  for (const sess of p.sessions) {
                    titleToSessId[sess.title] = sess.id;
                  }
                }
                const restored = {};
                for (const s of sessionScores) {
                  const title = s.label.replace("Quiz session — ", "").trim();
                  const sessId = titleToSessId[title];
                  if (sessId) {
                    const pctVal = Math.round(s.score);
                    restored[sessId] = {
                      score: Math.round((pctVal / 100) * 4),
                      total: 4,
                      pct: pctVal,
                    };
                  }
                }
                if (Object.keys(restored).length > 0) {
                  setSessionQuizScores(prev => ({ ...prev, ...restored }));
                }
              }
            })
            .catch(() => {});

          Promise.all([restoreConsultations, restoreQuizFinal, restoreSessionScores])
            .finally(() => setBddRestored(true));
        } else {
          setBddRestored(true);
        }
      })
      .catch(() => setBddRestored(true));
  }, [parcours]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await api.get("/api/sessions", {
        params: { niveau: "DEBUTANT", profil: "PROFESSIONNEL" },
      });
      const rawSessions = Array.isArray(res.data) ? res.data : [];
      const sorted = rawSessions.sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));

      const sessionsWithCours = await Promise.all(
        sorted.map(async (sess) => {
          if (Array.isArray(sess.coursList) && sess.coursList.length > 0) return sess;
          if (Array.isArray(sess.cours) && sess.cours.length > 0) return { ...sess, coursList: sess.cours };
          try {
            const detailRes = await api.get(`/api/sessions/${sess.id}`);
            const detail = detailRes.data;
            const coursList = Array.isArray(detail.coursList) ? detail.coursList
              : Array.isArray(detail.cours) ? detail.cours : [];
            return { ...sess, coursList };
          } catch {
            return { ...sess, coursList: [] };
          }
        })
      );

      const built = buildParcours(sessionsWithCours);
      setParcours(built);
    } catch (err) {
      console.error("Erreur chargement parcours:", err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const TOTAL_SESSIONS = useMemo(() => parcours.reduce((s, p) => s + p.sessions.length, 0), [parcours]);
  const TOTAL_COURS = useMemo(() => parcours.reduce((s, p) => p.sessions.reduce((ss, sess) => ss + sess.cours.length, 0) + s, 0), [parcours]);
  const completedCoursCount = completedCours.size;
  // ── XP calculés sur les vrais scores ──────────────────────────────────────
  // Session quiz : max 20 XP × (bonnes réponses / total)
  const sessionQuizXp = Object.values(sessionQuizScores).reduce((acc, s) => {
    if (!s || s.total === 0) return acc;
    return acc + Math.round(20 * (s.score / s.total));
  }, 0);
  // Mini-quiz (cours) : max 5 XP × (bonnes réponses / total)
  const miniQuizXp = Object.values(miniQuizScores).reduce((acc, s) => {
    if (!s || s.total === 0) return acc;
    return acc + Math.round(5 * (s.score / s.total));
  }, 0);
  // Quiz final : proportionnel sur 150 XP
  const finalXp = finalQuizDone && finalQuizScore
    ? Math.round(150 * ((finalQuizScore.pct ?? 0) / 100))
    : 0;
  const xp = sessionQuizXp + miniQuizXp + finalXp;
  const pct = TOTAL_SESSIONS > 0 ? Math.round(completedSessions.size / TOTAL_SESSIONS * 100) : 0;

  const isSessionUnlocked = useCallback((pIdx, sIdx) => {
    if (!parcours[pIdx]) return false;
    if (pIdx === 0 && sIdx === 0) return true;
    if (sIdx === 0) return parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id)) ?? false;
    return completedSessions.has(parcours[pIdx].sessions[sIdx - 1]?.id);
  }, [completedSessions, parcours]);

  const allSessionsDone = TOTAL_SESSIONS > 0 && completedSessions.size === TOTAL_SESSIONS;

  // ── Achievements dynamiques ──────────────────────────────────────────
  const achieveProgressState = useMemo(() => ({
    completedSessions, completedCours, coursQuizDone, sessionQuizDone,
    finalQuizDone, finalQuizScore,
    allSessionsDone: TOTAL_SESSIONS > 0 && completedSessions.size === TOTAL_SESSIONS,
    progressionPct: TOTAL_SESSIONS > 0 ? Math.round(completedSessions.size / TOTAL_SESSIONS * 100) : 0,
    xp,
    analytics: { quizScores: [], avgScore: 0, successRate: 0 },
  }), [completedSessions, completedCours, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore, TOTAL_SESSIONS, xp]);

  const { newlyUnlocked: newAchievements, clearNewlyUnlocked } = useAchievements({ niveau: 'DEBUTANT', progressState: achieveProgressState });
  const [toastAch, setToastAch] = useState(null);

  useEffect(() => {
    if (newAchievements.length > 0) {
      setToastAch(newAchievements[0]);
      clearNewlyUnlocked();
      const t = setTimeout(() => setToastAch(null), 4000);
      return () => clearTimeout(t);
    }
  }, [newAchievements, clearNewlyUnlocked]);

  // ── Notifications depuis la BDD (polling 30s) + notifs locales de progression ──
  const { notifications: apiNotifs, unreadCount: apiUnread, markRead: markOneRead, markAllRead: markAllApiRead } = useNotifications();
  const notifications = useMemo(() => {
    // Notifs locales de progression (statiques selon l'état du dashboard)
    const local = [
      { id: "n0", icon: "🛡️", title: `Bienvenue${user.prenom ? ", " + user.prenom : ""} sur SafeCyber !`, time: "Maintenant", cond: true },
      { id: "n1", icon: "⭐", title: "Commencez votre première session", time: "Il y a 1 min", cond: completedSessions.size === 0 },
      { id: "n2", icon: "🏅", title: "Badge débloqué — Félicitations !", time: "Il y a 2 min", cond: completedSessions.size >= 1 },
      { id: "n3", icon: "🔓", title: "Nouvelle session disponible", time: "Il y a 5 min", cond: completedSessions.size >= 1 },
      { id: "n4", icon: "🏆", title: "Mi-parcours atteint — Continuez !", time: "Il y a 10 min", cond: TOTAL_SESSIONS > 0 && completedSessions.size >= Math.ceil(TOTAL_SESSIONS / 2) },
      { id: "n5", icon: "🎯", title: "Quiz Final débloqué — Testez vos connaissances !", time: "Il y a 1 min", cond: allSessionsDone && !finalQuizDone },
    ].filter(n => n.cond);
    // Notifs admin depuis la BDD (en tête, les plus récentes d'abord)
    const fromApi = apiNotifs.map(n => ({ id: n.id, icon: n.icon, title: n.text, time: n.time, isApi: true, read: n.read }));
    return [...fromApi, ...local];
  }, [apiNotifs, completedSessions.size, allSessionsDone, finalQuizDone, TOTAL_SESSIONS, user.prenom]);
  const [localReadIds, setLocalReadIds] = useState(new Set());
  const readNotifIds = useMemo(() => {
    const apiReadIds = new Set(notifications.filter(n => n.isApi && n.read).map(n => n.id));
    return new Set([...apiReadIds, ...localReadIds]);
  }, [notifications, localReadIds]);
  const setReadNotifIds = useCallback((updater) => {
    setLocalReadIds(prev => {
      const newSet = typeof updater === 'function' ? updater(prev) : updater;
      newSet.forEach(id => { if (typeof id !== 'string') markOneRead(id); });
      return newSet;
    });
  }, [markOneRead]);
  const unreadNotifCount = notifications.filter(n => !readNotifIds.has(n.id)).length;

  const go = useCallback((s, pIdx = null, sessionId = null) => setView({ s, pIdx, sessionId }), []);
  const currentP = view.pIdx !== null ? parcours[view.pIdx] : null;
  const currentS = currentP ? currentP.sessions.find(s => s.id === view.sessionId) : null;

  useEffect(() => {
    if (view.s !== "session" || !currentS?.backendId) return;
    enrollInSession(currentS.backendId);
  }, [view.s, view.sessionId, currentS, enrollInSession]);

  const handleSessionQuizComplete = useCallback((payload) => {
    const sessId = payload?.session?.id || view.sessionId;
    setSessionQuizDone(p => { const n = new Set(p); n.add(sessId); return n; });
    setCompletedSessions(p => { const n = new Set(p); n.add(sessId); return n; });
    // ── Stocker le vrai score pour calcul XP proportionnel ──
    if (payload?.total > 0) {
      setSessionQuizScores(prev => ({
        ...prev,
        [sessId]: { score: payload.score ?? 0, total: payload.total },
      }));
    }
    if (payload?.answers && payload?.session) {
      onSessionComplete({ sessionTitle: payload.session.title, score: payload.score, total: payload.total });
    }
    setTimeout(() => go("dash"), 0);
  }, [go, view.sessionId, onSessionComplete]);

  const handleFinalQuizComplete = useCallback(async (score, pct, answersObj, questions) => {
    setFinalQuizDone(true);
    setFinalQuizScore({ score, pct, attempts: (finalQuizScore?.attempts ?? 0) + 1 });
    setTimeout(() => go("dash"), 0);

    // ✅ FIX RACE CONDITION : sauvegarder le score en BDD avec await
    // AVANT d'appeler completeLevelAndAdvance — sinon le backend ne trouve pas
    // le score en base et retourne 403 (hasPassed70 retourne false).
    try {
      await api.post("/api/scores", {
        user: { id: userId },
        score: pct,
        label: "Quiz Final — Pro Débutant",
        datePassage: new Date().toISOString().replace("Z", ""),
      });
    } catch (e) { console.warn("saveScore final quiz:", e.message); }

    // Sauvegarder les réponses en arrière-plan (fire-and-forget)
    onFinalQuizComplete?.({
      sessionTitle: "Quiz Final — Pro Débutant",
      label: "Quiz Final — Pro Débutant",
      niveauLabel: "Débutant",
      questions: questions || [],
      answersObj: answersObj || {},
      score: pct, total: 100,
    });

    // ── Recommandations IA ──────────────────────────────────────────────
    // Génère une seule fois (même si score < 70%). Si déjà générée → réaffiche.
    triggerRecommendation();

    // ✅ Débloque le niveau Intermédiaire si score >= 70%
    if (pct >= 70) {
      try {
        const passed = JSON.parse(localStorage.getItem("safecyber_final_quiz_passed") || "{}");
        passed.debutant = true;
        localStorage.setItem("safecyber_final_quiz_passed", JSON.stringify(passed));
      } catch {}
      try {
        const { default: ProProgressionService } = await import("../services/ProProgressionService");
        await ProProgressionService.completeLevelAndAdvance("DEBUTANT", pct, "Quiz Final — Pro Débutant", xp);
      } catch (e) { console.warn("completeLevelAndAdvance DEBUTANT:", e.message); }

      // — Enregistrer les XP dans User.nbXp (comme profil enfant) —
      if (userId && xp > 0) {
        try {
          await api.post('/api/users/xp', { xp, niveau: 'DEBUTANT' });
        } catch(e) { console.warn('Save XP PRO DEBUTANT:', e.message); }
      }
    }
  }, [go, onFinalQuizComplete, triggerRecommendation, userId]);

  const markCours = useCallback(id => setCompletedCours(p => { const n = new Set(p); n.add(id); return n; }), []);
  const markCoursQuiz = useCallback(id => setCoursQuizDone(p => { const n = new Set(p); n.add(id); return n; }), []);
  const toggleExpand = id => setExpandedParcours(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const nextSession = useMemo(() => {
    for (let pIdx = 0; pIdx < parcours.length; pIdx++)
      for (let sIdx = 0; sIdx < parcours[pIdx].sessions.length; sIdx++)
        if (!completedSessions.has(parcours[pIdx].sessions[sIdx].id) && isSessionUnlocked(pIdx, sIdx))
          return { pIdx, sessionId: parcours[pIdx].sessions[sIdx].id };
    return null;
  }, [completedSessions, isSessionUnlocked, parcours]);

  const displayName = user.prenom ? `${user.prenom} ${user.nom || ""}`.trim() : (user.email ? user.email.split("@")[0] : "Professionnel");
  const userInitials = user.prenom && user.nom ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : user.prenom ? user.prenom.slice(0,2).toUpperCase() : user.email ? user.email.slice(0,2).toUpperCase() : "SC";
  const saveUser = (u) => { setUser(prev => ({ ...prev, ...u })); };

  const NAV_ITEMS = [
    { id: "dash", label: "Tableau de bord", icon: Ic.home },
    { id: "sessions", label: "Sessions", icon: Ic.book },
    { id: "modules", label: "Modules", icon: Ic.layers },
    { id: "achievements", label: "Achievements", icon: Ic.trophy },
    { id: "analytiques", label: "Analytiques", icon: Ic.bar },
  ];

  if (loading) return <><style>{S}</style><LoadingScreen /></>;
  if (loadError) return <><style>{S}</style><ErrorScreen onRetry={fetchData} /></>;

  return (
    <>
      <style>{S}</style>
      {showProfile && <ProfileModal user={user} userId={userId} onSave={u => { saveUser(u); setShowProfile(false); }} onClose={() => setShowProfile(false)} />}

      {/* ── Modal Recommandations IA ── */}
      {(showRecoModal || aiLoading) && (
        <AIRecommendationsModal
          recommendations={aiRecos}
          loading={aiLoading}
          profil="PRO"
          onClose={() => { closeRecoModal(); resetAI(); setPendingContinue(null); }}
          onContinue={() => {
            closeRecoModal();
            resetAI();
            if (pendingContinue) { pendingContinue(); setPendingContinue(null); }
          }}
        />
      )}

      {/* ── Modal Historique Recommandations ── */}
      {showHistoryModal && (
        <RecommendationsHistoryModal
          userId={userId}
          profil="PRO"
          niveau="DEBUTANT"
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      <div className="app">
        <nav className="sidebar">
          <div style={{ padding: "18px 16px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="logo-mark">{Ic.shield()}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", letterSpacing: "-.01em" }}>CyberSafe</div>
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 1 }}>Academy · Débutant</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
            <div className="nav-section-label">Général</div>
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <div key={id} className={`nav-link ${activeNav === id ? "active" : ""}`} onClick={() => { setActiveNav(id); if (view.s !== "dash") go("dash"); }}>
                {Icon(activeNav === id ? "var(--accent)" : "currentColor")} {label}
              </div>
            ))}

            {allSessionsDone && (
              <div className={`nav-link ${view.s === "finalquiz" ? "active" : ""}`}
                style={{ background: finalQuizDone ? ((finalQuizScore?.pct ?? 0) >= 70 ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)") : "rgba(251,191,36,0.08)", borderLeft: `3px solid ${finalQuizDone ? ((finalQuizScore?.pct ?? 0) >= 70 ? "#34d399" : "#f87171") : "#fbbf24"}`, marginLeft: 8, paddingLeft: 11 }}
                onClick={() => go("finalquiz")}>
                <span style={{ fontSize: 14 }}>🏆</span>
                <span style={{ fontSize: 12.5, color: finalQuizDone ? ((finalQuizScore?.pct ?? 0) >= 70 ? "#34d399" : "#f87171") : "#fbbf24", fontWeight: 600 }}>Quiz Final de Niveau</span>
                {finalQuizDone
                  ? <span className="mono" style={{ marginLeft: "auto", fontSize: 10, color: (finalQuizScore?.pct ?? 0) >= 70 ? "#34d399" : "#f87171" }}>{finalQuizScore?.pct}% {(finalQuizScore?.pct ?? 0) >= 70 ? "✓" : "✗"}</span>
                  : <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: "#fbbf24", boxShadow: "0 0 6px rgba(251,191,36,0.6)" }} />
                }
              </div>
            )}

            <div className="sep" style={{ margin: "10px 14px" }} />
            <div className="nav-section-label">Parcours</div>
            {parcours.map((p, pIdx) => {
              const pUnlocked = pIdx === 0 || parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id));
              const exp = expandedParcours.has(p.id);
              const pDone = p.sessions.every(s => completedSessions.has(s.id));
              return (
                <div key={p.id}>
                  <div className="nav-link" style={{ opacity: pUnlocked ? 1 : .35, cursor: pUnlocked ? "pointer" : "not-allowed" }} onClick={() => pUnlocked && toggleExpand(p.id)}>
                    <span style={{ fontSize: 14, color: pUnlocked ? p.accent : "var(--text3)", flexShrink: 0 }}>{pUnlocked ? p.emoji : "🔒"}</span>
                    <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", fontSize: 12.5 }}>{p.title}</span>
                    <span className="mono" style={{ fontSize: 10, color: "var(--text3)" }}>{p.sessions.filter(s => completedSessions.has(s.id)).length}/{p.sessions.length}</span>
                    {pDone ? Ic.check("#34d399", 11) : pUnlocked ? Ic.chevron(exp ? "up" : "down", "var(--text3)", 11) : null}
                  </div>
                  {exp && pUnlocked && p.sessions.map((sess, sIdx) => {
                    const sDone = completedSessions.has(sess.id);
                    const sQuizDone = sessionQuizDone.has(sess.id);
                    const sUnlocked = isSessionUnlocked(pIdx, sIdx);
                    const isAct = view.sessionId === sess.id;
                    return (
                      <div key={sess.id} className={`nav-sub ${isAct ? "active" : ""}`}
                        style={{ opacity: sUnlocked ? 1 : .4, cursor: sUnlocked ? "pointer" : "not-allowed" }}
                        onClick={() => sUnlocked && go("session", pIdx, sess.id)}>
                        <span style={{ fontSize: 11, flexShrink: 0 }}>{sDone ? Ic.check("#34d399", 10) : sUnlocked ? "▸" : Ic.lock("var(--text3)", 10)}</span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{sess.title}</span>
                        <span className="mono" style={{ fontSize: 9, color: sQuizDone ? "#34d399" : "var(--text3)", flexShrink: 0 }}>
                          {sQuizDone ? "✓" : `${sess.cours.length}c`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div style={{ padding: "8px 8px 0" }}>
            <div className="nav-section-label" style={{ padding: "0 6px", marginBottom: 6 }}>Accès rapide</div>
            <Link to="/ProAccessNiveaux" className="nav-link"
              style={{ cursor: "pointer", transition: "all .14s" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--surface3)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <span style={{ fontSize: 13 }}>🎯</span>
              <span style={{ flex: 1, fontSize: 12.5 }}>Voir tous les niveaux</span>
              {Ic.arrow("#22d3ee", 11)}
            </Link>
          </div>

          <div style={{ padding: "8px 8px 0" }}>
            <div className="nav-section-label" style={{ padding: "0 6px", marginBottom: 6 }}>Mes niveaux</div>
            {[
              { label: "Débutant", emoji: "🌱", route: null, color: "#22d3ee" },
              { label: "Intermédiaire", emoji: "⚡", route: "/DashboardProIntermediare", color: "#a78bfa" },
              { label: "Expert", emoji: "🔥", route: "/DashboardProExpert", color: "#f87171" },
            ].map(({ label, emoji, route, color }) => {
              const isCur = !route;
              const quizPassed = finalQuizDone && (finalQuizScore?.pct ?? 0) >= 70;
              const isLocked =
                label === "Intermédiaire" ? !quizPassed :
                label === "Expert" ? true : false; // Expert toujours verrouillé depuis Niveau Débutant
              return (
                <div key={label}
                  onClick={() => {
                    if (!isCur && !isLocked) {
                      if (onNavigate) onNavigate(route);
                      else navigate(route);
                    }
                  }}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 7, marginBottom: 2, cursor: isCur || isLocked ? "default" : "pointer", background: isCur ? "rgba(34,211,238,0.08)" : "transparent", border: isCur ? "1px solid rgba(34,211,238,0.18)" : "1px solid transparent", opacity: isLocked ? 0.4 : 1, transition: "all .14s" }}
                  onMouseEnter={e => { if (!isCur && !isLocked) e.currentTarget.style.background = "var(--surface3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = isCur ? "rgba(34,211,238,0.08)" : "transparent"; }}>
                  <span style={{ fontSize: 13 }}>{isLocked ? "🔒" : emoji}</span>
                  <span style={{ flex: 1, fontSize: 12.5, fontWeight: isCur ? 600 : 400, color: isCur ? color : "var(--text2)" }}>{label}</span>
                  {isCur && <span style={{ fontSize: 9, fontWeight: 700, color, padding: "1px 6px", borderRadius: 99, background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)" }}>Actuel</span>}
                  {!isCur && !isLocked && Ic.arrow(color, 11)}
                  {isLocked && <span style={{ fontSize: 9, color: "var(--text3)" }}>Verrouillé</span>}
                </div>
              );
            })}
          </div>
          <div className="sep" style={{ margin: "8px 14px" }} />

          <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 9, background: "rgba(255,255,255,.04)", cursor: "pointer", transition: "background .15s" }}
              onClick={() => setShowProfile(true)}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.07)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.04)"}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 700, color: "var(--bg)" }}>{userInitials}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>{Ic.star("#fbbf24")} <span style={{ color: "#fbbf24", fontWeight: 500 }}>{xp}</span> XP</div>
              </div>
              {Ic.edit("var(--text3)", 12)}
            </div>
          </div>
        </nav>

        <div className="content-area">
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {view.s !== "dash" && <button className="btn btn-subtle btn-xs" style={{ marginRight: 4 }} onClick={() => go("dash")}>{Ic.back()}</button>}
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  {view.s === "dash" && activeNav === "dash" && "Tableau de bord — Niveau Débutant"}
                  {view.s === "dash" && activeNav === "sessions" && "Sessions de formation"}
                  {view.s === "dash" && activeNav === "modules" && "Modules — À compléter"}
                  {view.s === "dash" && activeNav === "achievements" && "Achievements & Badges"}
                  {view.s === "dash" && activeNav === "analytiques" && "Analytiques & Statistiques"}
                  {view.s === "dash" && !["dash","sessions","modules","achievements","analytiques"].includes(activeNav) && "Tableau de bord — Niveau Débutant"}
                  {view.s === "session" && currentS?.title}
                  {view.s === "sessquiz" && `📋 Quiz de session — ${currentS?.title}`}
                  {view.s === "finalquiz" && "🏆 Quiz Final de Niveau — Débutant"}
                </span>
                {view.s === "dash" && <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: 10 }}>{completedSessions.size}/{TOTAL_SESSIONS} sessions complétées</span>}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(34,211,238,.07)", border: "1px solid rgba(34,211,238,.14)", fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>{pct}%</div>
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(251,191,36,.06)", border: "1px solid rgba(251,191,36,.14)", fontSize: 12, fontWeight: 600, color: "#fbbf24", display: "flex", alignItems: "center", gap: 5 }}>{Ic.star("#fbbf24")} {xp} XP</div>
              <NotifBell notifications={notifications} readIds={readNotifIds} onMarkRead={id => { if (typeof id !== 'string') markOneRead(id); setReadNotifIds(s => new Set([...s, id])); }} onMarkAllRead={() => { markAllApiRead(); setReadNotifIds(new Set(notifications.map(n => n.id))); }} />
              <UserDropdown user={user} onEditProfile={() => setShowProfile(true)} onLogout={() => {
                AuthService.logout();
                if (onNavigate) onNavigate("/");
                else navigate("/");
              }} />
            </div>
          </header>

          <main className="page">

            {/* ── Sections de navigation (Sessions, Modules, Achievements, Analytiques) ── */}
            {view.s === "dash" && activeNav === "sessions" && (
              <SessionsView
                parcours={parcours}
                completedSessions={completedSessions}
                sessionQuizDone={sessionQuizDone}
                isSessionUnlocked={isSessionUnlocked}
                onGoToSession={(pIdx, sessId) => go("session", pIdx, sessId)}
              />
            )}
            {view.s === "dash" && activeNav === "modules" && (
              <ModulesView
                parcours={parcours}
                completedSessions={completedSessions}
                completedCours={completedCours}
                coursQuizDone={coursQuizDone}
                isSessionUnlocked={isSessionUnlocked}
                onGoToSession={(pIdx, sessId) => go("session", pIdx, sessId)}
              />
            )}
            {view.s === "dash" && activeNav === "analytiques" && (
              <AnalyticsView
                analytics={{ quizScores: [], successRate: 0, avgScore: 0, studyTime: completedCours.size * 5, lastActivity: null }}
                progressionPct={pct}
                completedSessions={completedSessions}
                completedCours={completedCours}
                sessionQuizDone={sessionQuizDone}
                coursQuizDone={coursQuizDone}
                finalQuizDone={finalQuizDone}
                finalQuizScore={finalQuizScore}
                TOTAL_SESSIONS={TOTAL_SESSIONS}
                TOTAL_COURS={TOTAL_COURS}
                xp={xp}
                mastery={{ label: pct >= 90 ? "Expert" : pct >= 60 ? "Avancé" : pct >= 30 ? "Intermédiaire" : "Débutant", color: pct >= 90 ? "#34d399" : pct >= 60 ? "#22d3ee" : pct >= 30 ? "#a78bfa" : "#f87171", emoji: pct >= 90 ? "🌟" : pct >= 60 ? "⚡" : pct >= 30 ? "📈" : "🌱" }}
                accent="var(--accent)"
              />
            )}
            {view.s === "dash" && activeNav === "achievements" && (
              <AchievementsView niveau="DEBUTANT" progressState={achieveProgressState} />
            )}

            {/* ── Dashboard principal (Tableau de bord) ── */}
            {view.s === "dash" && !["sessions","modules","analytiques","achievements"].includes(activeNav) && (
              <><div className="au" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
                  {[
                    { l: "Sessions complétées", v: completedSessions.size, sub: `/ ${TOTAL_SESSIONS}`, c: "var(--accent)", d: "d1" },
                    { l: "Progression", v: `${pct}%`, sub: "du parcours", c: "var(--accent2)", d: "d2" },
                    { l: "XP accumulés", v: xp, sub: "total", c: "#fbbf24", d: "d3" },
                    { l: "Cours consultés", v: completedCoursCount, sub: `/ ${TOTAL_COURS} cours`, c: "#34d399", d: "d4" },
                  ].map(({ l, v, sub, c, d }) => (
                    <div key={l} className={`card hoverable ${d}`} style={{ padding: "18px 20px" }}>
                      <div className="kpi-label">{l}</div>
                      <div className="mono kpi-value" style={{ color: c }}>{v}</div>
                      <div className="kpi-sub">{sub}</div>
                    </div>
                  ))}
                </div>

                <div className="card au d2" style={{ padding: "20px 22px", marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>Progression du parcours</div>
                      <div style={{ fontSize: 12, color: "var(--text3)" }}>Chaque session se déverrouille après validation du quiz de session</div>
                    </div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 300, color: "var(--accent)" }}>{pct}%</div>
                  </div>
                  <div className="prog" style={{ marginBottom: 16 }}><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    {parcours.map((p, pIdx) => {
                      const pUnlocked = pIdx === 0 || parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id));
                      const pDone = p.sessions.every(s => completedSessions.has(s.id));
                      const pCur = pUnlocked && !pDone;
                      return (
                        <div key={p.id} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: pUnlocked ? "pointer" : "default" }} onClick={() => pUnlocked && go("session", pIdx, p.sessions[0].id)}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: pDone ? "rgba(52,211,153,.1)" : pCur ? p.accentDim : "rgba(255,255,255,.04)", border: `1.5px solid ${pDone ? "rgba(52,211,153,.4)" : pCur ? p.accentBorder : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, transition: "all .35s" }}>
                            {pDone ? Ic.check("#34d399", 11) : <span style={{ color: pUnlocked ? p.accent : "var(--text3)" }}>{pUnlocked ? p.emoji : "🔒"}</span>}
                          </div>
                          <div style={{ fontSize: 9.5, color: pDone ? "#34d399" : pCur ? p.accent : "var(--text3)", fontWeight: pDone || pCur ? 600 : 400, textAlign: "center", maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {p.title.split(" ").slice(0, 2).join(" ")}
                          </div>
                        </div>
                      );
                    })}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: allSessionsDone ? "pointer" : "default", opacity: allSessionsDone ? 1 : .3 }} onClick={() => allSessionsDone && go("finalquiz")}>
                      <div className={allSessionsDone && !finalQuizDone ? "final-pulse" : ""} style={{ width: 32, height: 32, borderRadius: "50%", background: finalQuizDone ? "rgba(52,211,153,.1)" : allSessionsDone ? "rgba(251,191,36,.1)" : "rgba(255,255,255,.04)", border: `1.5px solid ${finalQuizDone ? "rgba(52,211,153,.4)" : allSessionsDone ? "rgba(251,191,36,.4)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, transition: "all .35s" }}>
                        {finalQuizDone ? Ic.check("#34d399", 11) : <span>🏆</span>}
                      </div>
                      <div style={{ fontSize: 9.5, color: finalQuizDone ? "#34d399" : allSessionsDone ? "#fbbf24" : "var(--text3)", fontWeight: allSessionsDone ? 600 : 400, textAlign: "center", maxWidth: 60 }}>Quiz Final</div>
                    </div>
                  </div>
                </div>

                {nextSession && !allSessionsDone && (
                  <div className="card au d3" style={{ padding: "18px 22px", marginBottom: 18, borderColor: "rgba(34,211,238,.12)", background: "rgba(34,211,238,.03)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>
                        {completedSessions.size === 0 ? "Commencez votre formation" : "Reprenez votre progression"}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text3)" }}>
                        {parcours[nextSession.pIdx]?.title} — {parcours[nextSession.pIdx]?.sessions.find(s => s.id === nextSession.sessionId)?.title}
                      </div>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => go("session", nextSession.pIdx, nextSession.sessionId)}>
                      {completedSessions.size === 0 ? "Démarrer" : "Continuer"} {Ic.arrow()}
                    </button>
                  </div>
                )}

                {allSessionsDone && (() => {
                  const quizPassed = finalQuizDone && (finalQuizScore?.pct ?? 0) >= 70;
                  const quizFailed = finalQuizDone && (finalQuizScore?.pct ?? 0) < 70;
                  const borderColor = quizPassed ? "rgba(52,211,153,.25)" : quizFailed ? "rgba(248,113,113,.28)" : "rgba(251,191,36,.28)";
                  const bgColor = quizPassed ? "rgba(52,211,153,.03)" : quizFailed ? "rgba(248,113,113,.04)" : "rgba(251,191,36,.04)";
                  const iconBg = quizPassed ? "rgba(52,211,153,.12)" : quizFailed ? "rgba(248,113,113,.12)" : "rgba(251,191,36,.12)";
                  const iconBorder = quizPassed ? "rgba(52,211,153,.3)" : quizFailed ? "rgba(248,113,113,.3)" : "rgba(251,191,36,.3)";
                  const titleColor = quizPassed ? "#34d399" : quizFailed ? "#f87171" : "#fbbf24";
                  return (
                  <div className="card au d3" style={{ padding: "20px 24px", marginBottom: 18, borderColor, background: bgColor, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 12, background: iconBg, border: `1px solid ${iconBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                        {quizPassed ? "✅" : quizFailed ? "❌" : "🏆"}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: titleColor, marginBottom: 3 }}>
                          {quizPassed
                            ? `Quiz Final complété ✓ — Score : ${finalQuizScore?.pct}% — Niveau suivant débloqué !`
                            : quizFailed
                            ? `Quiz Final complété — Score : ${finalQuizScore?.pct}% — Score insuffisant (< 70%)`
                            : "Quiz Final de Niveau disponible !"}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text3)" }}>
                          {quizPassed
                            ? "Excellent ! Vous pouvez accéder au niveau Intermédiaire"
                            : quizFailed
                            ? "Un score ≥ 70% est requis pour débloquer le niveau Intermédiaire. Révisez le contenu et repassez le quiz."
                            : "Toutes les sessions sont complétées — Testez l'ensemble de vos connaissances"}
                        </div>
                      </div>
                    </div>
                    {!finalQuizDone
                      ? <button className="btn btn-lg" style={{ background: "#fbbf24", color: "#060810", fontWeight: 700 }} onClick={() => go("finalquiz")}>
                          {Ic.trophy("#060810")} Commencer le Quiz Final
                        </button>
                      : quizPassed
                      ? <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                          <button className="btn btn-primary btn-sm" onClick={() => { if (onNavigate) onNavigate("/DashboardProIntermediare"); else navigate("/DashboardProIntermediare"); }}>
                            Niveau Intermédiaire {Ic.arrow()}
                          </button>
                          <button className="btn btn-sm" style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.35)", color: "#a5b4fc" }} onClick={() => consultRecommendation()}>
                            📋 Consulter recommandation
                          </button>
                        </div>
                      : <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                          <button className="btn btn-sm" style={{ background: "rgba(248,113,113,.12)", border: "1px solid rgba(248,113,113,.3)", color: "#f87171", fontWeight: 700 }} onClick={() => go("finalquiz")}>
                            🔄 Repasser le Quiz Final
                          </button>
                          <button className="btn btn-sm" style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.35)", color: "#a5b4fc" }} onClick={() => consultRecommendation()}>
                            📋 Consulter recommandation
                          </button>
                        </div>
                    }
                  </div>
                  );
                })()}

                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text3)", marginBottom: 12 }}>Sessions de formation</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
                  {parcours.map((p, pIdx) =>
                    p.sessions.map((sess, sIdx) => {
                      const sUnlocked = isSessionUnlocked(pIdx, sIdx);
                      const sDone = completedSessions.has(sess.id);
                      const sQuizDone = sessionQuizDone.has(sess.id);
                      const coursRead = sess.cours.filter(c => completedCours.has(c.id)).length;
                      const quizzed = sess.cours.filter(c => coursQuizDone.has(c.id)).length;
                      const cpct = sess.cours.length > 0 ? Math.round(coursRead / sess.cours.length * 100) : 0;
                      const isCur = sUnlocked && !sDone;
                      return (
                        <div key={sess.id}
                          className={`module-card ${!sUnlocked ? "locked" : ""} au d${(sIdx % 4) + 1}`}
                          style={{ borderColor: sDone ? "rgba(52,211,153,.18)" : isCur ? p.accentBorder : "var(--border)" }}
                          onClick={() => sUnlocked && go("session", pIdx, sess.id)}>
                          <div className="card-glow" style={{ background: p.accent }} />
                          <div style={{ position: "relative" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ width: 40, height: 40, borderRadius: 10, background: p.accentDim, border: `1px solid ${p.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                                  {!sUnlocked ? "🔒" : sDone ? Ic.check("#34d399", 16) : p.emoji}
                                </div>
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                                    <span className="badge badge-outline" style={{ color: p.accent, borderColor: p.accentBorder, fontSize: 9 }}>{p.tag}</span>
                                    {isCur && <span className="badge" style={{ background: "rgba(34,211,238,.08)", color: "var(--accent)", fontSize: 9 }}>Actif</span>}
                                    {sQuizDone && !sDone && <span className="badge" style={{ background: "rgba(52,211,153,.08)", color: "#34d399", fontSize: 9 }}>Quiz ✓</span>}
                                    <span style={{ fontSize: 10.5, color: "var(--text3)" }}>{sess.cours.length} contenus</span>
                                  </div>
                                  <div className="level-bar" style={{ fontSize: 10 }}>Débutant 🌱</div>
                                </div>
                              </div>
                              {sDone && <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(52,211,153,.1)", border: "1px solid rgba(52,211,153,.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{Ic.check("#34d399", 10)}</div>}
                            </div>
                            <h3 style={{ fontSize: 13.5, fontWeight: 600, color: sUnlocked ? "var(--text)" : "var(--text3)", marginBottom: 4, lineHeight: 1.35 }}>{sess.title}</h3>
                            <p style={{ fontSize: 11.5, color: "var(--text3)", lineHeight: 1.55, marginBottom: 12 }}>{!sUnlocked ? "Complétez la session précédente pour débloquer." : sess.description}</p>
                            {sUnlocked && (
                              <>
                                <div style={{ display: "flex", gap: 5, marginBottom: 10, flexWrap: "wrap" }}>
                                  {sess.cours.filter(c => c.type === "video").length > 0 && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(248,113,113,.08)", color: "#f87171" }}>▶ {sess.cours.filter(c => c.type === "video").length} vidéo</span>}
                                  {sess.cours.filter(c => c.type === "text").length > 0 && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(167,139,250,.08)", color: "var(--accent2)" }}>▤ {sess.cours.filter(c => c.type === "text").length} lecture</span>}
                                  {quizzed > 0 && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(52,211,153,.08)", color: "#34d399" }}>✓ {quizzed}/{sess.cours.length} mini-quiz</span>}
                                  {sQuizDone && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(34,211,238,.08)", color: "var(--accent)" }}>📋 Quiz session ✓</span>}
                                </div>
                                <div className="prog prog-sm" style={{ marginBottom: 4 }}><div className="prog-fill" style={{ width: `${cpct}%`, background: `linear-gradient(90deg,${p.accent},${p.accent}88)` }} /></div>
                                <div style={{ fontSize: 10, color: "var(--text3)", marginBottom: 6 }}>{coursRead}/{sess.cours.length} contenus</div>
                              </>
                            )}
                            <div className="sep" style={{ marginBottom: 10 }} />
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                              <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>{Ic.book()} {sess.cours.length} contenus</div>
                              {sDone
                                ? <div style={{ fontSize: 11.5, color: "#34d399", fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}>{Ic.check("#34d399")} Complétée</div>
                                : sUnlocked
                                ? <button className="btn btn-xs" style={{ background: p.accentDim, color: p.accent, border: `1px solid ${p.accentBorder}` }} onClick={e => { e.stopPropagation(); go("session", pIdx, sess.id); }}>
                                    {coursRead === 0 ? "Démarrer" : "Continuer"} {Ic.arrow(p.accent)}
                                  </button>
                                : <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>{Ic.lock()} Verrouillée</div>
                              }
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {allSessionsDone && finalQuizDone && (() => {
                  const quizPassed = (finalQuizScore?.pct ?? 0) >= 70;
                  return (
                  <div className="card as" style={{ padding: "28px 32px", marginTop: 18, borderColor: quizPassed ? "rgba(52,211,153,.2)" : "rgba(248,113,113,.2)", background: quizPassed ? "rgba(52,211,153,.03)" : "rgba(248,113,113,.03)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                          <div style={{ fontSize: 28 }}>{quizPassed ? "✅" : "❌"}</div>
                          <div className="serif" style={{ fontSize: 24, color: "var(--text)", fontStyle: "italic" }}>
                            {quizPassed ? "Parcours Débutant accompli" : "Quiz Final — Score insuffisant"}
                          </div>
                        </div>
                        <p style={{ fontSize: 13, color: "var(--text3)" }}>
                          {quizPassed
                            ? `Toutes sessions + Quiz Final validés · ${xp} XP accumulés · Score final ${finalQuizScore?.pct}% ✓`
                            : `Score obtenu : ${finalQuizScore?.pct}% — Un score ≥ 70% est requis pour accéder au niveau Intermédiaire. Révisez le contenu pour progresser.`}
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        {quizPassed ? (
                          <>
                            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: 8, background: "rgba(52,211,153,.08)", border: "1px solid rgba(52,211,153,.2)", fontSize: 13, fontWeight: 600, color: "#34d399" }}>
                              {Ic.trophy("#34d399")} Niveau Intermédiaire débloqué
                            </div>
                            <button className="btn btn-primary btn-sm" onClick={() => { if (onNavigate) onNavigate("/DashboardProIntermediare"); else navigate("/DashboardProIntermediare"); }}>
                              Passer au niveau Intermédiaire {Ic.arrow()}
                            </button>
                          </>
                        ) : (
                          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                            <button className="btn btn-sm" style={{ background: "rgba(248,113,113,.12)", border: "1px solid rgba(248,113,113,.3)", color: "#f87171", fontWeight: 700 }} onClick={() => go("finalquiz")}>
                              🔄 Repasser le Quiz Final
                            </button>
                            <div style={{ padding: "8px 14px", borderRadius: 8, background: "rgba(248,113,113,.06)", border: "1px solid rgba(248,113,113,.15)", fontSize: 12, color: "#f87171" }}>
                              🔒 Score 70% requis — Intermédiaire verrouillé
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })()}
              </>
            )}

            {view.s === "session" && currentP && currentS && (
              <SessionView
                parcours={currentP} session={currentS}
                completedCours={completedCours} coursQuizDone={coursQuizDone}
                onMarkCours={markCours} onMarkCoursQuiz={markCoursQuiz}
                onSessionQuiz={() => go("sessquiz", view.pIdx, view.sessionId)}
                onBack={() => go("dash")}
                onCoursConsulted={onCoursConsulted}
                onMiniQuizPersist={(payload) => {
                  // Stocker le score du mini-quiz pour calcul XP proportionnel
                  if (payload?.courseTitle && payload?.total > 0) {
                    setMiniQuizScores(prev => ({
                      ...prev,
                      [payload.courseTitle]: { score: payload.score ?? 0, total: payload.total },
                    }));
                  }
                  onSessionComplete(payload);
                }}
                userId={userId}
              />
            )}

            {view.s === "sessquiz" && currentP && currentS && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                  <button className="btn btn-subtle btn-xs" onClick={() => go("session", view.pIdx, view.sessionId)}>{Ic.back()} Retour au cours</button>
                  <span style={{ fontSize: 12, color: "var(--text3)" }}>
                    📋 Quiz général · {currentS.sessionQuizQuestions?.length || 0} questions · Toutes les réponses sont acceptées
                  </span>
                </div>
                <SessionGeneralQuiz
                  session={currentS}
                  parcours={currentP}
                  userId={userId}
                  alreadyDone={sessionQuizDone.has(currentS.id)}
                  onComplete={handleSessionQuizComplete}
                  onBack={() => go("session", view.pIdx, view.sessionId)}
                />
              </div>
            )}

            {view.s === "finalquiz" && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                  <button className="btn btn-subtle btn-xs" onClick={() => go("dash")}>{Ic.back()} Retour au dashboard</button>
                  <span style={{ fontSize: 12, color: "#fbbf24", fontWeight: 600 }}>
                    🏆 Quiz Final · Débutant · <span style={{ color: "#f87171" }}>⏱ {TIMER_SECONDS}s/question</span> · Réponses enregistrées en BDD
                  </span>
                  {finalQuizDone && finalQuizScore && (
                    <span className="mono" style={{ fontSize: 12, color: "#34d399", marginLeft: "auto" }}>
                      Score : {finalQuizScore.score} ({finalQuizScore.pct}%)
                    </span>
                  )}
                </div>
                <FinalLevelQuizView
                  parcours={parcours}
                  userId={userId}
                  finalQuizDone={finalQuizDone}
                  finalQuizScore={finalQuizScore}
                  onBack={() => go("dash")}
                  onComplete={handleFinalQuizComplete}
                  userName={user.prenom ? `${user.prenom} ${user.nom || ""}`.trim() : null}
                />
              </>
            )}

          </main>
        </div>
      </div>
      {/* Achievement Toast */}
      {toastAch && <AchievementToast achievement={toastAch} onClose={() => setToastAch(null)} />}

      {/* CyberBot — Assistant Cybersécurité */}
      <ChatbotButton accentColor="#6366f1" position={{ bottom: 24, right: 24 }} />
    </>
  );
}

























































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































