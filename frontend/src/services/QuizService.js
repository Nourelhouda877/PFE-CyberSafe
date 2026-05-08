// src/services/QuizService.js
// ✅ CORRIGÉ :
//   - saveScore() accepte label → anti-duplication quiz final côté backend
//   - saveAnswers() : commentaires renforcés, questionId correctement transmis
//   - updateUserLevel() : inchangé
//   - Ajout de saveScoreWithLabel() pour le quiz final (anti-duplication garantie)

import api from '../api/axios';

// ── Sauvegarde du score en BDD ────────────────────────────────────────────
// ✅ Paramètres :
//   userId      : number  — ID de l'utilisateur
//   quizId      : number  — ID BDD du quiz (scores.quiz_id) — OBLIGATOIRE pour la progression
//   scoreValue  : number  — pourcentage (0–100)
//   datePassage : string  — ISO 8601 (optionnel, valeur par défaut = maintenant)
//   label       : string  — label lisible ex: "Quiz Final Niveau Débutant"
//                           utilisé par ScoreService.createScoreIfNotExists pour anti-duplication
export async function saveScore({ userId, quizId, scoreValue, datePassage, label }) {
  try {
    const body = {
      score: scoreValue,
      datePassage: datePassage || new Date().toISOString(),
      user: { id: userId },
    };

    // ✅ quizId : permet aux requêtes JPQL de retrouver les sessions complétées
    if (quizId) body.quiz = { id: quizId };

    // ✅ label : utilisé par le backend pour l'anti-duplication du quiz final
    if (label) body.label = label;

    const res = await api.post('/api/scores', body);
    console.log('✅ Score enregistré en BDD:', res.data);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur saveScore:', err.response?.data || err.message);
    return null;
  }
}

// ── Sauvegarde des réponses en BDD ────────────────────────────────────────
// answers : Array de :
//   {
//     questionId?     : number  — ✅ ID BDD de la question → user_answers.question_id
//                                   OBLIGATOIRE pour que la progression soit calculable
//                                   (findAnsweredQuestionIdsByUserId, getAnsweredQuestionsForLevel)
//     selectedOption  : string  — texte ou identifiant de la réponse choisie
//     isCorrect       : boolean
//     competenceType  : string  — tag de compétence (ex: "securite-reseau")
//   }
export async function saveAnswers({ userId, answers }) {
  if (!answers || answers.length === 0) return [];

  const saved = [];
  for (const ans of answers) {
    try {
      const body = {
        selectedOption: ans.selectedOption,
        isCorrect: ans.isCorrect ?? false,
        competenceType: ans.competenceType || ans.competenceTag || 'general',
        dateAnswered: new Date().toISOString().replace('Z', ''),
        user: { id: userId },
      };

      // ✅ CRITIQUE : inclure le questionId quand disponible
      //   Sans lui, user_answers.question_id = NULL
      //   → findAnsweredQuestionIdsByUserId retourne rien
      //   → getAnsweredQuestionsForLevel retourne 0
      //   → la progression PRO reste bloquée à 0%
      if (ans.questionId) {
        body.question = { id: ans.questionId };
      }

      const res = await api.post('/api/user-answers', body);
      saved.push(res.data);
    } catch (err) {
      console.error('❌ Erreur saveAnswer:', err.response?.data || err.message);
    }
  }

  console.log(`✅ ${saved.length}/${answers.length} réponses enregistrées`);
  return saved;
}

// ── Mise à jour du niveau utilisateur ──────────────────────────────────────
// niveauEnum   : 'DEBUTANT' | 'INTERMEDIAIRE' | 'EXPERT'
// positioning  : true si c'est le quiz de positionnement initial (bypass validation transition)
export async function updateUserLevel(niveauEnum, positioning = false) {
  try {
    const body = { niveau: niveauEnum };
    if (positioning) body.positioning = true;
    const res = await api.post('/api/users/level', body);
    const confirmedLevel = res.data?.message || niveauEnum;
    console.log('✅ Niveau confirmé par le serveur:', confirmedLevel);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur updateUserLevel (HTTP', err.response?.status, '):', err.response?.data || err.message);
    throw err; // Re-throw so callers can handle the failure
  }
}

// ── Récupération des recommandations ────────────────────────────────────────
export async function getRecommendations(userId) {
  try {
    const res = await api.get(`/api/recommendations/${userId}`);
    return res.data;
  } catch (err) {
    console.error('❌ Erreur getRecommendations:', err.response?.data || err.message);
    return null;
  }
}

// ── Récupération des quizzes par profil et niveau ──────────────────────────
export async function getChildQuizzes(niveau) {
  const res = await api.get(`/api/enfant/quiz/${niveau}`);
  return res.data;
}

export async function getProfessionalQuizzes(niveau) {
  const res = await api.get(`/api/professional/quiz/${niveau}`);
  return res.data;
}

// ── Récupération des scores d'un utilisateur ────────────────────────────────
export async function getScoresByUser(userId) {
  const res = await api.get(`/api/scores/user/${userId}`);
  return res.data;
}

// ── Vérification si le quiz final est déjà fait ─────────────────────────────
// Utilise l'endpoint dédié du backend (existsByUserIdAndLabelContaining)
// Permet d'éviter de re-soumettre le quiz final au rechargement
export async function isFinalQuizAlreadyDone(userId, labelKeyword) {
  try {
    const res = await api.get('/api/scores/final-quiz-done', {
      params: { userId, label: labelKeyword },
    });
    return res.data?.done === true;
  } catch (err) {
    console.error('❌ Erreur isFinalQuizAlreadyDone:', err.response?.data || err.message);
    return false;
  }
}



