// src/services/QuizService.js
// CORRIGÉ : utilise l'axios centralisé avec token JWT
// AJOUTÉ  : saveScore(), saveAnswers(), getRecommendations()

import api from '../api/axios';

// ── Sauvegarde du score en BDD ────────────────────────────────────
export async function saveScore({ userId, quizId, scoreValue, datePassage }) {
  try {
    const body = {
      score: scoreValue,
      datePassage: datePassage || new Date().toISOString(),
      user: { id: userId },
    };
    if (quizId) body.quiz = { id: quizId };
    const res = await api.post('/api/scores', body);
    console.log('✅ Score enregistré en BDD:', res.data);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur saveScore:', err.response?.data || err.message);
    return null;
  }
}

// ── Sauvegarde des réponses en BDD ────────────────────────────────
// answers = [{ questionId, selectedOption, isCorrect, competenceType }]
export async function saveAnswers({ userId, answers }) {
  const saved = [];
  for (const ans of answers) {
    try {
      const body = {
        selectedOption: ans.selectedOption,
        isCorrect:      ans.isCorrect,
        // ✅ IMPORTANT : utilise competenceType (= competenceTag de la question BDD)
        competenceType: ans.competenceType || ans.competenceTag || 'general',
        dateAnswered:   new Date().toISOString(),
        user:           { id: userId },
      };
      // Si la question vient de la BDD, inclure l'ID
      if (ans.questionId) body.question = { id: ans.questionId };

      const res = await api.post('/api/user-answers', body);
      saved.push(res.data);
    } catch (err) {
      console.error('❌ Erreur saveAnswer:', err.response?.data || err.message);
    }
  }
  console.log(`✅ ${saved.length}/${answers.length} réponses enregistrées`);
  return saved;
}

// ── Mise à jour du niveau utilisateur ────────────────────────────
export async function updateUserLevel(niveauEnum) {
  try {
    const res = await api.post('/api/users/level', { niveau: niveauEnum });
    console.log('✅ Niveau mis à jour en BDD:', niveauEnum);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur updateUserLevel:', err.response?.data || err.message);
    return null;
  }
}

// ── Récupération des recommandations IA ──────────────────────────
export async function getRecommendations(userId) {
  try {
    const res = await api.get(`/api/recommendations/${userId}`);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur getRecommendations:', err.response?.data || err.message);
    return null;
  }
}

// ── Récupération des quizzes par profil et niveau ─────────────────
export async function getChildQuizzes(niveau) {
  const res = await api.get(`/api/enfant/quiz/${niveau}`);
  return res.data;
}

export async function getProfessionalQuizzes(niveau) {
  const res = await api.get(`/api/professional/quiz/${niveau}`);
  return res.data;
}

// ── Récupération des scores utilisateur ──────────────────────────
export async function getScoresByUser(userId) {
  const res = await api.get(`/api/scores/user/${userId}`);
  return res.data;
}