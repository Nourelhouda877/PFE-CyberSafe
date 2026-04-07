// src/services/ProgressionService.js
// Service centralisé pour enregistrer TOUTE la progression en BDD MySQL
// Utilisé par DashboardProDebutant, DashboardEnfantDebutant, DashboardAccessPage

import api from '../api/axios';

// ── 1. Enregistrer un score de quiz de session ──────────────────
// Appelé quand l'utilisateur valide le quiz final d'une session
// → enregistre dans la table 'scores'
export async function saveSessionScore({ userId, sessionId, scoreValue, pct }) {
  try {
    const body = {
      score: pct ?? scoreValue,
      datePassage: new Date().toISOString(),
      user: { id: userId },
    };
    if (sessionId) {
      // on associe le score à la session via le quiz de type NORMAL lié à cette session
      // (le backend fera le lien automatiquement si quiz_id est fourni)
    }
    const res = await api.post('/api/scores', body);
    console.log(`✅ Score session enregistré en BDD (${pct}%)`);
    return res.data;
  } catch (err) {
    console.error('❌ saveSessionScore:', err.response?.data || err.message);
    return null;
  }
}

// ── 2. Enregistrer les réponses d'un quiz de session ───────────
// Appelé avec toutes les réponses données par l'utilisateur
// → enregistre dans la table 'user_answers'
export async function saveSessionAnswers({ userId, answers }) {
  const saved = [];
  for (const ans of answers) {
    try {
      const res = await api.post('/api/user-answers', {
        selectedOption: ans.selectedOption,
        isCorrect:      ans.isCorrect,
        competenceType: ans.competenceType || 'session-quiz',
        dateAnswered:   new Date().toISOString(),
        user:           { id: userId },
      });
      saved.push(res.data);
    } catch (err) {
      console.error('❌ saveSessionAnswer:', err.response?.data || err.message);
    }
  }
  console.log(`✅ ${saved.length}/${answers.length} réponses enregistrées en BDD`);
  return saved;
}

// ── 3. Inscrire un utilisateur à une session ────────────────────
// Appelé quand l'utilisateur commence une session (ouvre une session)
// → enregistre dans la table 'user_sessions' (relation ManyToMany User ↔ Session)
// Nécessite le endpoint POST /api/sessions/{sessionId}/enroll
export async function enrollSession({ userId, sessionId }) {
  try {
    // Backend utilise l'utilisateur authentifié (JWT) — pas de body attendu.
    const res = await api.post(`/api/sessions/${sessionId}/enroll`);
    console.log(`✅ Inscrit à la session ${sessionId} en BDD`);
    return res.data;
  } catch (err) {
    // Ne pas bloquer si déjà inscrit (409 Conflict est normal)
    if (err.response?.status === 409) {
      console.log(`ℹ️ Déjà inscrit à la session ${sessionId}`);
      return null;
    }
    console.error('❌ enrollSession:', err.response?.data || err.message);
    return null;
  }
}

// ── 4. Récupérer les sessions de l'utilisateur depuis la BDD ───
// Utilisé au chargement du dashboard pour restaurer la progression
export async function getUserSessions(profil, niveau) {
  try {
    const res = await api.get(`/api/sessions?profil=${profil}&niveau=${niveau}`);
    return res.data; // tableau de SessionDTO
  } catch (err) {
    console.error('❌ getUserSessions:', err.response?.data || err.message);
    return [];
  }
}

// ── 5. Récupérer les cours d'une session depuis la BDD ──────────
export async function getCoursForSession(sessionId) {
  try {
    const res = await api.get(`/api/cours/session/${sessionId}`);
    return res.data;
  } catch (err) {
    console.error('❌ getCoursForSession:', err.response?.data || err.message);
    return [];
  }
}

// ── 6. Récupérer les scores de l'utilisateur depuis la BDD ─────
// Utilisé pour calculer XP et progression réelle
export async function getUserScores(userId) {
  try {
    const res = await api.get(`/api/scores/user/${userId}`);
    return res.data; // tableau de Score
  } catch (err) {
    console.error('❌ getUserScores:', err.response?.data || err.message);
    return [];
  }
}

// ── 7. Mettre à jour le niveau de l'utilisateur ─────────────────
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

// ── 8. Calculer le XP total depuis les scores BDD ──────────────
// score en % → converti en XP (100% = 150 XP, 60% = 90 XP, etc.)
export function calculerXPDepuisScores(scores) {
  return scores.reduce((total, s) => {
    const xpGagne = Math.round((s.score / 100) * 150);
    return total + xpGagne;
  }, 0);
}
