// src/components/ProDashboard/DashboardSections.jsx
// ══════════════════════════════════════════════════════════════════════════════
// Sections dynamiques des dashboards Pro :
//   - SessionsView : sessions complétées / en cours
//   - ModulesView  : modules non complétés uniquement
//   - AnalyticsView: statistiques dynamiques temps réel
//   - AchievementsView : badges et milestones
// Utilisé par DashboardProDebutant, DashboardProIntermediare, DashboardProExpert
// ══════════════════════════════════════════════════════════════════════════════

import { useMemo } from 'react';
import { useAchievements } from '../../hooks/useAchievements';

// ── Icônes SVG inline ────────────────────────────────────────────────────────
const Ic = {
  check: (c = 'currentColor', s = 13) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  lock: (c = 'currentColor', s = 13) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  arrow: (c = 'currentColor', s = 14) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  bar: (c = 'currentColor', s = 15) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  trophy: (c = 'currentColor', s = 15) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="8 21 12 21 16 21" /><line x1="12" y1="17" x2="12" y2="21" />
      <path d="M7 4H17l-1 7a5 5 0 0 1-5 5 5 5 0 0 1-5-5L7 4z" />
      <path d="M5 9H3a2 2 0 0 1-2-2V5h4" /><path d="M19 9h2a2 2 0 0 0 2-2V5h-4" />
    </svg>
  ),
  book: (c = 'currentColor', s = 15) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  clock: (c = 'currentColor', s = 12) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  star: (c = 'currentColor', s = 12) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill={c} stroke={c} strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  layers: (c = 'currentColor', s = 15) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
    </svg>
  ),
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

