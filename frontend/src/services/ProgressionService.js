// src/services/ProgressionService.js
// ✅ CORRIGÉ :
//   - saveSessionScore() : quizId maintenant inclus dans le body → scores.quiz_id non NULL
//   - saveSessionAnswers() : questionId transmis quand disponible → user_answers.question_id non NULL
//   - enrollSession() : inchangé (correct)
//   - Toutes les autres fonctions : inchangées

import api from '../api/axios';

// ── 1. Enregistrer un score de quiz de session ──────────────────────────────
// ✅ CORRIGÉ : quizId est maintenant inclus dans le body envoyé à l'API
// Paramètres :
//   userId     : number  — ID de l'utilisateur
//   quizId     : number  — ✅ ID BDD du quiz → scores.quiz_id non NULL
//                          OBLIGATOIRE pour que findCompletedSessionIdsByUserId fonctionne
//   sessionId  : number  — ID de session (optionnel, pour référence côté backend)
//   scoreValue : number  — score brut (ex: 7)
//   pct        : number  — pourcentage (0–100), prioritaire sur scoreValue
//   label      : string  — label texte (optionnel, pour anti-duplication quiz final)
export async function saveSessionScore({ userId, quizId, sessionId, scoreValue, pct, label }) {
  try {
    const body = {
      score: pct ?? scoreValue,
      datePassage: new Date().toISOString(),
      user: { id: userId },
    };

    // ✅ CORRECTION PRINCIPALE : quizId maintenant inclus dans le body
    // Sans lui, scores.quiz_id = NULL → findCompletedSessionIdsByUserId retourne [] toujours
    if (quizId) {
      body.quiz = { id: quizId };
    }

    // sessionId conservé pour référence (le backend peut en avoir besoin selon implémentation)
    if (sessionId) {
      body.sessionId = sessionId;
    }

    // label pour anti-duplication du quiz final
    if (label) {
      body.label = label;
    }

    const res = await api.post('/api/scores', body);
    console.log(`✅ Score session enregistré en BDD (${pct ?? scoreValue}%) — quizId: ${quizId ?? 'absent'}`);
    return res.data;
  } catch (err) {
    console.error('❌ saveSessionScore:', err.response?.data || err.message);
    return null;
  }
}

// ── 2. Enregistrer les réponses d'un quiz de session ────────────────────────
// ✅ CORRIGÉ : questionId transmis quand disponible → user_answers.question_id non NULL
// answers : Array de {
//   questionId?    : number  — ✅ ID BDD de la question
//   selectedOption : string  — texte ou identifiant de la réponse choisie
//   isCorrect      : boolean
//   competenceType : string
// }
export async function saveSessionAnswers({ userId, answers }) {
  const saved = [];
  for (const ans of answers) {
    try {
      const body = {
        selectedOption: ans.selectedOption,
        isCorrect: ans.isCorrect,
        competenceType: ans.competenceType || 'session-quiz',
        dateAnswered: new Date().toISOString(),
        user: { id: userId },
      };

      // ✅ Inclure questionId quand disponible
      if (ans.questionId) {
        body.question = { id: ans.questionId };
      }

      const res = await api.post('/api/user-answers', body);
      saved.push(res.data);
    } catch (err) {
      console.error('❌ saveSessionAnswer:', err.response?.data || err.message);
    }
  }
  console.log(`✅ ${saved.length}/${answers.length} réponses enregistrées en BDD`);
  return saved;
}

// ── 3. Inscrire un utilisateur à une session ─────────────────────────────────
// → enregistre dans la table 'user_sessions' (relation ManyToMany User ↔ Session)
// Le backend utilise l'utilisateur authentifié (JWT) — pas de body attendu.
export async function enrollSession({ sessionId }) {
  if (!sessionId) return null;
  try {
    const res = await api.post(`/api/sessions/${sessionId}/enroll`);
    console.log(`✅ Inscrit à la session ${sessionId} en BDD`);
    return res.data;
  } catch (err) {
    // 409 Conflict = déjà inscrit → normal
    if (err.response?.status === 409) {
      console.log(`ℹ️ Déjà inscrit à la session ${sessionId}`);
      return null;
    }
    console.error('❌ enrollSession:', err.response?.data || err.message);
    return null;
  }
}

// ── 4. Récupérer les sessions disponibles depuis la BDD ─────────────────────
export async function getUserSessions(profil, niveau) {
  try {
    const res = await api.get(`/api/sessions?profil=${profil}&niveau=${niveau}`);
    return res.data;
  } catch (err) {
    console.error('❌ getUserSessions:', err.response?.data || err.message);
    return [];
  }
}

// ── 5. Récupérer les cours d'une session depuis la BDD ──────────────────────
export async function getCoursForSession(sessionId) {
  try {
    const res = await api.get(`/api/cours/session/${sessionId}`);
    return res.data;
  } catch (err) {
    console.error('❌ getCoursForSession:', err.response?.data || err.message);
    return [];
  }
}

// ── 6. Récupérer les scores de l'utilisateur depuis la BDD ─────────────────
export async function getUserScores(userId) {
  try {
    const res = await api.get(`/api/scores/user/${userId}`);
    return res.data;
  } catch (err) {
    console.error('❌ getUserScores:', err.response?.data || err.message);
    return [];
  }
}

// ── 7. Mettre à jour le niveau de l'utilisateur ─────────────────────────────
// niveauEnum : 'DEBUTANT' | 'INTERMEDIAIRE' | 'EXPERT'
export async function updateUserNiveau(niveauEnum) {
  try {
    const res = await api.post('/api/users/level', { niveau: niveauEnum });
    console.log(`✅ Niveau mis à jour en BDD : ${niveauEnum}`);
    return res.data;
  } catch (err) {
    console.error('❌ updateUserNiveau:', err.response?.data || err.message);
    return null;
  }
}

// ── 8. Calculer le XP total depuis les scores BDD ───────────────────────────
// score en % → converti en XP (100% = 150 XP, 60% = 90 XP, etc.)
export function calculerXPDepuisScores(scores) {
  return scores.reduce((total, s) => {
    const xpGagne = Math.round((s.score / 100) * 150);
    return total + xpGagne;
  }, 0);
}

// ── 9. Récupérer les IDs de sessions complétées par l'utilisateur ───────────
// Utilise findCompletedSessionIdsByUserId qui filtre sur scores.quiz_id non NULL
// → Ne fonctionne correctement que si saveSessionScore() a bien passé quizId ✅
export async function getCompletedSessionIds(userId) {
  try {
    const res = await api.get(`/api/scores/completed-sessions?userId=${userId}`);
    return res.data || [];
  } catch (err) {
    console.error('❌ getCompletedSessionIds:', err.response?.data || err.message);
    return [];
  }
}

// ── 10. Vérifier si le quiz final a déjà été complété (anti-duplication) ────
export async function isFinalQuizDone(userId, labelKeyword) {
  try {
    const res = await api.get('/api/scores/final-quiz-done', {
      params: { userId, label: labelKeyword },
    });
    return res.data?.done === true;
  } catch (err) {
    console.error('❌ isFinalQuizDone:', err.response?.data || err.message);
    return false;
  }
}
