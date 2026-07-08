// src/hooks/useRecommendationOnce.js
// ═══════════════════════════════════════════════════════════════════
// Hook React — Génère une recommandation IA UNE SEULE FOIS par niveau.
//
// Règles métier :
//   1. Génère dès la PREMIÈRE tentative du quiz final (même si score < 70%)
//   2. Si une recommandation existe déjà en BDD → la réafficher SANS régénérer
//   3. La recommandation agrège TOUTES les user_answers du niveau :
//      quiz finaux de sessions + quiz final de niveau (QuizType.FINAL)
//   4. 100% dynamique via l'API Gemini — aucune donnée statique
//   5. Double garde : côté frontend (ref + sessionStorage) ET côté backend
//      (existsByUserIdAndNiveau) pour éliminer toute régénération parasite.
//
// Usage :
//   const { triggerRecommendation, consultRecommendation, recommendations,
//           loading, showModal, closeModal } =
//     useRecommendationOnce({ userId, role, level });
//
//   // Après le quiz final (même si score < 70%) :
//   await triggerRecommendation();
//
//   // Via le bouton "Consulter recommandation" :
//   await consultRecommendation();
// ═══════════════════════════════════════════════════════════════════

import { useState, useCallback, useRef } from 'react';
import api from '../api/axios';

