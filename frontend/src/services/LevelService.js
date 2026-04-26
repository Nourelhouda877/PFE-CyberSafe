// src/services/LevelService.js
// Gestion de la persistance du niveau utilisateur (BDD + localStorage)

import api from '../api/axios';

// ── Constantes ────────────────────────────────────────────────────
export const LEVELS = ['DEBUTANT', 'INTERMEDIAIRE', 'EXPERT'];

export const LEVEL_ROUTES = {
  DEBUTANT: '/DashboardProDebutant',
  INTERMEDIAIRE: '/DashboardProIntermediare',
  EXPERT: '/DashboardProExpert',
};

export const LEVEL_LABELS = {
  DEBUTANT: 'Débutant',
  INTERMEDIAIRE: 'Intermédiaire',
  EXPERT: 'Expert',
};

export const LEVEL_EMOJIS = {
  DEBUTANT: '🌱',
  INTERMEDIAIRE: '⚡',
  EXPERT: '🔥',
};

// ── Lecture du niveau depuis le JWT ──────────────────────────────
export function getNiveauFromToken() {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.niveau || null;
  } catch {
    return null;
  }
}

// ── Lecture/écriture niveau local ────────────────────────────────
export function getLocalNiveau() {
  // Priorité : JWT > localStorage
  const fromToken = getNiveauFromToken();
  if (fromToken) return fromToken.toUpperCase();
  const local = localStorage.getItem('userLevel');
  if (local) return local.toUpperCase();
  return 'DEBUTANT';
}

export function setLocalNiveau(niveau) {
  localStorage.setItem('userLevel', niveau.toLowerCase());
}

// ── Mise à jour niveau en BDD ─────────────────────────────────────
export async function updateNiveauInDB(niveau) {
  try {
    const res = await api.post('/api/users/level', { niveau });
    setLocalNiveau(niveau);
    console.log(`✅ Niveau mis à jour en BDD : ${niveau}`);
    return res.data;
  } catch (err) {
    console.error('❌ updateNiveauInDB:', err.response?.data || err.message);
    return null;
  }
}

// ── Progression vers le niveau suivant ───────────────────────────
export async function progressToNextLevel(currentNiveau) {
  const currentIdx = LEVELS.indexOf(currentNiveau.toUpperCase());
  if (currentIdx === -1 || currentIdx >= LEVELS.length - 1) return null;
  const nextNiveau = LEVELS[currentIdx + 1];
  await updateNiveauInDB(nextNiveau);
  return nextNiveau;
}

// ── Récupération du profil utilisateur depuis la BDD ─────────────
export async function fetchUserProfile() {
  try {
    const res = await api.get('/api/users/me');
    return res.data;
  } catch (err) {
    console.error('❌ fetchUserProfile:', err.response?.data || err.message);
    return null;
  }
}

// ── Mise à jour du profil utilisateur en BDD ─────────────────────
export async function updateUserProfile(userId, profileData) {
  try {
    const res = await api.put(`/api/users/${userId}`, profileData);
    console.log('✅ Profil mis à jour en BDD');
    return res.data;
  } catch (err) {
    console.error('❌ updateUserProfile:', err.response?.data || err.message);
    throw err;
  }
}

// ── Enregistrement score quiz de niveau ──────────────────────────
export async function saveNiveauQuizScore({ userId, niveau, score, pct, label }) {
  try {
    const res = await api.post('/api/scores', {
      user: { id: userId },
      score: pct ?? score,
      label: label || `Quiz Final Niveau ${niveau} — Professionnel`,
      datePassage: new Date().toISOString(),
    });
    console.log(`✅ Score quiz niveau ${niveau} enregistré`);
    return res.data;
  } catch (err) {
    console.error('❌ saveNiveauQuizScore:', err.response?.data || err.message);
    return null;
  }
}

// ── Enregistrement réponses quiz ─────────────────────────────────
export async function saveQuizAnswers({ userId, questions, answers, competenceType = 'NIVEAU_FINAL' }) {
  const saved = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const selectedIdx = answers[i];
    const isTimeout = selectedIdx === -1 || selectedIdx === undefined;
    const isCorrect = !isTimeout && selectedIdx === q.a;
    const selectedOptionId = (!isTimeout && selectedIdx >= 0) ? q.optionIds?.[selectedIdx] : null;
    if (!q.id) continue;
    try {
      const res = await api.post('/api/user-answers', {
        user: { id: userId },
        question: { id: q.id },
        selectedOption: selectedOptionId ? String(selectedOptionId) : null,
        isCorrect,
        competenceType,
        dateAnswered: new Date().toISOString(),
      });
      saved.push(res.data);
    } catch { /* continue */ }
  }
  console.log(`✅ ${saved.length}/${questions.length} réponses enregistrées`);
  return saved;
}

// ── Enregistrement réponses quiz de session ──────────────────────
export async function saveSessionQuizAnswers({ userId, questions, answers }) {
  return saveQuizAnswers({ userId, questions, answers, competenceType: 'SESSION_QUIZ' });
}

// ── Enregistrement score session ──────────────────────────────────
export async function saveSessionScore({ userId, sessionId, sessionTitle, score, pct }) {
  try {
    const res = await api.post('/api/scores', {
      user: { id: userId },
      score: pct ?? score,
      label: `Quiz session — ${sessionTitle}`,
      sessionId,
      datePassage: new Date().toISOString(),
    });
    console.log(`✅ Score session "${sessionTitle}" enregistré`);
    return res.data;
  } catch (err) {
    console.error('❌ saveSessionScore:', err.response?.data || err.message);
    return null;
  }
}

// ── Récupération des scores de l'utilisateur ─────────────────────
export async function getUserScores(userId) {
  try {
    const res = await api.get(`/api/scores/user/${userId}`);
    return Array.isArray(res.data) ? res.data : [];
  } catch {
    return [];
  }
}

// ── Inscription à une session ────────────────────────────────────
export async function enrollUserInSession(sessionId) {
  try {
    await api.post(`/api/sessions/${sessionId}/enroll`);
    console.log(`✅ Inscrit à la session ${sessionId}`);
  } catch (err) {
    if (err.response?.status !== 409) {
      console.error('❌ enrollSession:', err.response?.data || err.message);
    }
  }
}

// ── Calcul XP depuis scores ───────────────────────────────────────
export function calcXP(scores) {
  return scores.reduce((total, s) => total + Math.round((s.score / 100) * 150), 0);
}

// ── Niveaux débloqués (basé sur les scores BDD) ───────────────────
export function getUnlockedLevels(scores) {
  const debutantFinal = scores.find(s =>
    s.label?.includes('Quiz Final Niveau DEBUTANT') || s.label?.includes('Quiz Final Niveau Débutant') ||
    s.label?.includes('Niveau Débutant') || s.label?.includes('Niveau DEBUTANT')
  );
  const interFinal = scores.find(s =>
    s.label?.includes('Quiz Final Niveau INTERMEDIAIRE') || s.label?.includes('Quiz Final Niveau Intermédiaire') ||
    s.label?.includes('Niveau Intermédiaire') || s.label?.includes('Niveau INTERMEDIAIRE')
  );

  return {
    DEBUTANT: true, // toujours débloqué
    INTERMEDIAIRE: !!debutantFinal,
    EXPERT: !!interFinal,
  };
}
