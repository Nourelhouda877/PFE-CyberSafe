// src/hooks/useAchievements.js
// ══════════════════════════════════════════════════════════════════════════════
// Système d'achievements dynamique : badges, milestones, déblocage automatique
// S'adapte au niveau (Débutant / Intermédiaire / Expert)
// ══════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useMemo, useCallback } from 'react';

// ── Définition de tous les achievements par niveau ───────────────────────────
const ACHIEVEMENTS_BY_LEVEL = {
  DEBUTANT: [
    {
      id: 'first_session',
      title: 'Premier Pas',
      description: 'Complétez votre première session',
      icon: '🚀',
      xp: 50,
      rarity: 'common',
      check: ({ completedSessions }) => completedSessions.size >= 1,
    },
    {
      id: 'first_quiz',
      title: 'Quiz Master I',
      description: 'Validez votre premier quiz de session',
      icon: '📋',
      xp: 30,
      rarity: 'common',
      check: ({ sessionQuizDone }) => sessionQuizDone.size >= 1,
    },
    {
      id: 'half_way',
      title: 'Mi-Parcours',
      description: 'Complétez 50% du parcours Débutant',
      icon: '⚡',
      xp: 75,
      rarity: 'uncommon',
      check: ({ progressionPct }) => progressionPct >= 50,
    },
    {
      id: 'study_streak',
      title: 'Studieux',
      description: 'Consultez 10 cours',
      icon: '📚',
      xp: 40,
      rarity: 'common',
      check: ({ completedCours }) => completedCours.size >= 10,
    },
    {
      id: 'quiz_addict',
      title: 'Accro aux Quiz',
      description: 'Complétez 5 mini-quiz de cours',
      icon: '🎯',
      xp: 60,
      rarity: 'uncommon',
      check: ({ coursQuizDone }) => coursQuizDone.size >= 5,
    },
    {
      id: 'all_sessions',
      title: 'Parcours Complet',
      description: 'Terminez toutes les sessions du niveau',
      icon: '🏅',
      xp: 100,
      rarity: 'rare',
      check: ({ allSessionsDone }) => allSessionsDone,
    },
    {
      id: 'final_quiz_passed',
      title: 'Niveau Débutant Validé',
      description: 'Réussissez le quiz final (≥ 70%)',
      icon: '🏆',
      xp: 200,
      rarity: 'epic',
      check: ({ finalQuizDone, finalQuizScore }) => finalQuizDone && (finalQuizScore?.pct ?? 0) >= 70,
    },
    {
      id: 'perfect_quiz',
      title: 'Perfection',
      description: 'Obtenez 100% à un quiz de session',
      icon: '💎',
      xp: 150,
      rarity: 'epic',
      check: ({ analytics }) => analytics.quizScores.some(q => q.pct === 100),
    },
    {
      id: 'xp_100',
      title: 'Collecteur XP',
      description: 'Accumulez 100 XP',
      icon: '⭐',
      xp: 25,
      rarity: 'common',
      check: ({ xp }) => xp >= 100,
    },
    {
      id: 'xp_300',
      title: 'XP Legend',
      description: 'Accumulez 300 XP',
      icon: '🌟',
      xp: 50,
      rarity: 'uncommon',
      check: ({ xp }) => xp >= 300,
    },
  ],

  INTERMEDIAIRE: [
    {
      id: 'inter_start',
      title: 'Montée en Puissance',
      description: 'Démarrez le niveau Intermédiaire',
      icon: '⚡',
      xp: 50,
      rarity: 'common',
      check: ({ completedSessions }) => completedSessions.size >= 1,
    },
    {
      id: 'inter_half',
      title: 'Guerrier de la Sécurité',
      description: 'Complétez 50% du parcours Intermédiaire',
      icon: '🛡️',
      xp: 100,
      rarity: 'uncommon',
      check: ({ progressionPct }) => progressionPct >= 50,
    },
    {
      id: 'inter_quizzes',
      title: 'Analyste Confirmé',
      description: 'Validez 5 quiz de session',
      icon: '🔍',
      xp: 80,
      rarity: 'uncommon',
      check: ({ sessionQuizDone }) => sessionQuizDone.size >= 5,
    },
    {
      id: 'inter_cours_20',
      title: 'Formateur Assidu',
      description: 'Consultez 20 cours',
      icon: '📖',
      xp: 60,
      rarity: 'common',
      check: ({ completedCours }) => completedCours.size >= 20,
    },
    {
      id: 'inter_avg_75',
      title: 'Excellence',
      description: 'Maintenez une moyenne de 75% aux quiz',
      icon: '🎖️',
      xp: 120,
      rarity: 'rare',
      check: ({ analytics }) => analytics.avgScore >= 75 && analytics.quizScores.length >= 3,
    },
    {
      id: 'inter_all',
      title: 'Parcours Intermédiaire Complet',
      description: 'Terminez toutes les sessions',
      icon: '🏅',
      xp: 150,
      rarity: 'rare',
      check: ({ allSessionsDone }) => allSessionsDone,
    },
    {
      id: 'inter_final',
      title: 'Expert en Devenir',
      description: 'Réussissez le quiz final Intermédiaire',
      icon: '🏆',
      xp: 250,
      rarity: 'epic',
      check: ({ finalQuizDone, finalQuizScore }) => finalQuizDone && (finalQuizScore?.pct ?? 0) >= 70,
    },
    {
      id: 'inter_xp_500',
      title: 'Power User',
      description: 'Accumulez 500 XP',
      icon: '💫',
      xp: 75,
      rarity: 'uncommon',
      check: ({ xp }) => xp >= 500,
    },
  ],

  EXPERT: [
    {
      id: 'expert_start',
      title: 'Élite Cyber',
      description: 'Démarrez le niveau Expert',
      icon: '🔥',
      xp: 75,
      rarity: 'uncommon',
      check: ({ completedSessions }) => completedSessions.size >= 1,
    },
    {
      id: 'expert_half',
      title: 'Chasseur de Menaces',
      description: 'Complétez 50% du parcours Expert',
      icon: '🎯',
      xp: 150,
      rarity: 'rare',
      check: ({ progressionPct }) => progressionPct >= 50,
    },
    {
      id: 'expert_quizzes',
      title: 'Spécialiste Sécurité',
      description: 'Validez 5 quiz de session',
      icon: '🔐',
      xp: 100,
      rarity: 'rare',
      check: ({ sessionQuizDone }) => sessionQuizDone.size >= 5,
    },
    {
      id: 'expert_success',
      title: 'Taux d\'Excellence',
      description: 'Maintenez 80% de réussite sur vos quiz',
      icon: '📊',
      xp: 200,
      rarity: 'epic',
      check: ({ analytics }) => analytics.successRate >= 80 && analytics.quizScores.length >= 3,
    },
    {
      id: 'expert_cours_30',
      title: 'Bibliothèque Vivante',
      description: 'Consultez 30 cours',
      icon: '📚',
      xp: 100,
      rarity: 'rare',
      check: ({ completedCours }) => completedCours.size >= 30,
    },
    {
      id: 'expert_all',
      title: 'Maître Expert',
      description: 'Terminez toutes les sessions Expert',
      icon: '🏅',
      xp: 200,
      rarity: 'epic',
      check: ({ allSessionsDone }) => allSessionsDone,
    },
    {
      id: 'expert_final_90',
      title: 'Gold Finger',
      description: 'Obtenez ≥ 90% au quiz final Expert',
      icon: '🌟',
      xp: 500,
      rarity: 'legendary',
      check: ({ finalQuizDone, finalQuizScore }) => finalQuizDone && (finalQuizScore?.pct ?? 0) >= 90,
    },
    {
      id: 'expert_final',
      title: 'Certifié SafeCyber Expert',
      description: 'Réussissez le quiz final Expert',
      icon: '🏆',
      xp: 350,
      rarity: 'epic',
      check: ({ finalQuizDone, finalQuizScore }) => finalQuizDone && (finalQuizScore?.pct ?? 0) >= 70,
    },
    {
      id: 'expert_xp_1000',
      title: 'Légende',
      description: 'Accumulez 1000 XP',
      icon: '👑',
      xp: 200,
      rarity: 'legendary',
      check: ({ xp }) => xp >= 1000,
    },
  ],
};

