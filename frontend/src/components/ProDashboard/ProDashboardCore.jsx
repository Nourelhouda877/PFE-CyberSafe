// src/components/ProDashboard/ProDashboardCore.jsx
// Composant dashboard professionnel générique — utilisé par les 3 niveaux

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { toEmbedUrl } from '../../utils/toEmbedUrl';
import { buildDashboardStyles, Ic, buildParcours, buildLevelQuizQuestions } from './shared';
import ProfileModal from './ProfileModal';
import LevelUpModal from './LevelUpModal';
import ProProgressionService from '../../services/ProProgressionService';
import ProgressionEventService from '../../services/ProgressionEventService';
import {
  saveNiveauQuizScore, saveQuizAnswers, saveSessionScore,
  saveSessionQuizAnswers, enrollUserInSession, fetchUserProfile,
  progressToNextLevel, LEVELS, LEVEL_ROUTES,
} from '../../services/LevelService';

/* ══════════════════════════════════════════════════════════════════
   QUIZ DE SESSION
══════════════════════════════════════════════════════════════════ */
function SessionGeneralQuiz({ session, parcours, userId, onComplete, onBack, alreadyDone }) {
  const questions = session.sessionQuizQuestions || [];
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState(questions.length === 0 ? 'empty' : 'quiz');
  const [saving, setSaving] = useState(false);
  const total = questions.length;
  const score = useMemo(() => questions.reduce((acc, q, i) => acc + (answers[i] === q.a ? 1 : 0), 0), [answers, questions]);
  const pct = total > 0 ? Math.round(score / total * 100) : 0;

  if (alreadyDone) return (
    <div className="as" style={{ maxWidth: 540, margin: '0 auto' }}>
      <div className="card" style={{ padding: '36px 32px', textAlign: 'center', borderColor: 'rgba(52,211,153,0.22)', background: 'rgba(52,211,153,0.03)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28 }}>✅</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>Quiz de session déjà complété</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.7, marginBottom: 20 }}>Vos réponses ont été enregistrées et sont utilisées pour personnaliser vos recommandations.</div>
        <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour à la session</button>
      </div>
    </div>
  );

  const saveAll = useCallback(async (answersObj) => {
    if (!userId) return;
    await saveSessionQuizAnswers({ userId, questions, answers: answersObj });
    await saveSessionScore({ userId, sessionId: session.backendId, sessionTitle: session.title, pct: total > 0 ? Math.round(score / total * 100) : 0 });
  }, [userId, questions, score, total, session]);

  const handlePick = (optIdx) => {
    if (answers[qi] !== undefined) return;
    const newAnswers = { ...answers, [qi]: optIdx };
    setAnswers(newAnswers);
    setTimeout(() => {
      if (qi < total - 1) setQi(q => q + 1);
      else { setSaving(true); saveAll(newAnswers).finally(() => { setSaving(false); setPhase('result'); }); }
    }, 700);
  };

  if (saving) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 14 }}>
      <div className="loading-spin" /><div style={{ fontSize: 13, color: 'var(--text3)' }}>Enregistrement des résultats…</div>
    </div>
  );

  if (phase === 'empty') return (
    <div className="as" style={{ maxWidth: 540, margin: '0 auto' }}>
      <div className="card" style={{ padding: '32px 28px', textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>Aucun quiz disponible</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 20 }}>Cette session n'a pas encore de quiz configuré.</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={() => onComplete({ score: 0, total: 0, answers: {}, session })}>{Ic.arrow()} Valider la session</button>
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
        </div>
      </div>
    </div>
  );

  if (phase === 'result') {
    const grade = pct >= 80 ? { l: 'Excellent', c: '#34d399', e: '🌟' } : pct >= 60 ? { l: 'Bien', c: '#22d3ee', e: '✅' } : pct >= 40 ? { l: 'Passable', c: '#fbbf24', e: '📘' } : { l: 'À retravailler', c: '#f87171', e: '💪' };
    return (
      <div className="as" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div className="card" style={{ padding: '32px 28px' }}>
          <div style={{ textAlign: 'center', paddingBottom: 22, borderBottom: '1px solid var(--border)', marginBottom: 22 }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>{grade.e}</div>
            <div className="serif" style={{ fontSize: 24, color: grade.c, marginBottom: 5, fontStyle: 'italic' }}>{grade.l}</div>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 6 }}>Quiz de session — {session.title}</div>
            <div style={{ fontSize: 11, color: '#34d399' }}>✓ Résultats enregistrés en base de données</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
            {[{ l: 'Score', v: `${score}/${total}`, c: grade.c }, { l: 'Réussite', v: `${pct}%`, c: grade.c }, { l: 'Questions', v: total, c: 'var(--text3)' }].map(({ l, v, c }) => (
              <div key={l} style={{ padding: '14px 10px', borderRadius: 8, background: 'rgba(255,255,255,.025)', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div className="mono" style={{ fontSize: 20, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 10 }}>Détail des réponses</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
              {questions.map((q, i) => {
                const userIdx = answers[i] ?? 0; const ok = userIdx === q.a;
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '9px 12px', borderRadius: 8, background: 'rgba(255,255,255,.02)', border: `1px solid ${ok ? 'rgba(52,211,153,.15)' : 'rgba(248,113,113,.12)'}` }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: ok ? 'rgba(52,211,153,.12)' : 'rgba(248,113,113,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                      {ok ? Ic.check('#34d399', 9) : <span style={{ color: '#f87171', fontSize: 9, fontWeight: 700 }}>✕</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11.5, color: 'var(--text2)', lineHeight: 1.4, marginBottom: 2 }}>{i + 1}. {q.q}</div>
                      <div style={{ fontSize: 11, color: ok ? '#34d399' : '#f87171' }}>{ok ? '✓ ' : '✗ Votre réponse : '}{q.opts[userIdx]}</div>
                      {!ok && <div style={{ fontSize: 11, color: '#34d399' }}>✓ Bonne réponse : {q.opts[q.a]}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => onComplete({ score, total, pct, answers, session })}>{Ic.arrow()} Continuer</button>
            <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[qi]; const answered = answers[qi] !== undefined;
  return (
    <div className="au" style={{ maxWidth: 580, margin: '0 auto' }}>
      <div className="card" style={{ padding: '24px', borderColor: parcours?.accentBorder }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="badge badge-outline" style={{ color: parcours?.accent, borderColor: parcours?.accentBorder, fontSize: 9 }}>Quiz de session</span>
              <span style={{ fontSize: 10, color: 'var(--text3)' }}>{session.title}</span>
            </div>
            <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              {questions.map((_, i) => (
                <div key={i} style={{ height: 3, width: 20, borderRadius: 99, background: answers[i] !== undefined ? (answers[i] === questions[i].a ? '#34d399' : '#f87171') : i === qi ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.07)', transition: 'all .3s' }} />
              ))}
            </div>
          </div>
          <div className="mono" style={{ fontSize: 20, fontWeight: 300, color: parcours?.accent, marginLeft: 16, flexShrink: 0 }}>{qi + 1}<span style={{ fontSize: 13, color: 'var(--text3)' }}>/{total}</span></div>
        </div>
        <div className="sep" style={{ marginBottom: 18 }} />
        <h3 style={{ fontSize: 15, fontWeight: 500, color: 'var(--text)', lineHeight: 1.6, marginBottom: 18 }}>{q.q}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = 'qopt';
            if (answered) { if (i === q.a) cls += ' q-correct'; else if (i === answers[qi] && i !== q.a) cls += ' q-wrong'; }
            return (
              <button key={i} className={cls} onClick={() => !answered && handlePick(i)} disabled={answered} style={{ borderRadius: 8, fontSize: 13 }}>
                <span className="mono" style={{ width: 24, height: 24, borderRadius: 5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 500, background: 'rgba(255,255,255,.06)', border: '1px solid var(--border2)', color: 'var(--text3)' }}>{['A','B','C','D'][i]}</span>
                {opt}
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)' }}>Réponses enregistrées en BDD</div>
          {answered && qi < total - 1 && <button className="btn btn-subtle btn-xs" onClick={() => setQi(q => q + 1)}>Question suivante {Ic.arrow()}</button>}
        </div>
      </div>
      <div style={{ marginTop: 10, textAlign: 'center' }}><button className="btn btn-subtle btn-xs" onClick={onBack}>Abandonner</button></div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   QUIZ FINAL DE NIVEAU
══════════════════════════════════════════════════════════════════ */
const TIMER_SECONDS = 30;

function FinalLevelQuizView({ parcours: allParcours, userId, niveau, levelLabel, finalQuizDone, finalQuizScore: initialScore, onBack, onComplete }) {
  const QUESTIONS = useMemo(() => buildLevelQuizQuestions(allParcours), [allParcours]);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState('intro');
  const [saving, setSaving] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const timerRef = useRef(null);
  const savingRef = useRef(false);
  const total = QUESTIONS.length;

  const score = useMemo(() => QUESTIONS.reduce((acc, q, i) => { const ans = answers[i]; return acc + (ans !== undefined && ans !== -1 && ans === q.a ? 1 : 0); }, 0), [answers, QUESTIONS]);

  const saveAll = useCallback(async (answersObj) => {
    if (!userId) return;
    const finalScore = QUESTIONS.reduce((acc, q, i) => { const ans = answersObj[i]; return acc + (ans !== undefined && ans !== -1 && ans === q.a ? 1 : 0); }, 0);
    const finalPct = total > 0 ? Math.round(finalScore / total * 100) : 0;
    await saveQuizAnswers({ userId, questions: QUESTIONS, answers: answersObj, competenceType: 'NIVEAU_FINAL' });
    // Map niveau enum to French label matching backend's search keyword
    const niveauLabel = niveau === 'DEBUTANT' ? 'Débutant' : niveau === 'INTERMEDIAIRE' ? 'Intermédiaire' : 'Expert';
    await saveNiveauQuizScore({ userId, niveau, pct: finalPct, label: `Quiz Final Niveau ${niveauLabel}` });
  }, [userId, QUESTIONS, total, niveau]);

  const advance = useCallback((newAnswers, currentQi) => {
    if (currentQi < total - 1) { setQi(currentQi + 1); }
    else {
      if (savingRef.current) return;
      savingRef.current = true; setSaving(true);
      const clean = Object.fromEntries(Object.entries(newAnswers).filter(([k]) => k !== '_save'));
      saveAll(clean).finally(() => {
        savingRef.current = false; setSaving(false); setPhase('result'); setAnswers(clean);
      });
    }
  }, [total, saveAll]);

  useEffect(() => {
    if (phase !== 'quiz') return;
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

  if (phase === 'intro') {
    // N'afficher "déjà complété" que si le quiz a été réussi (≥70%)
    const alreadyPassed = finalQuizDone && initialScore && (initialScore.pct ?? 0) >= 70;
    if (alreadyPassed) return (
      <div className="as" style={{ maxWidth: 580, margin: '0 auto' }}>
        <div className="card" style={{ padding: '40px 36px', borderColor: 'rgba(52,211,153,0.25)', background: 'rgba(52,211,153,0.02)', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 14 }}>🏆</div>
          <div className="serif" style={{ fontSize: 22, color: '#34d399', marginBottom: 8, fontStyle: 'italic' }}>Quiz Final déjà complété</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.75, marginBottom: 22 }}>Vous avez déjà passé ce quiz final. Vos résultats alimentent votre profil de compétences.</div>
          {initialScore && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, maxWidth: 260, margin: '0 auto 24px' }}>
              <div style={{ padding: '16px 10px', borderRadius: 10, background: 'rgba(52,211,153,.06)', border: '1px solid rgba(52,211,153,.18)', textAlign: 'center' }}>
                <div className="mono" style={{ fontSize: 24, color: '#34d399', marginBottom: 5, fontWeight: 500 }}>{initialScore.pct ?? 0}%</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>Score obtenu</div>
              </div>
              <div style={{ padding: '16px 10px', borderRadius: 10, background: 'rgba(34,211,238,.06)', border: '1px solid rgba(34,211,238,.15)', textAlign: 'center' }}>
                <div className="mono" style={{ fontSize: 24, color: 'var(--accent)', marginBottom: 5, fontWeight: 500 }}>{initialScore.score ?? 0}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>Bonnes rép.</div>
              </div>
            </div>
          )}
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour au dashboard</button>
        </div>
      </div>
    );
    return (
      <div className="as" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div className="card" style={{ padding: '36px 32px', borderColor: 'rgba(251,191,36,0.25)', background: 'linear-gradient(135deg,rgba(251,191,36,0.04),transparent)', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🏆</div>
          <div className="serif" style={{ fontSize: 28, color: 'var(--text)', marginBottom: 8, fontStyle: 'italic' }}>Quiz Final — Niveau {levelLabel}</div>
          <p style={{ fontSize: 14, color: 'var(--text3)', marginBottom: 10, lineHeight: 1.65 }}>
            Ce quiz couvre l'ensemble des modules et sessions du niveau {levelLabel}.<br/>
            <strong style={{ color: 'var(--text2)' }}>{total} questions</strong> · <strong style={{ color: '#f87171' }}>{TIMER_SECONDS}s par question</strong>
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8, background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', marginBottom: 12 }}>
            {Ic.clock('#f87171', 13)}<span style={{ fontSize: 12, color: '#f87171', fontWeight: 600 }}>{TIMER_SECONDS}s par question — le temps écoulé compte comme une mauvaise réponse</span>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8, background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.22)', marginBottom: 20 }}>
            <span style={{ fontSize: 13 }}>🎯</span><span style={{ fontSize: 12, color: '#fbbf24', fontWeight: 600 }}>Score minimum requis : 70% — Tentatives illimitées</span>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="btn btn-primary btn-lg" onClick={() => setPhase('quiz')} style={{ minWidth: 200 }}>{Ic.arrow()} Commencer le quiz final</button>
            <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const finalScore = QUESTIONS.reduce((acc, q, i) => { const ans = answers[i]; return acc + (ans !== undefined && ans !== -1 && ans === q.a ? 1 : 0); }, 0);
    const finalPct = total > 0 ? Math.round(finalScore / total * 100) : 0;
    const timedOutCount = QUESTIONS.filter((_, i) => answers[i] === -1).length;
    const passed = finalPct >= 70;
    const grade = finalPct >= 90 ? { l: 'Excellent', c: '#34d399', e: '🌟' } : finalPct >= 70 ? { l: 'Niveau validé !', c: '#22d3ee', e: '✅' } : finalPct >= 50 ? { l: 'Insuffisant', c: '#fbbf24', e: '📘' } : { l: 'À retravailler', c: '#f87171', e: '💪' };
    return (
      <div className="as" style={{ maxWidth: 640, margin: '0 auto' }}>
        <div className="card" style={{ padding: '32px 28px', borderColor: passed ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.25)' }}>
          <div style={{ textAlign: 'center', paddingBottom: 24, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>{grade.e}</div>
            <div className="serif" style={{ fontSize: 26, color: grade.c, marginBottom: 6, fontStyle: 'italic' }}>{grade.l}</div>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4 }}>Quiz Final Niveau {levelLabel}</div>
            {passed
              ? <div style={{ fontSize: 11, color: '#34d399' }}>✓ Résultats enregistrés — Niveau suivant débloqué !</div>
              : <div style={{ fontSize: 12, color: '#fbbf24', marginTop: 4 }}>⚠️ Score minimum requis : 70% — Vous pouvez réessayer</div>
            }
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 22 }}>
            {[{ l: 'Score', v: `${finalScore}/${total}`, c: grade.c }, { l: 'Réussite', v: `${finalPct}%`, c: grade.c }, { l: 'Seuil', v: '70%', c: passed ? '#34d399' : '#f87171' }, { l: 'Timeouts', v: timedOutCount, c: timedOutCount > 0 ? '#f87171' : 'var(--text3)' }].map(({ l, v, c }) => (
              <div key={l} style={{ padding: '14px 10px', borderRadius: 8, background: 'rgba(255,255,255,.025)', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div className="mono" style={{ fontSize: 20, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {passed ? (
              <button className="btn btn-primary btn-lg" style={{ flex: 1, background: '#34d399', borderColor: '#34d399', color: '#060810' }} onClick={() => onComplete(finalScore, finalPct, answers)}>
                {Ic.trophy('#060810')} Valider les résultats
              </button>
            ) : (
              <>
                <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => {
                  setPhase('quiz'); setQi(0); setAnswers({}); setTimeLeft(TIMER_SECONDS);
                }}>
                  🔄 Réessayer le quiz
                </button>
                <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
              </>
            )}
          </div>
          {passed && (
            <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: 'rgba(52,211,153,0.07)', border: '1px solid rgba(52,211,153,0.2)', fontSize: 12, color: '#34d399', textAlign: 'center' }}>
              🎉 Niveau {levelLabel} validé ! Score : {finalPct}% — Niveau suivant débloqué
            </div>
          )}
        </div>
      </div>
    );
  }

  if (saving) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 14 }}>
      <div className="loading-spin" /><div style={{ fontSize: 13, color: 'var(--text3)' }}>Enregistrement des résultats…</div>
    </div>
  );

  const q = QUESTIONS[qi]; const answered = answers[qi] !== undefined;
  const isWarning = timeLeft <= 10 && !answered;
  return (
    <div className="au" style={{ maxWidth: 620, margin: '0 auto' }}>
      <div className="card" style={{ padding: '24px', borderColor: isWarning ? 'rgba(248,113,113,.3)' : 'var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span className="badge badge-outline" style={{ color: 'var(--amber)', borderColor: 'rgba(251,191,36,.3)', fontSize: 9 }}>🏆 Quiz Final</span>
            </div>
            <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              {QUESTIONS.map((_, i) => (
                <div key={i} style={{ height: 3, width: 16, borderRadius: 99, background: answers[i] !== undefined ? (answers[i] === -1 ? '#5a6377' : answers[i] === QUESTIONS[i].a ? '#34d399' : '#f87171') : i === qi ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.07)', transition: 'all .3s' }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flex: 'column', alignItems: 'center', gap: 4, marginLeft: 16 }}>
            <div className={`mono ${isWarning ? 'timer-w' : ''}`} style={{ fontSize: 22, fontWeight: 300, color: isWarning ? '#f87171' : 'var(--text2)' }}>{timeLeft}s</div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--text3)' }}>{qi + 1}/{total}</div>
          </div>
        </div>
        <div className="sep" style={{ marginBottom: 18 }} />
        <h3 style={{ fontSize: 15, fontWeight: 500, color: 'var(--text)', lineHeight: 1.6, marginBottom: 8 }}>{q.q}</h3>
        {q.module && <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 16 }}>Module: {q.module}</div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = 'qopt';
            if (answered) { if (i === q.a) cls += ' q-correct'; else if (i === answers[qi] && i !== q.a) cls += ' q-wrong'; else if (answers[qi] === -1) cls += ' q-timeout'; }
            return (
              <button key={i} className={cls} onClick={() => !answered && handlePick(i)} disabled={answered} style={{ borderRadius: 8, fontSize: 13 }}>
                <span className="mono" style={{ width: 24, height: 24, borderRadius: 5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 500, background: 'rgba(255,255,255,.06)', border: '1px solid var(--border2)', color: 'var(--text3)' }}>{['A','B','C','D'][i]}</span>
                {opt}
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ marginTop: 10, textAlign: 'center' }}><button className="btn btn-subtle btn-xs" onClick={onBack}>Abandonner le quiz</button></div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   COMPOSANT COURS (lecteur)
══════════════════════════════════════════════════════════════════ */
function CoursView({ cours, parcours, onBack, onComplete, onQuizDone, quizDone, onCoursConsulted }) {
  const [tab, setTab] = useState(0);
  const [contentIdx, setContentIdx] = useState(0);
  const [miniQuiz, setMiniQuiz] = useState(false);
  const [miniSel, setMiniSel] = useState(null);

  useEffect(() => { setTab(0); setContentIdx(0); setMiniQuiz(false); setMiniSel(null); }, [cours.id]);
  useEffect(() => { if (onCoursConsulted) onCoursConsulted({ courseTitle: cours.title }); }, [cours.id]);

  const q = cours.quiz?.[0];

  return (
    <div className="au" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <button className="btn btn-ghost btn-xs" onClick={onBack}>{Ic.back()} Retour</button>
        <span style={{ fontSize: 11, color: 'var(--text3)' }}>›</span>
        <span style={{ fontSize: 12, color: 'var(--text2)' }}>{cours.title}</span>
        <div className="badge" style={{ marginLeft: 'auto', background: cours.type === 'video' ? 'rgba(167,139,250,.1)' : cours.type === 'game' ? 'rgba(251,191,36,.1)' : 'rgba(34,211,238,.1)', color: cours.type === 'video' ? '#a78bfa' : cours.type === 'game' ? '#fbbf24' : '#22d3ee' }}>
          {cours.type === 'video' ? '📹 Vidéo' : cours.type === 'game' ? '🎮 Jeu' : '📄 Texte'}
        </div>
      </div>

      {cours.type === 'video' && (
        <div className="card" style={{ padding: '20px 24px' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 14 }}>{cours.title}</h2>
          {cours.description && <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 16, lineHeight: 1.6 }}>{cours.description}</p>}
          {cours.videoUrl ? <div className="vid-wrap"><iframe src={toEmbedUrl(cours.videoUrl)} title={cours.title} allowFullScreen /></div> : <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>🎬 Vidéo non disponible</div>}
        </div>
      )}

      {cours.type === 'game' && (
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 14 }}>{cours.title}</h2>
          {cours.gameUrl ? <div className="vid-wrap"><iframe src={cours.gameUrl} title={cours.title} /></div> : <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>🎮 Jeu non disponible</div>}
        </div>
      )}

      {cours.type === 'text' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          {cours.content?.length > 1 && (
            <div style={{ borderBottom: '1px solid var(--border)', padding: '6px 12px', display: 'flex', gap: 4, overflowX: 'auto', background: 'var(--surface2)' }}>
              {cours.content.map((c, i) => (
                <button key={i} className={`ctab ${contentIdx === i ? 'ct-on' : ''}`} style={{ whiteSpace: 'nowrap', padding: '6px 10px', fontSize: 11 }} onClick={() => setContentIdx(i)}>
                  <span className="mono" style={{ fontSize: 9 }}>{i + 1}</span>{c.heading}
                </button>
              ))}
            </div>
          )}
          <div style={{ padding: '24px 28px' }}>
            {cours.content?.length > 0 ? (
              <>
                {cours.content[contentIdx]?.heading && <h2 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)', marginBottom: 14, lineHeight: 1.4 }}>{cours.content[contentIdx].heading}</h2>}
                <p style={{ fontSize: 13.5, color: 'var(--text2)', lineHeight: 1.8 }}>{cours.content[contentIdx]?.detail}</p>
                {cours.content.length > 1 && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
                    {contentIdx > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setContentIdx(i => i - 1)}>{Ic.back()} Précédent</button>}
                    {contentIdx < cours.content.length - 1 && <button className="btn btn-subtle btn-sm" onClick={() => setContentIdx(i => i + 1)}>Suivant {Ic.arrow()}</button>}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)', fontSize: 13 }}>📄 Contenu non disponible</div>
            )}
          </div>
        </div>
      )}

      {/* Mini-quiz cours */}
      {q && (
        <div style={{ marginTop: 16 }}>
          {!miniQuiz && !quizDone && (
            <button className="btn btn-subtle" style={{ width: '100%', padding: '12px 0', justifyContent: 'center' }} onClick={() => setMiniQuiz(true)}>
              {Ic.zap()} Tester mes connaissances
            </button>
          )}
          {quizDone && <div style={{ padding: '12px 16px', borderRadius: 8, background: 'rgba(52,211,153,.07)', border: '1px solid rgba(52,211,153,.2)', fontSize: 12, color: '#34d399', textAlign: 'center' }}>✓ Quiz complété</div>}
          {miniQuiz && !quizDone && (
            <div className="card" style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Quiz rapide</div>
              <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)', lineHeight: 1.6, marginBottom: 14 }}>{q.q}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {q.opts.map((opt, i) => {
                  let cls = 'qopt';
                  if (miniSel !== null) { if (i === q.a) cls += ' q-correct'; else if (i === miniSel && i !== q.a) cls += ' q-wrong'; }
                  return (
                    <button key={i} className={cls} onClick={() => { if (miniSel !== null) return; setMiniSel(i); setTimeout(() => { onQuizDone(); }, 900); }} disabled={miniSel !== null} style={{ fontSize: 13, borderRadius: 7 }}>
                      <span className="mono" style={{ width: 22, height: 22, borderRadius: 4, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, background: 'rgba(255,255,255,.05)', border: '1px solid var(--border2)', color: 'var(--text3)' }}>{['A','B','C','D'][i]}</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Valider le cours */}
      <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => onComplete(cours.id)}>
          {Ic.check()} Marquer comme terminé
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SESSION VIEW (liste des cours)
══════════════════════════════════════════════════════════════════ */
function SessionView({ session, parcours, completedCours, coursQuizDone, sessionQuizDone, finalQuizDone, userId, onBack, onCoursSelect, onSessionQuizStart, onCoursConsulted }) {
  const totalCours = session.cours.length;
  const doneCours = session.cours.filter(c => completedCours.has(c.id)).length;
  const allDone = doneCours === totalCours;
  const sessQuizAlreadyDone = sessionQuizDone.has(session.id);

  return (
    <div className="au">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <button className="btn btn-ghost btn-xs" onClick={onBack}>{Ic.back()} Retour</button>
        <span style={{ fontSize: 11, color: 'var(--text3)' }}>›</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{session.title}</span>
      </div>

      {session.description && (
        <div style={{ padding: '14px 18px', borderRadius: 10, background: 'var(--surface2)', border: '1px solid var(--border)', marginBottom: 20, fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
          {session.description}
        </div>
      )}

      {/* Progress bar */}
      <div style={{ padding: '16px 20px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500 }}>Progression</span>
          <span className="mono" style={{ fontSize: 12, color: 'var(--accent)' }}>{doneCours}/{totalCours} cours</span>
        </div>
        <div className="prog"><div className="prog-fill" style={{ width: `${totalCours > 0 ? (doneCours / totalCours) * 100 : 0}%` }} /></div>
      </div>

      {/* Cours list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
        {session.cours.map((c, idx) => {
          const done = completedCours.has(c.id);
          const quizDone = coursQuizDone.has(c.id);
          const typeEmoji = c.type === 'video' ? '📹' : c.type === 'game' ? '🎮' : '📄';
          return (
            <div key={c.id} className="hoverable" style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
              borderRadius: 10, background: 'var(--surface)', border: `1px solid ${done ? 'rgba(52,211,153,.2)' : 'var(--border)'}`,
              cursor: 'pointer', transition: 'all .18s',
            }} onClick={() => onCoursSelect(c)}>
              <div style={{ width: 38, height: 38, borderRadius: 9, background: done ? 'rgba(52,211,153,.1)' : 'rgba(255,255,255,.04)', border: `1px solid ${done ? 'rgba(52,211,153,.2)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {done ? Ic.check('#34d399', 14) : <span style={{ fontSize: 16 }}>{typeEmoji}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: done ? '#34d399' : 'var(--text)', marginBottom: 2 }}>{idx + 1}. {c.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.duration} · {c.type} {quizDone ? '· ✓ Quiz fait' : c.quiz?.length > 0 ? '· Quiz disponible' : ''}</div>
              </div>
              {Ic.arrow('var(--text3)', 13)}
            </div>
          );
        })}
      </div>

      {/* Quiz de session */}
      {allDone && session.sessionQuizQuestions?.length > 0 && (
        <div style={{
          padding: '18px 20px', borderRadius: 12,
          background: sessQuizAlreadyDone ? 'rgba(52,211,153,.04)' : 'rgba(34,211,238,.04)',
          border: `1px solid ${sessQuizAlreadyDone ? 'rgba(52,211,153,.2)' : 'rgba(34,211,238,.2)'}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: sessQuizAlreadyDone ? '#34d399' : 'var(--accent)', marginBottom: 4 }}>
                {sessQuizAlreadyDone ? '✅ Quiz de session complété' : '📝 Quiz de session disponible'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>{session.sessionQuizQuestions.length} questions · Résultats enregistrés en BDD</div>
            </div>
            {!sessQuizAlreadyDone && (
              <button className="btn btn-primary btn-sm" onClick={onSessionQuizStart}>{Ic.arrow()} Commencer</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   DASHBOARD VIEW (accueil)
══════════════════════════════════════════════════════════════════ */
function DashboardView({
  parcours, completedSessions, completedCours, finalQuizDone, finalQuizScore,
  allSessionsDone, nextSession, onModuleSelect, onFinalQuizStart,
  config, xp, pct, totalSessions, totalCours, completedCoursCount,
}) {
  const { accent, levelLabel, levelEmoji } = config;

  return (
    <div>
      {/* KPIs */}
      <div className="au d1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { l: 'Sessions', v: `${completedSessions.size}/${totalSessions}`, s: 'Complétées', c: accent },
          { l: 'Cours', v: `${completedCoursCount}/${totalCours}`, s: 'Terminés', c: 'var(--text)' },
          { l: 'XP', v: xp, s: 'Points gagnés', c: '#fbbf24' },
          { l: 'Progression', v: `${pct}%`, s: 'Du niveau', c: '#34d399' },
        ].map(({ l, v, s, c }) => (
          <div key={l} className="card" style={{ padding: '18px 20px' }}>
            <div className="kpi-label">{l}</div>
            <div className="kpi-value" style={{ color: c }}>{v}</div>
            <div className="kpi-sub">{s}</div>
          </div>
        ))}
      </div>

      {/* Progress bar globale */}
      <div className="au d2 card" style={{ padding: '18px 22px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>Progression globale — Niveau {levelLabel}</span>
          <span className="mono" style={{ fontSize: 12, color: accent }}>{pct}%</span>
        </div>
        <div className="prog"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
      </div>

      {/* Modules grid */}
      <div className="au d2" style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>
          Modules du niveau {levelLabel}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {parcours.map((p, pIdx) => {
            const pDone = p.sessions.every(s => completedSessions.has(s.id));
            const pUnlocked = pIdx === 0 || parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id));
            const doneSess = p.sessions.filter(s => completedSessions.has(s.id)).length;
            return (
              <div key={p.id} className={`module-card hoverable ${!pUnlocked ? 'locked' : ''}`} onClick={() => pUnlocked && onModuleSelect(pIdx)} style={{ borderColor: pDone ? 'rgba(52,211,153,.2)' : pUnlocked ? p.accentBorder : 'var(--border)' }}>
                <div className="card-glow" style={{ background: p.accent }} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{pUnlocked ? p.emoji : '🔒'}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: pUnlocked ? 'var(--text)' : 'var(--text3)' }}>{p.title}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)' }}>{p.sessions.length} sessions</div>
                    </div>
                  </div>
                  {pDone && Ic.check('#34d399', 14)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>Sessions</span>
                  <span className="mono" style={{ fontSize: 11, color: p.accent }}>{doneSess}/{p.sessions.length}</span>
                </div>
                <div className="prog prog-sm"><div className="prog-fill" style={{ width: `${p.sessions.length > 0 ? (doneSess / p.sessions.length) * 100 : 0}%`, background: `linear-gradient(90deg,${p.accent},${p.accent}99)` }} /></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiz final */}
      {allSessionsDone && (
        <div className="au d3" style={{ marginTop: 24, padding: '22px 24px', borderRadius: 14, background: finalQuizDone ? 'rgba(52,211,153,.04)' : 'rgba(251,191,36,.04)', border: `1px solid ${finalQuizDone ? 'rgba(52,211,153,.2)' : 'rgba(251,191,36,.25)'}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: finalQuizDone ? '#34d399' : '#fbbf24', marginBottom: 4 }}>
                {finalQuizDone ? '🏆 Niveau validé !' : '🏆 Quiz Final disponible'}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>
                {finalQuizDone
                  ? `Score obtenu : ${finalQuizScore?.pct ?? 0}% — Niveau ${levelLabel} complété`
                  : `Toutes les sessions terminées — Testez vos connaissances (${levelLabel})`}
              </div>
            </div>
            {!finalQuizDone && (
              <button className="btn btn-primary btn-lg" onClick={onFinalQuizStart} style={{ background: '#fbbf24', color: '#060810' }}>
                {Ic.trophy('#060810')} Commencer le Quiz Final
              </button>
            )}
          </div>
        </div>
      )}

      {/* Prochaine session */}
      {nextSession && !allSessionsDone && (
        <div className="au d4" style={{ marginTop: 20, padding: '18px 22px', borderRadius: 12, background: 'rgba(34,211,238,.04)', border: '1px solid rgba(34,211,238,.18)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 3 }}>Prochaine session</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{parcours[nextSession.pIdx]?.sessions.find(s => s.id === nextSession.sessionId)?.title}</div>
          </div>
          <button className="btn btn-primary btn-sm">Reprendre {Ic.arrow()}</button>
        </div>
      )}

      {/* Bouton de progression vers le niveau suivant */}
      {allSessionsDone && finalQuizDone && nextLevel && ProProgressionService.canAdvanceToNextLevel(niveau, proProgression) && (
        <div className="au d4" style={{ marginTop: 20, padding: '20px 24px', borderRadius: 12, background: 'rgba(52,211,153,.06)', border: '1px solid rgba(52,211,153,.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#34d399', marginBottom: 4 }}>🎉 Niveau {levelLabel} terminé !</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5 }}>
              Toutes les sessions et le quiz final ont été complétés avec succès.
              Vous pouvez maintenant passer au niveau suivant.
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={onLevelAdvance}
            style={{ background: '#34d399', borderColor: '#34d399' }}
          >
            Passer au niveau {nextLevel === 'INTERMEDIAIRE' ? 'Intermédiaire' : 'Expert'} {Ic.arrow()}
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL — ProDashboardCore
══════════════════════════════════════════════════════════════════ */
export default function ProDashboardCore({ config }) {
  const {
    niveau,         // 'DEBUTANT' | 'INTERMEDIAIRE' | 'EXPERT'
    levelLabel,     // 'Débutant' | 'Intermédiaire' | 'Expert'
    levelEmoji,     // '🌱' | '⚡' | '🔥'
    accent,         // couleur accent CSS
    accent2,        // couleur accent2 CSS
    nextLevel,      // null | 'INTERMEDIAIRE' | 'EXPERT'
  } = config;

  const navigate = useNavigate();
  const S = buildDashboardStyles(accent, accent2);

  // ── État utilisateur ──────────────────────────────────────────
  const [user, setUser] = useState({ prenom: '', nom: '', email: '', profession: '' });
  const [userId, setUserId] = useState(null);

  // ── État progression (localStorage + BDD) ────────────────────
  const STORAGE_KEY = `safecyber_progress_${niveau.toLowerCase()}`;

  const loadProgress = useCallback(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
  }, [STORAGE_KEY]);

  const [parcours, setParcours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const savedProgress = useMemo(loadProgress, []);
  const [completedSessions, setCompletedSessions] = useState(() => new Set());
  const [completedCours, setCompletedCours] = useState(() => new Set(savedProgress?.completedCours || []));
  const [coursQuizDone, setCoursQuizDone] = useState(() => new Set(savedProgress?.coursQuizDone || []));
  const [sessionQuizDone, setSessionQuizDone] = useState(() => new Set(savedProgress?.sessionQuizDone || []));
  const [finalQuizDone, setFinalQuizDone] = useState(() => savedProgress?.finalQuizDone || false);
  const [finalQuizScore, setFinalQuizScore] = useState(() => savedProgress?.finalQuizScore || null);

  // Persist progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completedSessions: [...completedSessions], completedCours: [...completedCours],
        coursQuizDone: [...coursQuizDone], sessionQuizDone: [...sessionQuizDone],
        finalQuizDone, finalQuizScore,
      }));
    } catch {}
  }, [completedSessions, completedCours, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore, STORAGE_KEY]);

  // ── Vue active ───────────────────────────────────────────────
  const [view, setView] = useState({ s: 'dash', pIdx: null, sessionId: null, coursId: null });

  // État pour la progression PRO
  const [proProgression, setProProgression] = useState(null);
  const [proProgressionLoading, setProProgressionLoading] = useState(false);
  const [expandedParcours, setExpandedParcours] = useState(new Set([0]));
  const [activeNav, setActiveNav] = useState('dash');
  const [showProfile, setShowProfile] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpData, setLevelUpData] = useState(null);

  const go = useCallback((s, pIdx = null, sessionId = null, coursId = null) => setView({ s, pIdx, sessionId, coursId }), []);

  // ── Fetch user profile ────────────────────────────────────────
  useEffect(() => {
    fetchUserProfile().then(prof => {
      if (!prof) return;
      setUserId(prof.id);
      setUser({ prenom: prof.prenom || '', nom: prof.nom || '', email: prof.email || '', profession: prof.profession || '' });
    });
  }, []);

  // ── Fetch progression depuis BDD (scores) ──────────────────────
  useEffect(() => {
    if (!userId || parcours.length === 0) return;
    api.get(`/api/scores/user/${userId}`).then(res => {
      const scores = Array.isArray(res.data) ? res.data : [];
      const finalEntry = scores.find(s => s.label?.includes(`Niveau ${niveau}`) || s.label?.includes(`Niveau ${levelLabel}`));
      if (finalEntry) {
        const finalPct = Math.round(finalEntry.score);
        const finalSc = Math.round((finalEntry.score / 100) * 20);
        setFinalQuizDone(true);
        setFinalQuizScore({ score: finalSc, pct: finalPct });
      }
      const sessionScores = scores.filter(s => s.sessionId != null);
      if (sessionScores.length > 0) {
        const doneBackendIds = new Set(sessionScores.map(s => String(s.sessionId)));
        const doneFrontIds = new Set();
        for (const p of parcours) {
          for (const sess of p.sessions) {
            if (doneBackendIds.has(String(sess.backendId))) {
              doneFrontIds.add(sess.id);
            }
          }
        }
        setSessionQuizDone(doneFrontIds);
        setCompletedSessions(doneFrontIds);
      }
    }).catch(() => {});
  }, [userId, parcours, niveau, levelLabel]);

  // ── Fetch sessions depuis BDD ──────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true); setLoadError(false);
    try {
      const res = await api.get('/api/sessions', { params: { niveau, profil: 'PROFESSIONNEL' } });
      const rawSessions = Array.isArray(res.data) ? res.data : [];
      const sorted = rawSessions.sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
      const sessionsWithCours = await Promise.all(sorted.map(async sess => {
        if (Array.isArray(sess.coursList) && sess.coursList.length > 0) return sess;
        if (Array.isArray(sess.cours) && sess.cours.length > 0) return { ...sess, coursList: sess.cours };
        try {
          const detailRes = await api.get(`/api/sessions/${sess.id}`);
          const detail = detailRes.data;
          const coursList = Array.isArray(detail.coursList) ? detail.coursList : Array.isArray(detail.cours) ? detail.cours : [];
          return { ...sess, coursList };
        } catch { return { ...sess, coursList: [] }; }
      }));
      setParcours(buildParcours(sessionsWithCours));
    } catch { setLoadError(true); } finally { setLoading(false); }
  }, [niveau]);

  // ── Fetch progression PRO ─────────────────────────────────────
  const fetchProProgression = useCallback(async () => {
    if (!userId) return;
    setProProgressionLoading(true);
    try {
      const progression = await ProProgressionService.getUserProgression();
      setProProgression(progression);
    } catch (error) {
      console.error('Erreur chargement progression PRO:', error);
    } finally {
      setProProgressionLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
  if (userId) fetchProProgression();
   }, [userId, fetchProProgression]);

  // Enroll in session when entering it
  useEffect(() => {
    const currentS = view.s === 'session' ? getCurrentSession() : null;
    if (currentS?.backendId) enrollUserInSession(currentS.backendId);
  }, [view.s, view.sessionId]);

  // ── Stats calculées ───────────────────────────────────────────
  const TOTAL_SESSIONS = useMemo(() => parcours.reduce((s, p) => s + p.sessions.length, 0), [parcours]);
  const TOTAL_COURS = useMemo(() => parcours.reduce((s, p) => p.sessions.reduce((ss, sess) => ss + sess.cours.length, 0) + s, 0), [parcours]);
  const xp = completedSessions.size * 30 + [...coursQuizDone].length * 5 + sessionQuizDone.size * 20 + (finalQuizDone ? 150 : 0);
  // Utiliser le % backend (sessions 90% + quiz final 10%) si disponible, sinon calcul local
  const backendPct = proProgression?.[niveau]?.percentage;
  const localPct = TOTAL_SESSIONS > 0 ? Math.round(completedSessions.size / TOTAL_SESSIONS * 100) : 0;
  const pct = backendPct !== undefined ? backendPct : localPct;
  const allSessionsDone = TOTAL_SESSIONS > 0 && completedSessions.size >= TOTAL_SESSIONS;

  const isSessionUnlocked = useCallback((pIdx, sIdx) => {
    if (!parcours[pIdx]) return false;
    if (pIdx === 0 && sIdx === 0) return true;
    if (sIdx === 0) return parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id)) ?? false;
    return completedSessions.has(parcours[pIdx].sessions[sIdx - 1]?.id);
  }, [completedSessions, parcours]);

  const nextSession = useMemo(() => {
    for (let pIdx = 0; pIdx < parcours.length; pIdx++)
      for (let sIdx = 0; sIdx < parcours[pIdx].sessions.length; sIdx++)
        if (!completedSessions.has(parcours[pIdx].sessions[sIdx].id) && isSessionUnlocked(pIdx, sIdx))
          return { pIdx, sessionId: parcours[pIdx].sessions[sIdx].id };
    return null;
  }, [completedSessions, isSessionUnlocked, parcours]);

  // ── Helpers pour la vue active ────────────────────────────────
  const getCurrentParcours = () => view.pIdx !== null ? parcours[view.pIdx] : null;
  const getCurrentSession = () => { const p = getCurrentParcours(); return p ? p.sessions.find(s => s.id === view.sessionId) : null; };
  const getCurrentCours = () => { const s = getCurrentSession(); return s ? s.cours.find(c => c.id === view.coursId) : null; };
  const currentP = getCurrentParcours();
  const currentS = getCurrentSession();
  const currentC = getCurrentCours();

  // ── Handlers de progression ───────────────────────────────────
  const handleSessionQuizComplete = useCallback((payload) => {
    const sessId = payload?.session?.id || view.sessionId;
    setSessionQuizDone(p => { const n = new Set(p); n.add(sessId); return n; });
    setCompletedSessions(p => {
      const n = new Set(p);
      n.add(sessId);
      // Émettre l'événement de mise à jour en temps réel
      const newCount = n.size;
      ProgressionEventService.sessionCompleted({
        niveau,
        sessionId: sessId,
        completedCount: newCount,
        totalSessions: TOTAL_SESSIONS,
        xp: newCount * 30,
      });
      return n;
    });
    setTimeout(() => go('session', view.pIdx, view.sessionId), 0);
  }, [view, go, niveau, TOTAL_SESSIONS]);

  const handleFinalQuizComplete = useCallback(async (score, finalPct) => {
    const passed = finalPct >= 70;

    setFinalQuizDone(passed);   // marquer comme validé seulement si ≥70%
    setFinalQuizScore({ score, pct: finalPct });

    if (!passed) {
      // Score insuffisant → retour au dashboard, le quiz reste accessible
      setTimeout(() => go('dash'), 0);
      return;
    }

    // Appeler le service pour marquer le niveau comme terminé et passer au suivant
    // On passe le score directement pour éviter la race condition entre
    // saveNiveauQuizScore() et hasPassed70() côté backend.
    try {
      const niveauLabel = niveau === 'DEBUTANT' ? 'Débutant' : niveau === 'INTERMEDIAIRE' ? 'Intermédiaire' : 'Expert';
      const result = await ProProgressionService.completeLevelAndAdvance(niveau, finalPct, `Quiz Final Niveau ${niveauLabel}`);

      // ── Enregistrer les XP du niveau dans User.nbXp (comme profil enfant) ──
      if (userId && xp > 0) {
        try {
          await api.post('/api/users/xp', { xp, niveau });
        } catch (e) { console.warn('Save XP PRO:', e.message); }
      }
      if (result.success && result.newToken) {
        localStorage.setItem('accessToken', result.newToken);
      }
      if (result.success) {
        // Recharger la progression PRO après complétion du quiz
        await fetchProProgression();

        // Émettre l'événement quiz final via ProgressionEventService
        ProgressionEventService.quizFinalDone({ niveau, score, pct: finalPct });

        // Émettre un event custom pour synchroniser ProAccessNiveaux et DashboardAccessPage
        window.dispatchEvent(new CustomEvent('cyberpro:level-completed', {
          detail: { niveau, score, pct: finalPct, newToken: result.newToken }
        }));

        // Marquer la progression comme invalidée pour forcer le rechargement
        localStorage.setItem('cyberpro_progression_stale', Date.now().toString());

        // Afficher le modal de level up si c'est pas le dernier niveau
        if (result.nextLevel) {
          setLevelUpData({ score, pct: finalPct });
          setShowLevelUp(true);
        }
      }
    } catch (error) {
      console.error('Erreur lors du passage au niveau suivant:', error);
    }

    setTimeout(() => go('dash'), 0);
  }, [go, niveau, fetchProProgression]);

  const markCours = useCallback(id => {
    setCompletedCours(p => { const n = new Set(p); n.add(id); return n; });
    ProgressionEventService.coursCompleted({ niveau, coursId: id });
  }, [niveau]);
  const markCoursQuiz = useCallback(id => setCoursQuizDone(p => { const n = new Set(p); n.add(id); return n; }), []);
  const toggleExpand = id => setExpandedParcours(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  // ── Profil user display ───────────────────────────────────────
  const displayName = [user.prenom, user.nom].filter(Boolean).join(' ') || (user.email ? user.email.split('@')[0] : 'Professionnel');
  const initials = user.prenom
    ? (user.prenom[0] + (user.nom ? user.nom[0] : '')).toUpperCase()
    : user.nom ? user.nom.slice(0, 2).toUpperCase() : user.email?.slice(0, 2).toUpperCase() || 'SC';

  // ── Nav items ─────────────────────────────────────────────────
  const NAV_ITEMS = [
    { id: 'dash', label: 'Tableau de bord', icon: Ic.home },
    { id: 'sessions', label: 'Sessions', icon: Ic.book },
    { id: 'modules', label: 'Modules', icon: Ic.layers },
  ];

  // ── Level nav ─────────────────────────────────────────────────
  const LEVEL_NAV = [
    { label: 'Débutant', emoji: '🌱', route: '/DashboardProDebutant', id: 'DEBUTANT' },
    { label: 'Intermédiaire', emoji: '⚡', route: '/DashboardProIntermediare', id: 'INTERMEDIAIRE' },
    { label: 'Expert', emoji: '🔥', route: '/DashboardProExpert', id: 'EXPERT' },
  ];

  if (loading) return (
    <>
      <style>{S}</style>
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
        <div className="loading-spin" />
        <div style={{ fontSize: 13, color: 'var(--text3)' }}>Chargement du parcours {levelLabel}…</div>
      </div>
    </>
  );

  if (loadError) return (
    <>
      <style>{S}</style>
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 32 }}>⚠️</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 8 }}>Erreur de chargement</div>
        <button className="btn btn-primary" onClick={fetchData}>Réessayer</button>
      </div>
    </>
  );

  return (
    <>
      <style>{S}</style>

      {/* Profile modal */}
      {showProfile && (
        <ProfileModal
          user={user}
          userId={userId}
          onSave={updated => {
            setUser(u => ({
              ...u,
              prenom: updated.prenom !== undefined ? updated.prenom : u.prenom,
              nom: updated.nom !== undefined ? updated.nom : u.nom,
              email: updated.email !== undefined ? updated.email : u.email,
              profession: updated.profession !== undefined ? updated.profession : u.profession,
            }));
            setShowProfile(false);
          }}
          onClose={() => setShowProfile(false)}
        />
      )}

      {/* Level Up modal */}
      {showLevelUp && nextLevel && (
        <LevelUpModal
          nextLevel={nextLevel}
          score={levelUpData?.score}
          pct={levelUpData?.pct}
          onContinue={() => { setShowLevelUp(false); navigate(LEVEL_ROUTES[nextLevel]); }}
          onStay={() => setShowLevelUp(false)}
        />
      )}

      <div className="app">
        {/* ── SIDEBAR ──────────────────────────────────────────── */}
        <nav className="sidebar">
          {/* Logo */}
          <div style={{ padding: '18px 16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="logo-mark">{Ic.shield()}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', letterSpacing: '-.01em' }}>SafeCyber</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 1 }}>Academy · {levelLabel}</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
            {/* Nav général */}
            <div className="nav-section-label">Général</div>
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <div key={id} className={`nav-link ${activeNav === id ? 'active' : ''}`} onClick={() => { setActiveNav(id); go('dash'); }}>
                {Icon(activeNav === id ? 'var(--accent)' : 'currentColor')} {label}
              </div>
            ))}

            {/* Cours Optionnels */}
            <div
              className="nav-link"
              style={{ marginTop: 2 }}
              onClick={() => navigate('/CoursOptionnel')}
            >
              <span style={{ fontSize: 14 }}>📚</span>
              <span style={{ flex: 1, fontSize: 12.5 }}>Cours optionnels</span>
              <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 99, background: 'rgba(34,211,238,0.12)', color: 'var(--accent)', fontWeight: 700 }}>17</span>
            </div>

            {/* Quiz Final dans nav */}
            {allSessionsDone && (
              <div
                className={`nav-link ${view.s === 'finalquiz' ? 'active' : ''}`}
                style={{ background: finalQuizDone ? 'rgba(52,211,153,0.08)' : 'rgba(251,191,36,0.08)', borderLeft: `3px solid ${finalQuizDone ? '#34d399' : '#fbbf24'}`, marginLeft: 8, paddingLeft: 11 }}
                onClick={() => go('finalquiz')}
              >
                <span style={{ fontSize: 14 }}>🏆</span>
                <span style={{ fontSize: 12.5, color: finalQuizDone ? '#34d399' : '#fbbf24', fontWeight: 600 }}>Quiz Final</span>
                {finalQuizDone
                  ? <span className="mono" style={{ marginLeft: 'auto', fontSize: 10, color: '#34d399' }}>{finalQuizScore?.pct}%</span>
                  : <span style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 6px rgba(251,191,36,0.6)' }} />
                }
              </div>
            )}

            {/* Sessions nav */}
            <div style={{ height: 1, background: 'var(--border)', margin: '10px 14px' }} />
            <div className="nav-section-label">Parcours</div>
            {parcours.map((p, pIdx) => {
              const pUnlocked = pIdx === 0 || parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id));
              const exp = expandedParcours.has(p.id);
              const pDone = p.sessions.every(s => completedSessions.has(s.id));
              return (
                <div key={p.id}>
                  <div className="nav-link" style={{ opacity: pUnlocked ? 1 : .4, cursor: pUnlocked ? 'pointer' : 'not-allowed' }} onClick={() => pUnlocked && toggleExpand(p.id)}>
                    <span style={{ fontSize: 14, color: pUnlocked ? p.accent : 'var(--text3)', flexShrink: 0 }}>{pUnlocked ? p.emoji : '🔒'}</span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12.5 }}>{p.title}</span>
                    <span className="mono" style={{ fontSize: 10, color: 'var(--text3)' }}>{p.sessions.filter(s => completedSessions.has(s.id)).length}/{p.sessions.length}</span>
                    {pDone ? Ic.check('#34d399', 11) : pUnlocked ? Ic.chevron(exp ? 'up' : 'down', 'var(--text3)', 11) : null}
                  </div>
                  {exp && pUnlocked && p.sessions.map((sess, sIdx) => {
                    const sDone = completedSessions.has(sess.id);
                    const sUnlocked = isSessionUnlocked(pIdx, sIdx);
                    const isAct = view.sessionId === sess.id;
                    return (
                      <div key={sess.id} className={`nav-sub ${isAct ? 'active' : ''}`}
                        style={{ opacity: sUnlocked ? 1 : .4, cursor: sUnlocked ? 'pointer' : 'not-allowed' }}
                        onClick={() => sUnlocked && go('session', pIdx, sess.id)}>
                        <span style={{ fontSize: 11, flexShrink: 0 }}>{sDone ? Ic.check('#34d399', 10) : sUnlocked ? '▸' : Ic.lock('var(--text3)', 10)}</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{sess.title}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Navigation niveaux */}
            <div style={{ height: 1, background: 'var(--border)', margin: '10px 14px' }} />
            <div className="nav-section-label">Mes niveaux</div>
            {LEVEL_NAV.map(({ label, emoji, route, id: lvlId }) => {
              const isCurrent = lvlId === niveau;
              const isLocked = !ProProgressionService.isLevelUnlocked(lvlId, proProgression);
              return (
                <div key={lvlId}
                  className="nav-link"
                  style={{ opacity: isLocked ? .35 : 1, cursor: isLocked ? 'not-allowed' : 'pointer', fontWeight: isCurrent ? 700 : 500 }}
                  onClick={() => !isLocked && !isCurrent && navigate(route)}>
                  <span style={{ fontSize: 14 }}>{isLocked ? '🔒' : emoji}</span>
                  <span style={{ flex: 1, fontSize: 12.5, color: isCurrent ? 'var(--accent)' : 'var(--text2)' }}>{label}</span>
                  {isCurrent && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />}
                </div>
              );
            })}
          </div>

          {/* User profile section */}
          <div style={{ borderTop: '1px solid var(--border)', padding: '10px 8px' }}>
            <button
              className="nav-link"
              style={{ width: '100%', margin: 0, cursor: 'pointer' }}
              onClick={() => setShowProfile(true)}
            >
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg,${accent},${accent2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#060810', flexShrink: 0 }}>
                {initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)' }}>Modifier le profil</div>
              </div>
              {Ic.edit('var(--text3)', 11)}
            </button>
            <div style={{ height: 1, background: 'var(--border)', margin: '6px 0' }} />
            <button
              className="nav-link"
              style={{ width: '100%', margin: 0, color: '#f87171' }}
              onClick={() => {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('userLevel');
                navigate('/login');
              }}
            >
              {Ic.logout('#f87171')} <span style={{ fontSize: 12.5 }}>Déconnexion</span>
            </button>
          </div>
        </nav>

        {/* ── MAIN CONTENT ─────────────────────────────────────── */}
        <div className="content-area">
          {/* Topbar */}
          <div className="topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {view.s !== 'dash' && (
                <button className="btn btn-ghost btn-xs" onClick={() => {
                  if (view.s === 'cours') go('session', view.pIdx, view.sessionId);
                  else if (view.s === 'session') go('dash');
                  else go('dash');
                }}>
                  {Ic.back()} Retour
                </button>
              )}
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                {view.s === 'dash' ? `Niveau ${levelLabel}` : view.s === 'session' ? currentS?.title : view.s === 'cours' ? currentC?.title : 'Quiz Final'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="level-bar">{levelEmoji} {levelLabel}</div>
              <div className="mono" style={{ fontSize: 11, color: '#fbbf24' }}>{xp} XP</div>
              <button onClick={() => setShowProfile(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px', borderRadius: 8, background: 'var(--surface2)', border: '1px solid var(--border2)', cursor: 'pointer' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: `linear-gradient(135deg,${accent},${accent2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#060810' }}>{initials}</div>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{displayName}</span>
              </button>
            </div>
          </div>

          {/* Page content */}
          <div className="page">
            {/* ── DASHBOARD ── */}
            {view.s === 'dash' && (
              <DashboardView
                parcours={parcours}
                completedSessions={completedSessions}
                completedCours={completedCours}
                finalQuizDone={finalQuizDone}
                finalQuizScore={finalQuizScore}
                allSessionsDone={allSessionsDone}
                nextSession={nextSession}
                config={config}
                xp={xp}
                pct={pct}
                totalSessions={TOTAL_SESSIONS}
                totalCours={TOTAL_COURS}
                completedCoursCount={completedCours.size}
                onModuleSelect={pIdx => { go('module', pIdx); setExpandedParcours(p => { const n = new Set(p); n.add(pIdx); return n; }); }}
                onFinalQuizStart={() => go('finalquiz')}
              />
            )}

            {/* ── MODULE VIEW ── */}
            {view.s === 'module' && currentP && (
              <div className="au">
                <div style={{ marginBottom: 20 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{currentP.emoji} {currentP.title}</h2>
                  <p style={{ fontSize: 13, color: 'var(--text3)' }}>{currentP.sub}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {currentP.sessions.map((sess, sIdx) => {
                    const sUnlocked = isSessionUnlocked(view.pIdx, sIdx);
                    const sDone = completedSessions.has(sess.id);
                    const doneCours = sess.cours.filter(c => completedCours.has(c.id)).length;
                    return (
                      <div key={sess.id} className={`sess-card ${!sUnlocked ? 'locked' : ''}`} onClick={() => sUnlocked && go('session', view.pIdx, sess.id)}>
                        <div style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                          <div style={{ width: 40, height: 40, borderRadius: 10, background: sDone ? 'rgba(52,211,153,.1)' : currentP.accentDim, border: `1px solid ${sDone ? 'rgba(52,211,153,.2)' : currentP.accentBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 }}>
                            {!sUnlocked ? '🔒' : sDone ? '✅' : currentP.emoji}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: sDone ? '#34d399' : 'var(--text)', marginBottom: 4 }}>{sess.title}</div>
                            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{sess.cours.length} cours · {doneCours}/{sess.cours.length} terminés</div>
                            {sess.description && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sess.description}</div>}
                          </div>
                          {sUnlocked && Ic.arrow('var(--text3)', 14)}
                        </div>
                        <div className="prog prog-sm" style={{ margin: '0 18px 10px', background: 'rgba(255,255,255,.04)' }}>
                          <div className="prog-fill" style={{ width: `${sess.cours.length > 0 ? (doneCours / sess.cours.length) * 100 : 0}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── SESSION VIEW ── */}
            {view.s === 'session' && currentS && (
              <SessionView
                session={currentS}
                parcours={currentP}
                completedCours={completedCours}
                coursQuizDone={coursQuizDone}
                sessionQuizDone={sessionQuizDone}
                finalQuizDone={finalQuizDone}
                userId={userId}
                onBack={() => go(view.pIdx !== null ? 'module' : 'dash', view.pIdx)}
                onCoursSelect={c => go('cours', view.pIdx, view.sessionId, c.id)}
                onSessionQuizStart={() => go('sessionquiz', view.pIdx, view.sessionId)}
                onCoursConsulted={({ courseTitle }) => {}}
              />
            )}

            {/* ── COURS VIEW ── */}
            {view.s === 'cours' && currentC && (
              <CoursView
                cours={currentC}
                parcours={currentP}
                onBack={() => go('session', view.pIdx, view.sessionId)}
                onComplete={coursId => { markCours(coursId); go('session', view.pIdx, view.sessionId); }}
                onQuizDone={() => markCoursQuiz(currentC.id)}
                quizDone={coursQuizDone.has(currentC.id)}
                onCoursConsulted={({ courseTitle }) => {}}
              />
            )}

            {/* ── SESSION QUIZ ── */}
            {view.s === 'sessionquiz' && currentS && (
              <SessionGeneralQuiz
                session={currentS}
                parcours={currentP}
                userId={userId}
                alreadyDone={sessionQuizDone.has(currentS.id)}
                onComplete={handleSessionQuizComplete}
                onBack={() => go('session', view.pIdx, view.sessionId)}
              />
            )}

            {/* ── FINAL QUIZ ── */}
            {view.s === 'finalquiz' && (
              <FinalLevelQuizView
                parcours={parcours}
                userId={userId}
                niveau={niveau}
                levelLabel={levelLabel}
                finalQuizDone={finalQuizDone}
                finalQuizScore={finalQuizScore}
                onBack={() => go('dash')}
                onComplete={handleFinalQuizComplete}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}