function ProgressBar({ pct, color, height = 4, style = {} }) {
  return (
    <div style={{ height, background: 'rgba(255,255,255,.06)', borderRadius: 99, overflow: 'hidden', ...style }}>
      <div style={{ height: '100%', borderRadius: 99, width: `${Math.min(100, pct)}%`, background: color || 'linear-gradient(90deg,var(--accent),var(--accent2))', transition: 'width .9s cubic-bezier(.4,0,.2,1)' }} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// SESSIONS VIEW — Sessions complétées + en cours
// ════════════════════════════════════════════════════════════════════════════
export function SessionsView({ parcours, completedSessions, sessionQuizDone, isSessionUnlocked, onGoToSession }) {
  const sessions = useMemo(() =>
    parcours.flatMap((p, pIdx) =>
      p.sessions.map((sess, sIdx) => ({
        ...sess,
        parcours: p,
        pIdx,
        sIdx,
        done: completedSessions.has(sess.id),
        quizDone: sessionQuizDone.has(sess.id),
        unlocked: isSessionUnlocked(pIdx, sIdx),
        inProgress: isSessionUnlocked(pIdx, sIdx) && !completedSessions.has(sess.id),
      }))
    ),
    [parcours, completedSessions, sessionQuizDone, isSessionUnlocked]
  );

  const inProgress = sessions.filter(s => s.inProgress);
  const completed = sessions.filter(s => s.done);
  const locked = sessions.filter(s => !s.unlocked && !s.done);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* En cours */}
      {inProgress.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block', boxShadow: '0 0 6px var(--accent)' }} />
            En cours ({inProgress.length})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
            {inProgress.map(sess => (
              <SessionCard key={sess.id} sess={sess} onGo={() => onGoToSession(sess.pIdx, sess.id)} />
            ))}
          </div>
        </div>
      )}

      {/* Complétées */}
      {completed.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#34d399', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            {Ic.check('#34d399', 11)} Complétées ({completed.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {completed.map(sess => (
              <div key={sess.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, background: 'rgba(52,211,153,.04)', border: '1px solid rgba(52,211,153,.15)', cursor: 'pointer' }} onClick={() => onGoToSession(sess.pIdx, sess.id)}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(52,211,153,.1)', border: '1px solid rgba(52,211,153,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                  {Ic.check('#34d399', 14)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sess.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{sess.parcours.title} · {sess.cours?.length || 0} cours</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {sess.quizDone && <span style={{ fontSize: 9, fontWeight: 600, color: '#34d399', padding: '2px 7px', borderRadius: 99, background: 'rgba(52,211,153,.08)', border: '1px solid rgba(52,211,153,.2)' }}>Quiz ✓</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verrouillées */}
      {locked.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            {Ic.lock('var(--text3)', 11)} Verrouillées ({locked.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {locked.map(sess => (
              <div key={sess.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 8, background: 'rgba(255,255,255,.015)', border: '1px solid var(--border)', opacity: 0.45 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(255,255,255,.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>
                  {Ic.lock('var(--text3)', 11)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sess.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>📚</div>
          <div>Aucune session disponible pour l'instant</div>
        </div>
      )}
    </div>
  );
}

function SessionCard({ sess, onGo }) {
  return (
    <div onClick={onGo} style={{ padding: '16px', borderRadius: 12, background: sess.parcours.accentDim, border: `1px solid ${sess.parcours.accentBorder}`, cursor: 'pointer', transition: 'all .2s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,.3)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(255,255,255,.04)', border: `1px solid ${sess.parcours.accentBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
          {sess.parcours.emoji}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sess.title}</div>
          <div style={{ fontSize: 10.5, color: 'var(--text3)', marginTop: 1 }}>{sess.cours?.length || 0} cours</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: sess.parcours.accent, fontWeight: 600 }}>▶ En cours</span>
        <span style={{ fontSize: 11, color: 'var(--text3)' }}>{Ic.arrow(sess.parcours.accent, 11)}</span>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// MODULES VIEW — Modules non complétés uniquement
// ════════════════════════════════════════════════════════════════════════════
export function ModulesView({ parcours, completedSessions, completedCours, coursQuizDone, isSessionUnlocked, onGoToSession }) {
  const incompleteModules = useMemo(() =>
    parcours.map((p, pIdx) => {
      const incompleteSessions = p.sessions
        .map((sess, sIdx) => ({
          ...sess,
          pIdx,
          sIdx,
          done: completedSessions.has(sess.id),
          unlocked: isSessionUnlocked(pIdx, sIdx),
          coursRead: (sess.cours || []).filter(c => completedCours.has(c.id)).length,
          quizzed: (sess.cours || []).filter(c => coursQuizDone.has(c.id)).length,
        }))
        .filter(s => !s.done);
      return { ...p, pIdx, incompleteSessions };
    }).filter(p => p.incompleteSessions.length > 0),
    [parcours, completedSessions, completedCours, coursQuizDone, isSessionUnlocked]
  );

  if (incompleteModules.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>Tous les modules sont complétés !</div>
        <div style={{ fontSize: 13, color: 'var(--text3)' }}>Vous avez terminé l'ensemble du parcours. Bravo !</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ fontSize: 12, color: 'var(--text3)' }}>
        {incompleteModules.reduce((s, m) => s + m.incompleteSessions.length, 0)} session(s) restante(s) à compléter
      </div>
      {incompleteModules.map(mod => (
        <div key={mod.id}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: mod.accentDim, border: `1px solid ${mod.accentBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
              {mod.emoji}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: mod.accent }}>{mod.title}</div>
              <div style={{ fontSize: 10.5, color: 'var(--text3)' }}>{mod.incompleteSessions.length} session(s) à terminer</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 40 }}>
            {mod.incompleteSessions.map(sess => {
              const totalCours = sess.cours?.length || 0;
              const pct = totalCours > 0 ? Math.round((sess.coursRead / totalCours) * 100) : 0;
              return (
                <div key={sess.id}
                  onClick={() => sess.unlocked && onGoToSession(sess.pIdx, sess.id)}
                  style={{ padding: '14px 16px', borderRadius: 10, background: sess.unlocked ? mod.accentDim : 'rgba(255,255,255,.015)', border: `1px solid ${sess.unlocked ? mod.accentBorder : 'var(--border)'}`, cursor: sess.unlocked ? 'pointer' : 'not-allowed', opacity: sess.unlocked ? 1 : 0.45, transition: 'all .18s' }}
                  onMouseEnter={e => { if (sess.unlocked) e.currentTarget.style.borderColor = mod.accent; }}
                  onMouseLeave={e => { if (sess.unlocked) e.currentTarget.style.borderColor = mod.accentBorder; }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, color: sess.unlocked ? 'var(--text)' : 'var(--text3)', fontWeight: 600 }}>{sess.title}</span>
                      {!sess.unlocked && <span style={{ fontSize: 10, color: 'var(--text3)' }}>{Ic.lock('var(--text3)', 10)} Verrouillée</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {sess.quizzed > 0 && <span style={{ fontSize: 9, fontWeight: 600, color: '#34d399', padding: '1px 6px', borderRadius: 99, background: 'rgba(52,211,153,.08)', border: '1px solid rgba(52,211,153,.15)' }}>✓ {sess.quizzed} quiz</span>}
                      {sess.unlocked && <span style={{ fontSize: 9, fontWeight: 600, color: mod.accent }}>{Ic.arrow(mod.accent, 10)}</span>}
                    </div>
                  </div>
                  {sess.unlocked && (
                    <>
                      <ProgressBar pct={pct} color={`linear-gradient(90deg,${mod.accent},${mod.accent}88)`} />
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>{sess.coursRead}/{totalCours} cours consultés</div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ANALYTICS VIEW — Statistiques dynamiques temps réel
// ════════════════════════════════════════════════════════════════════════════
export function AnalyticsView({
  analytics,
  progressionPct,
  completedSessions,
  completedCours,
  sessionQuizDone,
  coursQuizDone,
  finalQuizDone,
  finalQuizScore,
  TOTAL_SESSIONS,
  TOTAL_COURS,
  xp,
  mastery,
  accent,
}) {
  const { quizScores, successRate, avgScore, studyTime, lastActivity } = analytics;

  const kpis = [
    { label: 'Taux de réussite', value: `${successRate}%`, color: successRate >= 70 ? '#34d399' : successRate >= 50 ? '#fbbf24' : '#f87171', icon: '🎯' },
    { label: 'Score moyen', value: `${avgScore}%`, color: avgScore >= 75 ? '#34d399' : avgScore >= 50 ? '#22d3ee' : '#fbbf24', icon: '📊' },
    { label: 'Sessions quiz', value: sessionQuizDone.size, color: 'var(--accent)', icon: '📋' },
    { label: 'Mini-quiz cours', value: coursQuizDone.size, color: '#a78bfa', icon: '✅' },
    { label: 'Cours consultés', value: `${completedCours.size}/${TOTAL_COURS}`, color: '#34d399', icon: '📚' },
    { label: 'Temps étude (est.)', value: `${studyTime || completedCours.size * 5} min`, color: '#fbbf24', icon: '⏱️' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Niveau de maîtrise */}
      <div style={{ padding: '18px 20px', borderRadius: 12, background: `rgba(${mastery.color === '#34d399' ? '52,211,153' : mastery.color === '#22d3ee' ? '34,211,238' : '167,139,250'},.05)`, border: `1px solid ${mastery.color}22`, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 36 }}>{mastery.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 4 }}>Niveau de maîtrise</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: mastery.color }}>{mastery.label}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Basé sur {progressionPct}% de progression · {xp} XP accumulés</div>
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 300, color: mastery.color }}>{progressionPct}%</div>
      </div>

      {/* KPIs grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
        {kpis.map(({ label, value, color, icon }) => (
          <div key={label} style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
            <div style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 500, color, marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Progression globale */}
      <div style={{ padding: '16px 20px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Progression du parcours</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Sessions complétées', value: completedSessions.size, total: TOTAL_SESSIONS, color: accent || 'var(--accent)' },
            { label: 'Cours consultés', value: completedCours.size, total: TOTAL_COURS, color: '#34d399' },
            { label: 'Quiz de session validés', value: sessionQuizDone.size, total: TOTAL_SESSIONS, color: '#a78bfa' },
          ].map(({ label, value, total, color }) => {
            const pct = total > 0 ? Math.round((value / total) * 100) : 0;
            return (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 12, color }}>{value}/{total}</span>
                </div>
                <ProgressBar pct={pct} color={color} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Historique quiz */}
      {quizScores.length > 0 && (
        <div style={{ padding: '16px 20px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>
            Historique des quiz ({quizScores.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
            {[...quizScores].reverse().map((q, i) => {
              const color = q.pct >= 80 ? '#34d399' : q.pct >= 60 ? '#22d3ee' : q.pct >= 40 ? '#fbbf24' : '#f87171';
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,.02)', border: '1px solid var(--border)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: `${color}14`, border: `1px solid ${color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'monospace', fontSize: 11, fontWeight: 700, color }}>{q.pct}%</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.sessionTitle}</div>
                    {q.date && <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 1 }}>{formatDate(q.date)}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quiz final */}
      {finalQuizDone && finalQuizScore && (
        <div style={{ padding: '16px 20px', borderRadius: 12, background: 'rgba(52,211,153,.04)', border: '1px solid rgba(52,211,153,.2)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ fontSize: 28 }}>🏆</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#34d399', marginBottom: 2 }}>Quiz Final de Niveau — Complété</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Score : {finalQuizScore.pct}% · {finalQuizScore.pct >= 70 ? '✅ Niveau validé' : '📘 Tentez de progresser'}</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ACHIEVEMENTS VIEW — Badges et milestones dynamiques
// ════════════════════════════════════════════════════════════════════════════
export function AchievementsView({ niveau, progressState }) {
  const { achievements, stats, RARITY_CONFIG } = useAchievements({ niveau, progressState });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
        {[
          { label: 'Débloqués', value: `${stats.unlocked}/${stats.total}`, color: 'var(--accent)' },
          { label: 'Complétion', value: `${stats.completionPct}%`, color: '#fbbf24' },
          { label: 'XP Achievements', value: stats.totalXP, color: '#a78bfa' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 500, color, marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Barre de progression achievements */}
      <div style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>Progression des achievements</span>
          <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--accent)' }}>{stats.unlocked}/{stats.total}</span>
        </div>
        <ProgressBar pct={stats.completionPct} />
      </div>

      {/* Grille achievements débloqués */}
      {achievements.filter(a => a.unlocked).length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#34d399', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>
            🏅 Débloqués ({achievements.filter(a => a.unlocked).length})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
            {achievements.filter(a => a.unlocked).map(ach => (
              <AchievementCard key={ach.id} ach={ach} unlocked />
            ))}
          </div>
        </div>
      )}

      {/* Achievements verrouillés */}
      {achievements.filter(a => !a.unlocked).length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>
            🔒 À débloquer ({achievements.filter(a => !a.unlocked).length})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8 }}>
            {achievements.filter(a => !a.unlocked).map(ach => (
              <AchievementCard key={ach.id} ach={ach} unlocked={false} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AchievementCard({ ach, unlocked }) {
  return (
    <div style={{
      padding: '14px 16px',
      borderRadius: 10,
      background: unlocked ? ach.rarity.bg : 'rgba(255,255,255,.02)',
      border: `1px solid ${unlocked ? ach.rarity.border : 'var(--border)'}`,
      opacity: unlocked ? 1 : 0.5,
      display: 'flex',
      gap: 10,
      alignItems: 'flex-start',
      transition: 'all .18s',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10, flexShrink: 0,
        background: unlocked ? ach.rarity.bg : 'rgba(255,255,255,.03)',
        border: `1px solid ${unlocked ? ach.rarity.border : 'var(--border)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20,
        filter: unlocked ? 'none' : 'grayscale(1)',
      }}>
        {ach.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: unlocked ? 'var(--text)' : 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ach.title}</span>
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--text3)', lineHeight: 1.4, marginBottom: 5 }}>{ach.description}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 9, fontWeight: 600, color: ach.rarity.color, padding: '1px 6px', borderRadius: 99, background: ach.rarity.bg, border: `1px solid ${ach.rarity.border}` }}>{ach.rarity.label}</span>
          {unlocked && <span style={{ fontSize: 9, color: '#fbbf24', fontWeight: 600 }}>+{ach.xp} XP</span>}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ACHIEVEMENT TOAST — Notification déblocage
// ════════════════════════════════════════════════════════════════════════════
export function AchievementToast({ achievement, onClose }) {
  if (!achievement) return null;
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 99999, animation: 'slideDown .3s ease', maxWidth: 320 }}>
      <div style={{ padding: '16px 20px', borderRadius: 14, background: 'rgba(12,15,26,0.97)', backdropFilter: 'blur(20px)', border: `1px solid ${achievement.rarity?.border || 'rgba(255,255,255,.1)'}`, boxShadow: '0 16px 48px rgba(0,0,0,.5)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ width: 44, height: 44, borderRadius: 11, background: achievement.rarity?.bg, border: `1px solid ${achievement.rarity?.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
          {achievement.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: achievement.rarity?.color, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 3 }}>
            🎉 Achievement débloqué !
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>{achievement.title}</div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>{achievement.description}</div>
          <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 600 }}>+{achievement.xp} XP</div>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 16, padding: '2px 4px', flexShrink: 0 }}>×</button>
      </div>
    </div>
  );
}
