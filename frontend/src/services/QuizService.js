// src/services/QuizService.js
// CORRIGÉ : utilise l'axios centralisé avec token JWT
// AJOUTÉ  : saveScore() et saveAnswers() pour enregistrer en BDD MySQL

import api from '../api/axios';

// ── Sauvegarde du score en BDD ────────────────────────────────────
// Appelle POST /api/scores → table 'scores' dans basedepfee
export async function saveScore({ userId, quizId, scoreValue, datePassage }) {
  try {
    const body = {
      score: scoreValue,
      datePassage: datePassage || new Date().toISOString(),
      user: { id: userId },
    };
    // quizId est optionnel (les quiz du frontend n'ont pas d'ID BDD pour l'instant)
    if (quizId) body.quiz = { id: quizId };

    const res = await api.post('/api/scores', body);
    console.log('✅ Score enregistré en BDD:', res.data);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur saveScore:', err.response?.data || err.message);
    return null;
  }
}

// ── Sauvegarde des réponses en BDD ───────────────────────────────
// Appelle POST /api/user-answers → table 'user_answers' dans basedepfee
// answers = [{ questionText, selectedOption, isCorrect, competenceType }]
export async function saveAnswers({ userId, answers }) {
  const saved = [];
  for (const ans of answers) {
    try {
      const body = {
        selectedOption: ans.selectedOption,
        isCorrect:      ans.isCorrect,
        competenceType: ans.competenceType || 'general',
        dateAnswered:   new Date().toISOString(),
        user:           { id: userId },
        // question: { id: ans.questionId } // à activer quand les questions viennent de la BDD
      };
      const res = await api.post('/api/user-answers', body);
      saved.push(res.data);
    } catch (err) {
      console.error('❌ Erreur saveAnswer:', err.response?.data || err.message);
    }
  }
  console.log(`✅ ${saved.length}/${answers.length} réponses enregistrées en BDD`);
  return saved;
}

// ── Mise à jour du niveau utilisateur ────────────────────────────
// Appelle POST /api/users/level → met à jour User.niveau en BDD
export async function updateUserLevel(niveauEnum) {
  // niveauEnum = 'DEBUTANT' | 'INTERMEDIAIRE' | 'EXPERT'
  try {
    const res = await api.post('/api/users/level', { niveau: niveauEnum });
    console.log('✅ Niveau mis à jour en BDD:', niveauEnum);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur updateUserLevel:', err.response?.data || err.message);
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
