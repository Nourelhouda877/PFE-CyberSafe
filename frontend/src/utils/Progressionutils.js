/**
 * progressionUtils.js
 * Utilitaires centralisés pour la gestion de la progression.
 * 
 * ARCHITECTURE :
 * - BDD (via /api/progression/{niveau}) = source de vérité pour bonus/finalQuiz/xp
 * - /api/sessions/my = sessions et cours complétés (via Score + UserAnswer)
 * - localStorage = cache local, toujours synchronisé avec la BDD
 */

import api from '../api/axios';

export const STORAGE_KEYS = {
  debutant:      'cyberkids_debutant_progress',
  intermediaire: 'cyberkids_intermediaire_progress',
  expert:        'cyberkids_expert_progress',
};

const NIVEAU_MAP = {
  debutant:      'DEBUTANT',
  intermediaire: 'INTERMEDIAIRE',
  expert:        'EXPERT',
};

// ── Charger depuis localStorage (état initial) ────────────────────
export function loadLocalProgress(levelId) {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEYS[levelId]) || '{}');
    return {
      sessions:       new Set(Array.isArray(d.sessions) ? d.sessions : []),
      courses:        d.courses || {},
      xp:             d.xp || 0,
      bonusCompleted: d.bonusCompleted || {},
      bonusUnlocked:  d.bonusUnlocked || false,
      finalQuizDone:  d.finalQuizDone || false,
      finalQuizScore: d.finalQuizScore || null,
      levelUpUnlocked: d.levelUpUnlocked || false,
    };
  } catch {
    return {
      sessions: new Set(), courses: {}, xp: 0,
      bonusCompleted: {}, bonusUnlocked: false,
      finalQuizDone: false, finalQuizScore: null, levelUpUnlocked: false,
    };
  }
}

// ── Sauvegarder en localStorage ───────────────────────────────────
export function saveLocalProgress(levelId, state) {
  try {
    localStorage.setItem(STORAGE_KEYS[levelId], JSON.stringify({
      sessions:        [...state.sessions],
      courses:         state.courses,
      xp:              state.xp,
      bonusCompleted:  state.bonusCompleted,
      bonusUnlocked:   state.bonusUnlocked,
      finalQuizDone:   state.finalQuizDone,
      finalQuizScore:  state.finalQuizScore,
      levelUpUnlocked: state.levelUpUnlocked,
    }));
  } catch (e) { /* ignore */ }
}

// ── Charger depuis BDD et fusionner avec localStorage ─────────────
// Stratégie : prendre le MAX (local OR bdd), jamais régresser
export async function loadAndMergeProgression(levelId, enrichedSessions) {
  const local = loadLocalProgress(levelId);
  const niveau = NIVEAU_MAP[levelId];
  if (!niveau) return local;

  try {
    // 1. Charger état bonus/finalQuiz depuis /api/progression/{niveau}
    const progRes = await api.get(`/api/progression/${niveau}`);
    const progData = progRes.data || {};

    // Fusionner finalQuizDone (prendre true si l'un des deux est true)
    const finalQuizDone = local.finalQuizDone || Boolean(progData.finalQuizDone);
    const finalQuizScore = local.finalQuizScore || 
      (progData.finalQuizScore ? { score: progData.finalQuizScore, total: progData.finalQuizTotal || 0 } : null);
    const levelUpUnlocked = local.levelUpUnlocked || Boolean(progData.levelUpUnlocked);
    const bonusUnlocked   = local.bonusUnlocked   || Boolean(progData.bonusUnlocked) || finalQuizDone;

    // Fusionner bonusCompleted
    const bonusCompleted = { ...(progData.bonusCompleted || {}), ...local.bonusCompleted };

    // 2. Charger sessions/cours complétés depuis /api/sessions/my
    let sessionsSet = new Set(local.sessions);
    let courses     = { ...local.courses };
    let xp          = local.xp;

    try {
      const myRes = await api.get('/api/sessions/my');
      const myData = myRes.data || {};

      // Mapper les IDs BDD vers des indices (0,1,2...) dans enrichedSessions
      const completedBddIds = myData.completedSessionIds || [];
      if (completedBddIds.length > 0 && enrichedSessions?.length > 0) {
        enrichedSessions.forEach((ses, idx) => {
          if (completedBddIds.includes(ses.id)) {
            sessionsSet.add(idx);
          }
        });
      }

      // Reconstruire la map des cours complétés depuis IDs BDD
      const completedCoursIds = myData.completedCoursIds || [];
      if (completedCoursIds.length > 0 && enrichedSessions?.length > 0) {
        enrichedSessions.forEach(ses => {
          (ses.cours || []).forEach(c => {
            if (completedCoursIds.includes(c.id)) {
              courses[`${ses.id}-${c.id}`] = true;
            }
          });
        });
      }

      // XP depuis BDD (prendre le max entre local et BDD)
      if (myData.xp > xp) xp = myData.xp;

    } catch (e) {
      console.warn('sessions/my non chargé:', e.message);
    }

    const merged = {
      sessions:        sessionsSet,
      courses,
      xp,
      bonusCompleted,
      bonusUnlocked,
      finalQuizDone,
      finalQuizScore,
      levelUpUnlocked,
    };

    // Sauvegarder le state fusionné en localStorage
    saveLocalProgress(levelId, merged);
    return merged;

  } catch (e) {
    console.warn('Chargement progression BDD échoué, utilisation localStorage:', e.message);
    return local;
  }
}

