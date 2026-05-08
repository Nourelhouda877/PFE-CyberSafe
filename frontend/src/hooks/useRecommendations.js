// src/hooks/useRecommendations.js
// ═══════════════════════════════════════════════════════════════════
// Hook pour générer et consulter les recommandations LLM.
//
// USAGE après quiz final :
//   const { generate, consult, data, history, loading, error } = useRecommendations();
//
//   // Générer (après quiz final) :
//   const result = await generate({
//     userId, role: 'ENFANT', level: 'DEBUTANT',
//     score: 3, total: 5, answers: [...]
//   });
//
//   // Consulter l'historique :
//   await consult(userId);
// ═══════════════════════════════════════════════════════════════════

import { useState, useCallback } from 'react';
import RecommendationService from '../services/RecommendationService';

export default function useRecommendations() {
  const [data,    setData]    = useState(null);   // résultat de generate()
  const [history, setHistory] = useState([]);     // résultat de consult()
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  /** Appelle POST /generate et sauvegarde en BDD (UPDATE ou INSERT) */
  const generate = useCallback(async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const result = await RecommendationService.generate(payload);
      setData(result);
      return result;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Erreur inconnue';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Appelle GET /user/:id pour récupérer l'historique */
  const consult = useCallback(async (userId) => {
    setLoading(true);
    setError(null);
    try {
      const list = await RecommendationService.getByUser(userId);
      setHistory(list);
      return list;
    } catch (err) {
      setError(err.message || 'Erreur lors de la consultation');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /** Appelle GET /user/:id/niveau/:niveau */
  const consultByNiveau = useCallback(async (userId, niveau) => {
    setLoading(true);
    setError(null);
    try {
      const list = await RecommendationService.getByUserAndNiveau(userId, niveau);
      setHistory(list);
      return list;
    } catch (err) {
      setError(err.message || 'Erreur');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setHistory([]);
    setError(null);
  }, []);

  return { data, history, loading, error, generate, consult, consultByNiveau, reset };
}
