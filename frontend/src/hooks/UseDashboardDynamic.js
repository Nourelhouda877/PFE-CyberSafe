// src/hooks/useDashboardDynamic.js
// ══════════════════════════════════════════════════════════════════════════════
// Hook centralisé de logique métier pour les 3 dashboards Pro (Débutant, Intermédiaire, Expert)
// Gère : sessions, modules, progression, analytics, mise à jour temps réel
// ══════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import api from '../api/axios';
import { fetchUserProfile } from '../services/LevelService';
import { getIdFromToken } from '../utils/token';

// ── Résolution userId depuis JWT ou profil ──────────────────────────────────
function resolveUserId(externalId) {
  const raw = externalId != null ? externalId : getIdFromToken();
  if (raw == null) return null;
  const candidate = typeof raw === 'object' ? raw?.id : raw;
  const n = Number(candidate);
  return Number.isFinite(n) ? n : candidate;
}

// ── Calcul du niveau de maîtrise ───────────────────────────────────────────
function computeMasteryLevel(pct) {
  if (pct >= 90) return { label: 'Expert', color: '#34d399', emoji: '🌟' };
  if (pct >= 75) return { label: 'Avancé', color: '#22d3ee', emoji: '⚡' };
  if (pct >= 50) return { label: 'Intermédiaire', color: '#a78bfa', emoji: '📈' };
  if (pct >= 25) return { label: 'Débutant+', color: '#fbbf24', emoji: '📘' };
  return { label: 'Débutant', color: '#f87171', emoji: '🌱' };
}

// ── Calcul XP ────────────────────────────────────────────────────────────────
function computeXP({ completedSessions, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore }) {
  return (
    completedSessions.size * 30 +
    coursQuizDone.size * 5 +
    sessionQuizDone.size * 20 +
    (finalQuizDone ? 150 : 0) +
    (finalQuizDone && finalQuizScore?.pct ? Math.round(finalQuizScore.pct / 10) * 5 : 0)
  );
}

/**
 * Hook principal de logique dynamique du dashboard.
 *
 * @param {Object} options
 * @param {string} options.niveau       - 'DEBUTANT' | 'INTERMEDIAIRE' | 'EXPERT'
 * @param {string} options.storageKey   - Clé localStorage (inclure l'email pour l'isoler par user)
 * @param {Function} options.buildParcours - Transformateur back→front fourni par le dashboard
 */