const RARITY_CONFIG = {
  common:    { label: 'Commun',    color: '#9ba3b4', bg: 'rgba(155,163,180,0.08)', border: 'rgba(155,163,180,0.2)' },
  uncommon:  { label: 'Peu commun', color: '#34d399', bg: 'rgba(52,211,153,0.08)', border: 'rgba(52,211,153,0.2)' },
  rare:      { label: 'Rare',      color: '#22d3ee', bg: 'rgba(34,211,238,0.08)', border: 'rgba(34,211,238,0.2)' },
  epic:      { label: 'Épique',    color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)' },
  legendary: { label: 'Légendaire', color: '#fbbf24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.3)' },
};

/**
 * Hook système d'achievements.
 *
 * @param {Object} options
 * @param {string} options.niveau            - 'DEBUTANT' | 'INTERMEDIAIRE' | 'EXPERT'
 * @param {Object} options.progressState     - État de progression (completedSessions, xp, etc.)
 */
export function useAchievements({ niveau, progressState }) {
  const definitions = useMemo(() =>
    ACHIEVEMENTS_BY_LEVEL[niveau] || ACHIEVEMENTS_BY_LEVEL.DEBUTANT,
    [niveau]);

  const [newlyUnlocked, setNewlyUnlocked] = useState([]);
  const prevUnlockedRef = useState(() => new Set())[0];

  // ── Calcul dynamique des achievements débloqués ───────────────────────
  const achievements = useMemo(() => {
    return definitions.map(def => {
      const unlocked = def.check(progressState);
      const rarity = RARITY_CONFIG[def.rarity] || RARITY_CONFIG.common;
      return {
        ...def,
        unlocked,
        rarity: { ...rarity, key: def.rarity },
      };
    });
  }, [definitions, progressState]);

  // ── Détection des nouveaux déblocages ────────────────────────────────
  useEffect(() => {
    const currentUnlocked = new Set(achievements.filter(a => a.unlocked).map(a => a.id));
    const newOnes = [...currentUnlocked].filter(id => !prevUnlockedRef.has(id));
    if (newOnes.length > 0) {
      const newAchievements = achievements.filter(a => newOnes.includes(a.id));
      setNewlyUnlocked(newAchievements);
      newOnes.forEach(id => prevUnlockedRef.add(id));
    }
  }, [achievements]); // eslint-disable-line react-hooks/exhaustive-deps

  const clearNewlyUnlocked = useCallback(() => setNewlyUnlocked([]), []);

  // ── Statistiques ──────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total = achievements.length;
    const unlocked = achievements.filter(a => a.unlocked).length;
    const totalXP = achievements.filter(a => a.unlocked).reduce((s, a) => s + a.xp, 0);
    const byRarity = {
      common: achievements.filter(a => a.rarity.key === 'common' && a.unlocked).length,
      uncommon: achievements.filter(a => a.rarity.key === 'uncommon' && a.unlocked).length,
      rare: achievements.filter(a => a.rarity.key === 'rare' && a.unlocked).length,
      epic: achievements.filter(a => a.rarity.key === 'epic' && a.unlocked).length,
      legendary: achievements.filter(a => a.rarity.key === 'legendary' && a.unlocked).length,
    };
    return { total, unlocked, completionPct: Math.round((unlocked / total) * 100), totalXP, byRarity };
  }, [achievements]);

  return {
    achievements,
    unlockedAchievements: useMemo(() => achievements.filter(a => a.unlocked), [achievements]),
    lockedAchievements: useMemo(() => achievements.filter(a => !a.unlocked), [achievements]),
    newlyUnlocked,
    clearNewlyUnlocked,
    stats,
    RARITY_CONFIG,
  };
}

export { RARITY_CONFIG };
export default useAchievements;