// ── Sauvegarder état en BDD (/api/progression/{niveau}) ───────────
export async function saveProgressionToDB(levelId, state) {
  const niveau = NIVEAU_MAP[levelId];
  if (!niveau) return;
  try {
    await api.post(`/api/progression/${niveau}`, {
      completedSessions: [...state.sessions],
      courses:           state.courses,
      bonusCompleted:    state.bonusCompleted,
      bonusUnlocked:     state.bonusUnlocked,
      xp:                state.xp,
      finalQuizDone:     state.finalQuizDone,
      finalQuizScore:    state.finalQuizScore?.score  || 0,
      finalQuizTotal:    state.finalQuizScore?.total  || 0,
      levelUpUnlocked:   state.levelUpUnlocked,
    });
  } catch (e) {
    console.warn('saveProgressionToDB échoué:', e.message);
  }
}

// ── Pour DashboardAccessPage: lire progression d'un niveau ────────
// Retourne { sessions (count), xp, levelUpUnlocked }
export async function fetchLevelProgress(levelId, totalSessions) {
  const local = loadLocalProgress(levelId);
  const niveau = NIVEAU_MAP[levelId];

  try {
    const res = await api.get(`/api/progression/${niveau}`);
    const d = res.data || {};
    
    // Sessions complétées depuis BDD (indices stockés)
    const sessArr = Array.isArray(d.completedSessions) ? d.completedSessions : [];
    const sessionCount = Math.max(
      sessArr.filter(idx => idx < totalSessions).length,
      [...local.sessions].filter(idx => idx < totalSessions).length
    );

    const xp = Math.max(d.xp || 0, local.xp);
    const finalQuizDone = Boolean(d.finalQuizDone) || local.finalQuizDone;
    const finalQuizScore = d.finalQuizScore || local.finalQuizScore?.score || 0;
    const levelUpUnlocked = Boolean(d.levelUpUnlocked) || local.levelUpUnlocked ||
      (finalQuizDone && finalQuizScore >= Math.ceil((d.finalQuizTotal || 10) * 0.7));

    return { sessions: sessionCount, xp, levelUpUnlocked };
  } catch (e) {
    const sessionCount = [...local.sessions].filter(idx => idx < totalSessions).length;
    return { sessions: sessionCount, xp: local.xp, levelUpUnlocked: local.levelUpUnlocked };
  }
}

// ── Ajouter notification avec déduplication frontend ─────────────
// Évite les appels BDD en double depuis le frontend
const _recentNotifs = {}; // { userId_message: timestamp }

export function shouldCreateNotification(userId, message) {
  const key = `${userId}_${message}`;
  const now = Date.now();
  const last = _recentNotifs[key] || 0;
  if (now - last < 60 * 60 * 1000) return false; // 1h cooldown
  _recentNotifs[key] = now;
  return true;
}