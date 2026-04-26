// src/components/ProDashboard/shared.jsx
// Composants et styles partagés entre les 3 dashboards professionnels

/* ══════════════════════════════════════════════════════════════════
   CSS COMMUN — injecté via <style> dans chaque dashboard
══════════════════════════════════════════════════════════════════ */
export function buildDashboardStyles(accent, accent2) {
  return `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');
:root {
  --bg: #060810; --surface: #0c0f1a; --surface2: #111520; --surface3: #161b28;
  --border: rgba(255,255,255,0.055); --border2: rgba(255,255,255,0.10); --border3: rgba(255,255,255,0.16);
  --text: #e8edf5; --text2: #9ba3b4; --text3: #5a6377;
  --accent: ${accent}; --accent2: ${accent2};
  --green: #34d399; --amber: #fbbf24; --red: #f87171;
  --r: 12px; --r-sm: 8px; --r-lg: 18px;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{font-size:16px;-webkit-font-smoothing:antialiased}
body{font-family:'Plus Jakarta Sans',sans-serif;background:var(--bg);color:var(--text);line-height:1.5}
button{cursor:pointer;border:none;outline:none;font-family:inherit}
input,select,textarea{font-family:inherit}
::-webkit-scrollbar{width:3px}
::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:2px}
.serif{font-family:'Instrument Serif',serif}
.mono{font-family:'JetBrains Mono',monospace}

.app{display:flex;height:100vh;overflow:hidden}
.sidebar{width:248px;min-width:248px;background:var(--surface);border-right:1px solid var(--border);display:flex;flex-direction:column;overflow:hidden}
.content-area{flex:1;display:flex;flex-direction:column;overflow:hidden}
.topbar{height:56px;min-height:56px;padding:0 28px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border);background:var(--bg)}
.page{flex:1;overflow-y:auto;padding:28px 32px}

.logo-mark{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,${accent},${accent2});display:flex;align-items:center;justify-content:center;flex-shrink:0}
.nav-section-label{font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--text3);padding:0 14px;margin:18px 0 5px}
.nav-link{display:flex;align-items:center;gap:9px;padding:8px 14px;border-radius:var(--r-sm);font-size:13px;font-weight:500;color:var(--text2);cursor:pointer;transition:all .14s;margin:1px 8px;white-space:nowrap;overflow:hidden}
.nav-link:hover{background:var(--surface3);color:var(--text)}
.nav-link.active{background:color-mix(in srgb, ${accent} 9%, transparent);color:var(--accent);font-weight:600}
.nav-sub{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 28px;border-radius:var(--r-sm);font-size:12px;font-weight:400;color:var(--text3);cursor:pointer;transition:all .13s;margin:1px 8px}
.nav-sub:hover{color:var(--text2);background:var(--surface2)}
.nav-sub.active{color:var(--text);font-weight:600}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 18px;border-radius:var(--r-sm);font-size:13px;font-weight:600;transition:all .15s;white-space:nowrap}
.btn-xs{padding:5px 12px;font-size:12px;border-radius:6px;gap:5px}
.btn-sm{padding:7px 14px;font-size:12px;gap:6px}
.btn-lg{padding:12px 24px;font-size:14px;gap:8px}
.btn-primary{background:var(--accent);color:#060810;font-weight:700}
.btn-primary:hover{filter:brightness(1.1);box-shadow:0 4px 16px color-mix(in srgb,${accent} 35%,transparent)}
.btn-primary:disabled{opacity:.3;cursor:not-allowed}
.btn-ghost{background:transparent;color:var(--text2);border:1px solid var(--border2)}
.btn-ghost:hover{background:var(--surface3);color:var(--text);border-color:var(--border3)}
.btn-subtle{background:rgba(255,255,255,.05);color:var(--text2)}
.btn-subtle:hover{background:rgba(255,255,255,.09);color:var(--text)}
.btn-danger{background:rgba(248,113,113,.1);color:#f87171;border:1px solid rgba(248,113,113,.2)}
.btn-danger:hover{background:rgba(248,113,113,.18)}

.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r)}
.card-inset{background:rgba(255,255,255,0.018);border:1px solid var(--border);border-radius:var(--r-sm)}
.hoverable{transition:border-color .18s,box-shadow .18s,transform .18s}
.hoverable:hover{border-color:var(--border2);box-shadow:0 8px 32px rgba(0,0,0,.4);transform:translateY(-1px)}

.badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:99px;font-size:10px;font-weight:600;letter-spacing:.03em}
.badge-outline{border:1px solid;background:transparent}

.prog{height:3px;background:rgba(255,255,255,.06);border-radius:99px;overflow:hidden}
.prog-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--accent),var(--accent2));transition:width .9s cubic-bezier(.4,0,.2,1)}
.prog-sm{height:2px}

.kpi-label{font-size:11px;font-weight:500;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:10px}
.kpi-value{font-size:28px;font-weight:300;color:var(--text);line-height:1;margin-bottom:4px}
.kpi-sub{font-size:12px;color:var(--text3)}

.ctab{display:flex;align-items:center;gap:9px;padding:9px 12px;border-radius:var(--r-sm);font-size:12.5px;font-weight:500;cursor:pointer;transition:all .15s;border:1px solid transparent;text-align:left;width:100%;background:transparent;color:var(--text2)}
.ctab:hover{background:var(--surface3);color:var(--text)}
.ctab.ct-on{background:color-mix(in srgb,${accent} 7%,transparent);border-color:color-mix(in srgb,${accent} 18%,transparent);color:var(--accent)}
.ctab.ct-done{color:var(--green)}

.qopt{width:100%;padding:13px 16px;background:rgba(255,255,255,.025);border:1px solid var(--border);border-radius:var(--r-sm);color:var(--text2);font-family:inherit;font-size:14px;font-weight:400;text-align:left;display:flex;align-items:center;gap:12px;transition:all .16s;line-height:1.45}
.qopt:hover:not(:disabled){background:color-mix(in srgb,${accent} 6%,transparent);border-color:color-mix(in srgb,${accent} 20%,transparent);color:var(--text);transform:translateX(2px)}
.qopt:disabled{cursor:not-allowed}
.qopt.q-correct{background:rgba(52,211,153,.08)!important;border-color:rgba(52,211,153,.35)!important;color:#34d399!important}
.qopt.q-wrong{background:rgba(248,113,113,.07)!important;border-color:rgba(248,113,113,.3)!important;color:#f87171!important}
.qopt.q-selected-final{background:color-mix(in srgb,${accent} 8%,transparent)!important;border-color:color-mix(in srgb,${accent} 30%,transparent)!important;color:var(--accent)!important}
.qopt.q-timeout{background:rgba(255,255,255,.03)!important;border-color:rgba(255,255,255,.08)!important;color:var(--text3)!important}

.vid-wrap{position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:var(--r);background:#0a0d17}
.vid-wrap iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}

.inp{width:100%;padding:10px 14px;background:var(--surface2);border:1px solid var(--border2);border-radius:var(--r-sm);color:var(--text);font-size:13.5px;font-family:inherit;font-weight:400;transition:border-color .15s;outline:none}
.inp:focus{border-color:var(--accent);background:var(--surface3);box-shadow:0 0 0 3px color-mix(in srgb,${accent} 8%,transparent)}
.inp::placeholder{color:var(--text3)}
.inp-label{font-size:10.5px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px;display:block}
textarea.inp{resize:vertical;min-height:80px}

.modal-bg{position:fixed;inset:0;background:rgba(6,8,16,0.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:9999}
.drop-panel{position:absolute;top:calc(100% + 8px);background:var(--surface);border:1px solid var(--border2);border-radius:var(--r);box-shadow:0 16px 48px rgba(0,0,0,.5);z-index:9999;overflow:hidden;animation:slideDown .18s ease}
.sep{height:1px;background:var(--border)}
.cp{display:flex;flex-direction:column;gap:6px;padding:14px 16px;background:rgba(255,255,255,.018);border:1px solid var(--border);border-radius:var(--r-sm);transition:border-color .2s}
.cp:hover{border-color:var(--border2)}
.cp-num{width:22px;height:22px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:500}

.sess-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);overflow:hidden;transition:all .2s;cursor:pointer}
.sess-card:hover:not(.locked){border-color:var(--border2);transform:translateY(-2px);box-shadow:0 12px 40px rgba(0,0,0,.4)}
.sess-card.locked{opacity:.35;cursor:not-allowed;pointer-events:none}

.module-card{padding:20px;border-radius:var(--r);background:var(--surface);border:1px solid var(--border);cursor:pointer;transition:all .2s;position:relative;overflow:hidden}
.module-card:hover:not(.locked){border-color:var(--border2);transform:translateY(-2px);box-shadow:0 12px 40px rgba(0,0,0,.4)}
.module-card.locked{opacity:.35;cursor:not-allowed;pointer-events:none}
.module-card .card-glow{position:absolute;top:-60px;right:-60px;width:180px;height:180px;border-radius:50%;pointer-events:none;opacity:.35;filter:blur(50px)}

@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
@keyframes slideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
@keyframes timerW{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
@keyframes pop{0%{transform:scale(0);opacity:0}60%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes levelUp{0%{transform:scale(.8) translateY(20px);opacity:0}60%{transform:scale(1.05)}100%{transform:scale(1) translateY(0);opacity:1}}

.au{animation:fadeUp .35s cubic-bezier(.4,0,.2,1) both}
.as{animation:scaleIn .3s cubic-bezier(.4,0,.2,1) both}
.d1{animation-delay:.04s}.d2{animation-delay:.08s}.d3{animation-delay:.12s}.d4{animation-delay:.16s}.d5{animation-delay:.2s}
.timer-w{animation:timerW .7s ease-in-out infinite}
.do-shake{animation:shake .4s ease}
.level-up-anim{animation:levelUp .5s cubic-bezier(.4,0,.2,1) both}

.level-bar{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.2);font-size:11px;font-weight:600;color:#fbbf24}
.loading-spin{width:28px;height:28px;border:2px solid rgba(34,211,238,0.15);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite}

/* Profile modal */
.profile-field-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:500px){.profile-field-row{grid-template-columns:1fr}}

@media(max-width:900px){.sidebar{display:none}.page{padding:18px}}
`;
}