export default function useRecommendationOnce({ userId, role, level }) {
  const [recommendations, setRecommendations] = useState(null);
  const [loading,         setLoading]         = useState(false);
  const [showModal,       setShowModal]        = useState(false);
  const [error,           setError]            = useState(null);

  // Guard en mémoire : empêcher deux appels simultanés dans la même session
  const fetchingRef   = useRef(false);
  // Clé de sessionStorage pour éviter un double-appel en cas de re-rendu
  const sessionKey    = userId && level ? `reco_generated_${userId}_${level}` : null;

  // ─────────────────────────────────────────────────────────────────
  // Logique commune : vérifier BDD d'abord, générer si absent
  // ─────────────────────────────────────────────────────────────────
  const _fetchOrGenerate = useCallback(async () => {
    if (!userId || !role || !level) return;
    if (fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      // ── Étape 1 : vérifier si une recommandation existe déjà en BDD ──
      const existsRes = await api.get(
        `/api/recommendations/user/${userId}/niveau/${level}/exists`
      );
      const { exists, data: existingData } = existsRes.data;

      if (exists && existingData) {
        // FIX : vérifier que les visuels sont suffisants avant de réutiliser le cache
        // Si les visuels sont insuffisants (ex: 2 visuels pour 5 points à renforcer)
        // → supprimer la reco BDD et régénérer
        const savedVisuals   = existingData.visuals   || [];
        const savedWeakPts   = existingData.weakPoints || [];
        const expectedVisuals = Math.min(savedWeakPts.length, 5);

        if (savedVisuals.length < expectedVisuals && expectedVisuals > 0) {
          console.log(`[useRecommendationOnce] Cache invalide : ${savedVisuals.length} visuels pour ${expectedVisuals} points → suppression et régénération`);
          // Supprimer la reco BDD via l'endpoint DELETE
          try {
            await api.delete(`/api/recommendations/user/${userId}/niveau/${level}`);
          } catch (e) {
            console.warn('[useRecommendationOnce] Suppression cache échouée:', e.message);
          }
          // Vider sessionStorage pour forcer régénération
          if (sessionKey) sessionStorage.removeItem(sessionKey);
          // Ne pas return → continuer vers generate-for-level
        } else {
          // Recommandation valide → réafficher sans régénérer
          setRecommendations(existingData);
          setShowModal(true);
          if (sessionKey) sessionStorage.setItem(sessionKey, '1');
          return;
        }
      }

      // ── Étape 2 : garde sessionStorage (évite le double-appel en cas de
      //   re-rendu React entre le check BDD et la fin de la génération) ──
      if (sessionKey && sessionStorage.getItem(sessionKey)) {
        // Un appel est déjà en cours ou a déjà eu lieu dans cet onglet ;
        // on attend un peu puis on relit la BDD.
        await new Promise(r => setTimeout(r, 2000));
        const retryRes = await api.get(
          `/api/recommendations/user/${userId}/niveau/${level}/exists`
        );
        if (retryRes.data?.exists && retryRes.data?.data) {
          setRecommendations(retryRes.data.data);
          setShowModal(true);
          return;
        }
      }

      // Poser le verrou sessionStorage avant d'appeler Gemini
      if (sessionKey) sessionStorage.setItem(sessionKey, '1');

      // ── Étape 3 : générer via generateForLevel ────────────────────
      // Le backend :
      //   a) vérifie existsByUserIdAndNiveau → si déjà en BDD, retourne sans Gemini
      //   b) sinon agrège TOUTES les UserAnswers du niveau et appelle Gemini
      //   c) sauvegarde avec quizAttempt=1 (immuable)
      const res = await api.post('/api/recommendations/generate-for-level', {
        userId,
        role,
        level,
        quizAttempt: 1, // toujours 1, le backend l'impose de toute façon
      });

      setRecommendations(res.data);
      setShowModal(true);

    } catch (err) {
      console.error('[useRecommendationOnce] Erreur:', err.message);
      setError(err.message || 'Erreur lors de la génération');
      setShowModal(true);
      // En cas d'erreur, lever le verrou pour permettre une nouvelle tentative
      if (sessionKey) sessionStorage.removeItem(sessionKey);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [userId, role, level, sessionKey]);

  // ─────────────────────────────────────────────────────────────────
  // triggerRecommendation — appelé après le quiz final du niveau
  // Génère ET sauvegarde en BDD si pas encore fait.
  // Si déjà en BDD, réaffiche sans régénérer.
  // ─────────────────────────────────────────────────────────────────
  const triggerRecommendation = useCallback(async () => {
    await _fetchOrGenerate();
  }, [_fetchOrGenerate]);

  // ─────────────────────────────────────────────────────────────────
  // consultRecommendation — appelé via le bouton "Consulter recommandation"
  // Même logique : BDD d'abord, génère si absent.
  // ─────────────────────────────────────────────────────────────────
  const consultRecommendation = useCallback(async () => {
    await _fetchOrGenerate();
  }, [_fetchOrGenerate]);

  // ─────────────────────────────────────────────────────────────────
  // fetchExisting — consulte uniquement la BDD, sans générer
  // Retourne la recommandation si elle existe, null sinon.
  // ─────────────────────────────────────────────────────────────────
  const fetchExisting = useCallback(async () => {
    if (!userId || !level) return null;
    try {
      const res = await api.get(
        `/api/recommendations/user/${userId}/niveau/${level}/exists`
      );
      const { exists, data } = res.data;
      return exists ? data : null;
    } catch {
      return null;
    }
  }, [userId, level]);

  const closeModal = useCallback(() => {
    setShowModal(false);
  }, []);

  const reset = useCallback(() => {
    setRecommendations(null);
    setShowModal(false);
    setError(null);
    fetchingRef.current = false;
    // Ne pas effacer sessionStorage lors d'un reset UI — la reco existe toujours en BDD
  }, []);

  return {
    recommendations,
    loading,
    showModal,
    error,
    triggerRecommendation,
    consultRecommendation,
    fetchExisting,
    closeModal,
    reset,
  };
}

// ─────────────────────────────────────────────────────────────────
// Helper : construit le tableau answers attendu par /api/recommendations/generate
// à partir des formats internes des dashboards Enfant et Pro.
//
// Format Enfant : answersObj = { 0: { questionId, optionId, isCorrect }, ... }
//                 questions  = [{ id, questionText, options:[{id,optionText,isCorrect}] }]
//
// Format Pro    : answersObj = { 0: selectedIdx, ... }
//                 questions  = [{ questionText, options/choices:[{optionText,isCorrect}] }]
// ─────────────────────────────────────────────────────────────────
export function buildAnswersArray(answersObj, questions) {
  if (!answersObj || !questions || questions.length === 0) return [];

  return questions.map((q, i) => {
    const answer = answersObj[i];

    // ── Format Enfant (objet { questionId, optionId, isCorrect }) ──
    if (answer && typeof answer === 'object' && 'optionId' in answer) {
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
    }

    // ── Format Pro (index numérique) ─────────────────────────────
    const selectedIdx = (answer !== null && answer !== undefined) ? answer : -1;
    const isTimeout   = selectedIdx === -1;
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
  }).filter(Boolean);
}