export function useDashboardDynamic({ niveau, storageKey, buildParcours }) {

  // ── Profil utilisateur ─────────────────────────────────────────────────
  const [user, setUser] = useState({ prenom: '', nom: '', email: '', age: '', profession: '' });
  const [userId, setUserId] = useState(null);

  // ── Chargement ────────────────────────────────────────────────────────
  const [parcours, setParcours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [bddRestored, setBddRestored] = useState(false);

  // ── Progression (persistée localStorage + BDD) ──────────────────────
  const loadSaved = useCallback(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }, [storageKey]);

  const saved = useMemo(() => loadSaved(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [completedSessions, setCompletedSessions] = useState(() => new Set(saved?.completedSessions || []));
  const [completedCours, setCompletedCours] = useState(() => new Set(saved?.completedCours || []));
  const [coursQuizDone, setCoursQuizDone] = useState(() => new Set(saved?.coursQuizDone || []));
  const [sessionQuizDone, setSessionQuizDone] = useState(() => new Set(saved?.sessionQuizDone || []));
  const [finalQuizDone, setFinalQuizDone] = useState(() => saved?.finalQuizDone || false);
  const [finalQuizScore, setFinalQuizScore] = useState(() => saved?.finalQuizScore || null);

  // ── Analytics temps réel ──────────────────────────────────────────────
  const [analytics, setAnalytics] = useState({
    quizScores: [],          // { sessionTitle, score, pct, date }
    successRate: 0,          // taux de réussite global (%)
    avgScore: 0,             // score moyen des quizzes
    strongModules: [],       // modules avec score >= 70
    weakModules: [],         // modules avec score < 50
    studyTime: 0,            // estimation minutes de formation (cours consultés)
    lastActivity: null,      // date dernière action
    weeklyActivity: [],      // activité hebdo (7 derniers jours)
    totalAnswers: 0,
    correctAnswers: 0,
  });

  // ── Compteur de mise à jour pour forcer re-render des composants ──────
  const [refreshTick, setRefreshTick] = useState(0);
  const forceRefresh = useCallback(() => setRefreshTick(t => t + 1), []);

  // ── Sauvegarde localStorage après restauration BDD ────────────────────
  useEffect(() => {
    if (!bddRestored) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        completedSessions: [...completedSessions],
        completedCours: [...completedCours],
        coursQuizDone: [...coursQuizDone],
        sessionQuizDone: [...sessionQuizDone],
        finalQuizDone,
        finalQuizScore,
      }));
    } catch {}
  }, [bddRestored, completedSessions, completedCours, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore, storageKey]);

  // ── Chargement profil utilisateur ─────────────────────────────────────
  useEffect(() => {
    fetchUserProfile().then(prof => {
      if (!prof) return;
      setUserId(prof.id);
      setUser({
        prenom: prof.prenom || '',
        nom: prof.nom || '',
        email: prof.email || '',
        age: prof.age || '',
        profession: prof.profession || '',
      });
    }).catch(() => {});
  }, []);

  // ── Chargement des sessions depuis le backend ─────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await api.get('/api/sessions', {
        params: { niveau, profil: 'PROFESSIONNEL' },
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
      console.error('Erreur chargement parcours:', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [niveau, buildParcours]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Restauration depuis BDD ───────────────────────────────────────────
  useEffect(() => {
    if (parcours.length === 0) return;

    api.get('/api/sessions/my')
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
        }

        if (res.data?.userId) {
          const uid = res.data.userId;
          // Restauration quiz final
          api.get('/api/scores/final-quiz-done', { params: { userId: uid, label: 'Quiz Final Niveau' } })
            .then(r => {
              if (r.data?.done) {
                setFinalQuizDone(true);
                api.get('/api/scores', { params: { userId: uid } })
                  .then(r2 => {
                    const scores = Array.isArray(r2.data) ? r2.data : [];
                    const entry = scores.find(s => s.label?.includes('Quiz Final Niveau'));
                    if (entry) setFinalQuizScore({ score: Math.round((entry.score / 100) * 20), pct: Math.round(entry.score) });
                    setBddRestored(true);
                    // Charger les analytics depuis BDD
                    loadAnalyticsFromBDD(uid, scores);
                  }).catch(() => setBddRestored(true));
              } else {
                setBddRestored(true);
              }
            })
            .catch(() => setBddRestored(true));
        } else {
          setBddRestored(true);
        }
      })
      .catch(() => setBddRestored(true));
  }, [parcours]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Chargement analytics depuis BDD ──────────────────────────────────
  const loadAnalyticsFromBDD = useCallback(async (uid, existingScores) => {
    try {
      const scores = existingScores || (await api.get('/api/scores', { params: { userId: uid } }).then(r => r.data || []));
      const sessionScores = scores.filter(s =>
        s.label && !s.label.includes('Quiz Final') && s.score != null
      );
      const quizScores = sessionScores.map(s => ({
        sessionTitle: s.label || 'Quiz',
        score: s.score,
        pct: Math.round(s.score),
        date: s.datePassage || null,
      }));

      const totalAnswers = quizScores.length;
      const successfulQuizzes = quizScores.filter(q => q.pct >= 60).length;
      const successRate = totalAnswers > 0 ? Math.round((successfulQuizzes / totalAnswers) * 100) : 0;
      const avgScore = totalAnswers > 0
        ? Math.round(quizScores.reduce((s, q) => s + q.pct, 0) / totalAnswers)
        : 0;

      setAnalytics(prev => ({
        ...prev,
        quizScores: quizScores.slice(-10), // 10 derniers
        successRate,
        avgScore,
        totalAnswers,
        correctAnswers: successfulQuizzes,
        lastActivity: quizScores[quizScores.length - 1]?.date || null,
      }));
    } catch {}
  }, []);

  // ── Mise à jour analytics lors des actions utilisateur ───────────────
  const updateAnalyticsOnQuiz = useCallback(({ sessionTitle, score, total }) => {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    setAnalytics(prev => {
      const newScores = [...prev.quizScores, {
        sessionTitle,
        score,
        pct,
        date: new Date().toISOString(),
      }].slice(-10);
      const totalQ = newScores.length;
      const successfulQ = newScores.filter(q => q.pct >= 60).length;
      return {
        ...prev,
        quizScores: newScores,
        successRate: totalQ > 0 ? Math.round((successfulQ / totalQ) * 100) : 0,
        avgScore: totalQ > 0 ? Math.round(newScores.reduce((s, q) => s + q.pct, 0) / totalQ) : 0,
        lastActivity: new Date().toISOString(),
      };
    });
  }, []);

  const updateAnalyticsOnCours = useCallback(() => {
    setAnalytics(prev => ({
      ...prev,
      studyTime: prev.studyTime + 5, // +5 minutes estimées par cours
      lastActivity: new Date().toISOString(),
    }));
  }, []);

  // ── Métriques dérivées (mémorisées) ──────────────────────────────────
  const TOTAL_SESSIONS = useMemo(() =>
    parcours.reduce((s, p) => s + p.sessions.length, 0), [parcours]);

  const TOTAL_COURS = useMemo(() =>
    parcours.reduce((s, p) => p.sessions.reduce((ss, sess) => ss + sess.cours.length, 0) + s, 0), [parcours]);

  const xp = useMemo(() =>
    computeXP({ completedSessions, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore }),
    [completedSessions, coursQuizDone, sessionQuizDone, finalQuizDone, finalQuizScore]);

  const progressionPct = useMemo(() =>
    TOTAL_SESSIONS > 0 ? Math.round(completedSessions.size / TOTAL_SESSIONS * 100) : 0,
    [completedSessions, TOTAL_SESSIONS]);

  const allSessionsDone = useMemo(() =>
    TOTAL_SESSIONS > 0 && completedSessions.size === TOTAL_SESSIONS,
    [completedSessions, TOTAL_SESSIONS]);

  const mastery = useMemo(() =>
    computeMasteryLevel(progressionPct),
    [progressionPct]);

  // ── Sessions non complétées (pour la vue Modules) ─────────────────────
  const incompleteSessions = useMemo(() =>
    parcours.flatMap(p =>
      p.sessions
        .filter(s => !completedSessions.has(s.id))
        .map(s => ({ ...s, parcours: p }))
    ),
    [parcours, completedSessions]);

  // ── Prochaine session disponible ──────────────────────────────────────
  const nextSession = useMemo(() => {
    for (let pIdx = 0; pIdx < parcours.length; pIdx++)
      for (let sIdx = 0; sIdx < parcours[pIdx].sessions.length; sIdx++) {
        const sess = parcours[pIdx].sessions[sIdx];
        if (!completedSessions.has(sess.id) && isSessionUnlockedFn(pIdx, sIdx, parcours, completedSessions))
          return { pIdx, sessionId: sess.id, session: sess, parcours: parcours[pIdx] };
      }
    return null;
  }, [completedSessions, parcours]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Vérification déverrouillage session ──────────────────────────────
  const isSessionUnlocked = useCallback((pIdx, sIdx) =>
    isSessionUnlockedFn(pIdx, sIdx, parcours, completedSessions),
    [completedSessions, parcours]);

  // ── Actions de mise à jour (appelées après événements utilisateur) ────
  const markCours = useCallback(id => {
    setCompletedCours(p => { const n = new Set(p); n.add(id); return n; });
    updateAnalyticsOnCours();
    forceRefresh();
  }, [updateAnalyticsOnCours, forceRefresh]);

  const markCoursQuiz = useCallback(id => {
    setCoursQuizDone(p => { const n = new Set(p); n.add(id); return n; });
    forceRefresh();
  }, [forceRefresh]);

  const completeSession = useCallback((sessId, payload) => {
    setSessionQuizDone(p => { const n = new Set(p); n.add(sessId); return n; });
    setCompletedSessions(p => { const n = new Set(p); n.add(sessId); return n; });
    if (payload) updateAnalyticsOnQuiz(payload);
    forceRefresh();
  }, [updateAnalyticsOnQuiz, forceRefresh]);

  const completeFinalQuiz = useCallback((score, pct) => {
    setFinalQuizDone(true);
    setFinalQuizScore({ score, pct });
    forceRefresh();
  }, [forceRefresh]);

  const saveUser = useCallback(u => setUser(prev => ({ ...prev, ...u })), []);

  // ── Données affichage nom / initiales ────────────────────────────────
  const displayName = useMemo(() => {
    if (user.prenom) return `${user.prenom} ${user.nom || ''}`.trim();
    if (user.email) return user.email.split('@')[0];
    return 'Professionnel';
  }, [user]);

  const userInitials = useMemo(() => {
    if (user.prenom && user.nom) return `${user.prenom[0]}${user.nom[0]}`.toUpperCase();
    if (user.prenom) return user.prenom.slice(0, 2).toUpperCase();
    if (user.email) return user.email.slice(0, 2).toUpperCase();
    return 'SC';
  }, [user]);

  return {
    // Profil
    user, userId, saveUser, displayName, userInitials,

    // Données
    parcours, loading, loadError, fetchData,

    // Progression
    completedSessions, completedCours, coursQuizDone, sessionQuizDone,
    finalQuizDone, finalQuizScore, bddRestored,

    // Métriques
    TOTAL_SESSIONS, TOTAL_COURS, xp, progressionPct, allSessionsDone,
    mastery, incompleteSessions, nextSession, refreshTick,

    // Analytics
    analytics, updateAnalyticsOnQuiz, updateAnalyticsOnCours,

    // Actions
    markCours, markCoursQuiz, completeSession, completeFinalQuiz,
    isSessionUnlocked,

    // Setters directs (pour restauration BDD externe)
    setUserId, setUser, setCompletedSessions, setSessionQuizDone,
    setFinalQuizDone, setFinalQuizScore,
  };
}

// ── Fonction pure de déverrouillage (hors hook pour éviter closure stale) ──
function isSessionUnlockedFn(pIdx, sIdx, parcours, completedSessions) {
  if (!parcours[pIdx]) return false;
  if (pIdx === 0 && sIdx === 0) return true;
  if (sIdx === 0) return parcours[pIdx - 1]?.sessions.some(s => completedSessions.has(s.id)) ?? false;
  return completedSessions.has(parcours[pIdx].sessions[sIdx - 1]?.id);
}

export default useDashboardDynamic;
