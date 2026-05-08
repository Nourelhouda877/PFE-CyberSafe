// src/services/RecommendationService.js
// ═══════════════════════════════════════════════════════════════════
// Service HTTP pour les recommandations IA (LLM)
//
// Endpoints :
//   POST /api/recommendations/generate             → payload explicite (existant)
//   POST /api/recommendations/generate-for-level   → trigger niveau [NOUVEAU]
//   GET  /api/recommendations/user/:id             → historique
//   GET  /api/recommendations/user/:id/niveau/:n   → par niveau
// ═══════════════════════════════════════════════════════════════════

import api from '../api/axios';

const RecommendationService = {

  /**
   * [EXISTANT] Génère des recommandations LLM à partir d'un payload explicite.
   * Conservé pour la rétro-compatibilité — signature inchangée.
   *
   * @param {Object} payload
   * @param {number}  payload.userId
   * @param {string}  payload.role       - "ENFANT" | "PRO"
   * @param {string}  payload.level      - "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT"
   * @param {number}  payload.score
   * @param {number}  payload.total
   * @param {number}  [payload.quizAttempt=1]
   * @param {Array}   payload.answers
   * @returns {Promise<Object>}
   */
  generate: async (payload) => {
    const body = {
      userId:      payload.userId,
      role:        payload.role  || 'ENFANT',
      level:       payload.level || 'DEBUTANT',
      score:       payload.score  ?? 0,
      total:       payload.total  ?? payload.answers?.length ?? 0,
      quizAttempt: payload.quizAttempt ?? 1,
      answers:     payload.answers ?? [],
    };
    const res = await api.post('/api/recommendations/generate', body);
    return res.data;
  },

  /**
   * [NOUVEAU] Déclenche la génération consolidée après validation du quiz FINAL
   * d'un niveau. Le backend agrège toutes les UserAnswers du niveau (sessions +
   * quiz final) et appelle Gemini pour enrichir resourcesExplanation.
   *
   * Ne nécessite PAS de passer les réponses depuis le frontend — le backend
   * les récupère directement depuis la base de données.
   *
   * @param {Object} payload
   * @param {number}  payload.userId
   * @param {string}  payload.role        - "ENFANT" | "PROFESSIONNEL" | "PRO"
   * @param {string}  payload.level       - "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT"
   * @param {number}  [payload.quizAttempt=1]
   * @returns {Promise<Object>}  Même structure que generate()
   */
  generateForLevel: async (payload) => {
    const body = {
      userId:      payload.userId,
      role:        payload.role  || 'ENFANT',
      level:       payload.level || 'DEBUTANT',
      quizAttempt: payload.quizAttempt ?? 1,
    };
    const res = await api.post('/api/recommendations/generate-for-level', body);
    return res.data;
  },

  /**
   * Récupère tout l'historique des recommandations LLM d'un user.
   *
   * @param {number} userId
   * @returns {Promise<Array>}
   */
  getByUser: async (userId) => {
    const res = await api.get(`/api/recommendations/user/${userId}`);
    return res.data;
  },

  /**
   * Récupère les recommandations d'un user pour un niveau spécifique.
   *
   * @param {number} userId
   * @param {string} niveau - "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT"
   * @returns {Promise<Array>}
   */
  getByUserAndNiveau: async (userId, niveau) => {
    const res = await api.get(`/api/recommendations/user/${userId}/niveau/${niveau}`);
    return res.data;
  },

  // ── Helper : convertir les réponses de quiz au format attendu ──────────────
  /**
   * Construit le tableau `answers` à partir du format interne des dashboards.
   * Utilisé uniquement si on appelle generate() avec payload explicite.
   */
  buildAnswers: (answersObj, questions) => {
    if (!answersObj || !questions) return [];
    return Object.entries(answersObj).map(([qi, answer]) => {
      const q = questions[parseInt(qi)];
      if (!q) return null;
      const opts = q.options || [];
      const correctOpt  = opts.find(o => o.isCorrect === true);
      const selectedOpt = opts.find(o => o.id === answer.optionId);
      return {
        question:      q.questionText || '',
        userAnswer:    selectedOpt?.optionText || answer.optionId || '',
        correctAnswer: correctOpt?.optionText  || '',
        isCorrect:     Boolean(answer.isCorrect),
        competenceTag: q.competenceTag || q.competenceType || null,
      };
    }).filter(Boolean);
  },
};

export default RecommendationService;
