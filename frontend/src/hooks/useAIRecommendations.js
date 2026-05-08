// src/hooks/useAIRecommendations.js
// ═══════════════════════════════════════════════════════════════════
// Hook React pour les recommandations IA.
//
// Deux modes :
//   fetchRecommendations(payload)  → POST /generate (payload explicite, existant)
//   fetchForLevel(payload)         → POST /generate-for-level [NOUVEAU]
//                                    Déclenché après quiz FINAL uniquement.
//                                    Pas besoin de passer les réponses.
// ═══════════════════════════════════════════════════════════════════

import { useState, useCallback } from 'react';
import api from '../api/axios';

// ─────────────────────────────────────────────────────────────────
// Helper : construit le tableau answers pour l'API
// à partir du format interne GeneralQuiz (Enfant dashboards)
// answersObj = { "0": { questionId, optionId, isCorrect }, ... }
// ─────────────────────────────────────────────────────────────────
export function buildQuestionResults(answersObj, questions) {
  if (!answersObj || !questions) return [];
  return Object.entries(answersObj).map(([qi, answer]) => {
    const q = questions[parseInt(qi)];
    if (!q) return null;
    const opts = q.options || [];
    const correctOpt  = opts.find(o => o.isCorrect === true);
    const selectedOpt = opts.find(o => o.id === answer.optionId);
    return {
      question:      q.questionText || '',
      userAnswer:    selectedOpt?.optionText || String(answer.optionId || ''),
      correctAnswer: correctOpt?.optionText  || '',
      isCorrect:     Boolean(answer.isCorrect),
      competenceTag: q.competenceTag || q.competenceType || null,
    };
  }).filter(Boolean);
}

// ─────────────────────────────────────────────────────────────────
// Helper : construit le tableau answers pour l'API
// à partir du format interne Pro dashboards
// answersObj = { 0: selectedIdx, 1: selectedIdx, ... }
// ─────────────────────────────────────────────────────────────────
export function buildProQuestionResults(answersObj, questions) {
  if (!answersObj || !questions || questions.length === 0) return [];
  return questions.map((q, i) => {
    const selectedIdx = answersObj[i];
    const isTimeout   = selectedIdx === -1 || selectedIdx === undefined || selectedIdx === null;
    const opts        = q.options || q.choices || [];
    const correctIdx  = opts.findIndex(o => o.isCorrect === true || o.correct === true);
    const isCorrect   = !isTimeout && selectedIdx === correctIdx;
    return {
      question:      q.questionText || q.text || '',
      userAnswer:    isTimeout
        ? '[Temps écoulé]'
        : (opts[selectedIdx]?.optionText || opts[selectedIdx]?.text || String(selectedIdx)),
      correctAnswer: opts[correctIdx]?.optionText || opts[correctIdx]?.text || '',
      isCorrect,
      competenceTag: q.competenceTag || q.competenceType || q.theme || null,
    };
  });
}

// ─────────────────────────────────────────────────────────────────
// Hook principal
// ─────────────────────────────────────────────────────────────────
export default function useAIRecommendations() {
  const [recommendations, setRecommendations] = useState(null);
  const [history,         setHistory]         = useState([]);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState(null);

  // ── [EXISTANT] Générer depuis payload explicite ─────────────────────────
  const fetchRecommendations = useCallback(async (payload) => {
    if (!payload || !payload.questions || payload.questions.length === 0) {
      setRecommendations(null);
      return null;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/api/recommendations/generate', {
        userId:      payload.userId,
        role:        payload.userRole  || payload.role  || 'ENFANT',
        level:       payload.niveau    || payload.level || 'DEBUTANT',
        score:       payload.score     ?? 0,
        total:       payload.total     ?? payload.questions.length,
        quizAttempt: payload.quizAttempt ?? 1,
        answers:     payload.questions,
      });
      setRecommendations(res.data);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Erreur inconnue';
      setError(errorMsg);
      setRecommendations(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── [NOUVEAU] Déclencher après validation du quiz FINAL d'un niveau ────────
  /**
   * Appelle POST /api/recommendations/generate-for-level.
   * Le backend récupère TOUTES les UserAnswers du niveau en base (sessions +
   * quiz final), agrège les erreurs, et appelle Gemini pour enrichir
   * resourcesExplanation.
   *
   * @param {Object} payload
   * @param {number}  payload.userId
   * @param {string}  payload.role        - "ENFANT" | "PROFESSIONNEL" | "PRO"
   * @param {string}  payload.level       - "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT"
   * @param {number}  [payload.quizAttempt=1]
   * @returns {Promise<Object|null>}
   */
  const fetchForLevel = useCallback(async (payload) => {
    if (!payload?.userId || !payload?.role || !payload?.level) {
      setRecommendations(null);
      return null;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/api/recommendations/generate-for-level', {
        userId:      payload.userId,
        role:        payload.role,
        level:       payload.level,
        quizAttempt: payload.quizAttempt ?? 1,
      });
      setRecommendations(res.data);
      return res.data;
    } catch (err) {
      // Fallback silencieux : on ne bloque pas la navigation du dashboard
      const errorMsg = err.response?.data?.error || err.message || 'Erreur inconnue';
      setError(errorMsg);
      setRecommendations(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Consulter l'historique (GET) ────────────────────────────────────────────
  const fetchHistory = useCallback(async (userId, niveau = null) => {
    if (!userId) return [];
    setLoading(true);
    setError(null);
    try {
      const url = niveau
        ? `/api/recommendations/user/${userId}/niveau/${niveau}`
        : `/api/recommendations/user/${userId}`;
      const res = await api.get(url);
      setHistory(res.data || []);
      return res.data || [];
    } catch (err) {
      setError(err.message || 'Erreur lors de la consultation');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setRecommendations(null);
    setHistory([]);
    setError(null);
    setLoading(false);
  }, []);

  return {
    recommendations,
    history,
    loading,
    error,
    fetchRecommendations,  // existant — payload explicite
    fetchForLevel,         // nouveau  — trigger niveau, sans payload réponses
    fetchHistory,
    reset,
  };
}
