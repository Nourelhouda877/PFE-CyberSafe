// src/services/GeminiService.js
// ═══════════════════════════════════════════════════════════════════
// Recommandations IA — l'appel OpenRouter se fait côté backend Java.
// Le frontend envoie les réponses du quiz au backend qui appelle l'IA.
// ═══════════════════════════════════════════════════════════════════

import api from '../api/axios';

// ─────────────────────────────────────────────────────────────────
// Construire les erreurs depuis answersObj + questions du quiz
// ─────────────────────────────────────────────────────────────────
function buildErrors(answersObj, questions) {
  if (!answersObj || !questions) return [];
  return Object.entries(answersObj)
    .map(([qi, answer]) => {
      const q = questions[parseInt(qi)];
      if (!q) return null;
      const opts        = q.options || [];
      const correctOpt  = opts.find(o => o.isCorrect === true);
      const selectedOpt = opts.find(o => String(o.id) === String(answer.optionId));
      return {
        question:      q.questionText || '',
        userAnswer:    selectedOpt?.optionText || String(answer.optionId || '—'),
        correctAnswer: correctOpt?.optionText  || '',
        isCorrect:     Boolean(answer.isCorrect),
        competenceTag: q.competenceTag || q.competenceType || null,
      };
    })
    .filter(r => r !== null && r.isCorrect === false);
}

// ─────────────────────────────────────────────────────────────────
// FONCTION PRINCIPALE
// ─────────────────────────────────────────────────────────────────
const GeminiService = {

  async generateRecommendations(params) {
    const { userId, role, level, score, total, quizAttempt = 1, answersObj, questions } = params;

    // Score parfait → pas d'appel IA nécessaire
    if (score === total) {
      return {
        isPerfectScore: true, hasRecommendations: false,
        score, total, scorePercent: 100, userRole: role, niveau: level,
        message: role === 'ENFANT'
          ? '🌟 Incroyable ! Tu as tout bon ! Tu peux passer au niveau suivant !'
          : 'Félicitations ! Score parfait. Vous pouvez accéder au niveau suivant.',
      };
    }

    const errors = buildErrors(answersObj, questions);
    const pct    = total > 0 ? Math.round((score / total) * 100) : 0;

    try {
      console.log('[AIService] Appel backend → OpenRouter...');

      // Le backend appelle OpenRouter et retourne le résultat
      const response = await api.post('/api/recommendations/generate', {
        userId,
        role,
        level,
        score,
        total,
        quizAttempt: quizAttempt ?? 1,
        answers: errors.map(e => ({
          question:      e.question,
          userAnswer:    e.userAnswer,
          correctAnswer: e.correctAnswer,
          isCorrect:     e.isCorrect,
          competenceTag: e.competenceTag,
        })),
      });

      const data = response.data;
      console.log('[AIService] Réponse backend complète:', JSON.stringify(data).substring(0, 500));

      // Si le backend retourne une erreur IA
      if (data.geminiError || data.error) {
        console.error('[AIService] Backend a retourné une erreur:', data.errorMessage || data.error || data.technicalError);
      }

      console.log('[AIService] ✅ Recommandations reçues du backend');
      return data;

    } catch (err) {
      console.error('[AIService] Erreur backend:', err.message);
      return {
        geminiError: true, hasRecommendations: false,
        score, total, scorePercent: pct, userRole: role, niveau: level,
        errorMessage: role === 'ENFANT'
          ? '😕 Le robot IA est momentanément occupé. Réessaie dans quelques instants !'
          : 'Le service IA est temporairement indisponible. Veuillez réessayer.',
        technicalError: err.message,
      };
    }
  },
};

export default GeminiService;