/* ══════════════════════════════════════════════════════════════════
   ICÔNES SVG partagées
══════════════════════════════════════════════════════════════════ */
export const Ic = {
  shield:  (c='currentColor',s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  home:    (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  book:    (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  bar:     (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  layers:  (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  trophy:  (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 21 16 21"/><line x1="12" y1="17" x2="12" y2="21"/><path d="M7 4H17l-1 7a5 5 0 0 1-5 5 5 5 0 0 1-5-5L7 4z"/><path d="M5 9H3a2 2 0 0 1-2-2V5h4"/><path d="M19 9h2a2 2 0 0 0 2-2V5h-4"/></svg>,
  lock:    (c='currentColor',s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  check:   (c='currentColor',s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  arrow:   (c='currentColor',s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  back:    (c='currentColor',s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  clock:   (c='currentColor',s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  star:    (c='currentColor',s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill={c} stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  user:    (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  bell:    (c='currentColor',s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  edit:    (c='currentColor',s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  zap:     (c='currentColor',s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  logout:  (c='currentColor',s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  xmark:   (c='currentColor',s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  chevron: (d='down',c='currentColor',s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points={d==='down'?'6 9 12 15 18 9':'6 15 12 9 18 15'}/></svg>,
  save:    (c='currentColor',s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  map:     (c='currentColor',s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
};

/* ══════════════════════════════════════════════════════════════════
   MODULE STYLES (couleurs par module)
══════════════════════════════════════════════════════════════════ */
export const MODULE_STYLES = [
  { emoji:'🛡️', accent:'#22d3ee', accentDim:'rgba(34,211,238,0.08)', accentBorder:'rgba(34,211,238,0.20)', tag:'Fondamentaux', color:'#22d3ee' },
  { emoji:'🔐', accent:'#f97316', accentDim:'rgba(249,115,22,0.08)', accentBorder:'rgba(249,115,22,0.20)', tag:'Auth', color:'#f97316' },
  { emoji:'🎣', accent:'#f87171', accentDim:'rgba(248,113,113,0.08)', accentBorder:'rgba(248,113,113,0.20)', tag:'Social Eng.', color:'#f87171' },
  { emoji:'💻', accent:'#a78bfa', accentDim:'rgba(167,139,250,0.08)', accentBorder:'rgba(167,139,250,0.20)', tag:'Endpoint', color:'#a78bfa' },
  { emoji:'🌐', accent:'#34d399', accentDim:'rgba(52,211,153,0.08)', accentBorder:'rgba(52,211,153,0.20)', tag:'Web', color:'#34d399' },
  { emoji:'🗄️', accent:'#fbbf24', accentDim:'rgba(251,191,36,0.08)', accentBorder:'rgba(251,191,36,0.20)', tag:'Data', color:'#fbbf24' },
];

/* ══════════════════════════════════════════════════════════════════
   TRANSFORMEURS DE DONNÉES (partagés)
══════════════════════════════════════════════════════════════════ */
export function buildParcours(backendSessions) {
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
      groups.push({ title: chunk[0]?.title?.split(' — ')[0] || `Module ${Math.floor(i / 4) + 1}`, sessions: chunk });
    }
  }
  return groups.map((group, gIdx) => {
    const style = MODULE_STYLES[gIdx % MODULE_STYLES.length];
    return {
      id: gIdx, emoji: style.emoji, title: group.title,
      sub: group.sessions[0]?.description || '',
      accent: style.accent, accentDim: style.accentDim, accentBorder: style.accentBorder,
      tag: style.tag, color: style.color,
      xp: group.sessions.reduce((s, sess) => s + (sess.coursList || []).reduce((cs, c) => cs + (c.xp || 10), 0), 0),
      sessions: group.sessions.map(sess => buildSession(sess, style)),
    };
  });
}

function buildSession(sess, style) {
  const rawCours = sess.coursList || sess.cours || [];
  const coursList = [...rawCours].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
  const sessionQuizRaw = sess.quizs || sess.quizzes || sess.quiz || null;
  return {
    id: `s-${sess.id}`, backendId: sess.id, title: sess.title, badge: '🥉',
    description: sess.description || '',
    cours: coursList.map(c => buildCours(c, style)),
    sessionQuizQuestions: buildSessionQuizQuestions(sessionQuizRaw, coursList),
  };
}

function buildSessionQuizQuestions(sessionQuizRaw, coursList) {
  if (sessionQuizRaw) {
    const arr = Array.isArray(sessionQuizRaw) ? sessionQuizRaw : [sessionQuizRaw];
    const finalQuiz = arr.find(q => q.type === 'FINAL' || q.type === 'SESSION') || arr[0];
    if (finalQuiz?.questions?.length > 0) {
      return finalQuiz.questions.map(q => ({
        id: q.id, q: q.questionText,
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
      all.push({ id: q.id, q: q.questionText, opts: (q.options||[]).map(o=>o.optionText), a: (q.options||[]).findIndex(o=>o.isCorrect===true||o.isCorrect===1), optionIds: (q.options||[]).map(o=>o.id) });
    }
  }
  return all.filter(q => q.opts.length > 0);
}

export function buildCours(c, style) {
  const type = c.type || 'text';
  const quiz = buildQuiz(c.quiz);
  const base = { id: `c-${c.id}`, backendId: c.id, type, title: c.title, duration: `${Math.max(3, Math.round((c.xp || 10) / 2))} min`, quiz };
  if (type === 'video') return { ...base, videoUrl: c.videoUrl || '', description: c.videoDesc || c.videoTitre || c.title || '' };
  if (type === 'game') return { ...base, gameUrl: c.gameUrl || '' };
  return { ...base, content: buildTextContent(c.content || '') };
}

function buildTextContent(rawContent) {
  if (Array.isArray(rawContent)) return rawContent;
  if (typeof rawContent !== 'string' || rawContent.trim() === '') return [];
  if (rawContent.trim().startsWith('[')) { try { return JSON.parse(rawContent); } catch {} }
  if (rawContent.includes('<h2>') || rawContent.includes('<h3>') || rawContent.includes('<p>')) {
    const blocks = [];
    try {
      const parser = new DOMParser(); const doc = parser.parseFromString(rawContent, 'text/html'); const body = doc.body;
      let currentHeading = null; let currentParts = [];
      const flush = () => { if (currentHeading !== null) { blocks.push({ heading: currentHeading, detail: currentParts.join(' ').replace(/\s+/g,' ').trim(), html: true }); currentParts = []; } };
      for (const node of body.childNodes) {
        const tag = node.nodeName?.toLowerCase();
        if (tag === 'h2' || tag === 'h3') { flush(); currentHeading = node.textContent?.trim() || ''; }
        else if (tag === 'p' || tag === 'ul' || tag === 'ol') { if (currentHeading === null) currentHeading = ''; currentParts.push(node.textContent?.trim() || ''); }
      }
      flush();
      if (blocks.length > 0) return blocks;
    } catch {}
  }
  const sections = rawContent.split(/\n##\s+/).filter(Boolean);
  if (sections.length > 1) return sections.map(s => { const [heading, ...rest] = s.split('\n'); return { heading: heading.trim(), detail: rest.join(' ').trim() }; });
  return [{ heading: 'Contenu', detail: rawContent.trim() }];
}

function buildQuiz(quizObj) {
  if (!quizObj) return [];
  const quiz = Array.isArray(quizObj) ? quizObj[0] : quizObj;
  if (!quiz || !quiz.questions) return [];
  return (quiz.questions || []).map(q => ({
    id: q.id, q: q.questionText,
    opts: (q.options || []).map(o => o.optionText),
    a: (q.options || []).findIndex(o => o.isCorrect === true || o.isCorrect === 1),
    optionIds: (q.options || []).map(o => o.id),
  })).filter(q => q.opts.length > 0 && q.a >= 0);
}

export function buildLevelQuizQuestions(parcours) {
  const all = [];
  for (const p of parcours) {
    for (const sess of p.sessions) {
      for (const q of (sess.sessionQuizQuestions || [])) if (q.opts.length > 0) all.push({ ...q, module: p.title, sessionTitle: sess.title });
      for (const c of sess.cours) for (const q of c.quiz) if (q.opts.length > 0 && q.a >= 0) all.push({ ...q, module: p.title, sessionTitle: sess.title });
    }
  }
  return all.sort(() => Math.random() - 0.5).slice(0, 20);
}
