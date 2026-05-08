/**
 * ProgressionEventService.js
 * Service centralisé pour synchroniser la progression en temps réel
 * entre ProDashboardCore et ProAccessNiveaux (et tout autre composant).
 *
 * Événements émis :
 *  - cyberpro:session-completed   → { niveau, sessionId, completedCount, totalSessions, pct, xp }
 *  - cyberpro:cours-completed     → { niveau, coursId }
 *  - cyberpro:quiz-session-done   → { niveau, sessionId, score, pct }
 *  - cyberpro:quiz-final-done     → { niveau, score, pct }
 *  - cyberpro:level-completed     → { niveau, score, pct, newToken } (déjà existant)
 *  - cyberpro:progression-update  → { niveau, pct, completedSessions, totalSessions, xp } (résumé)
 */

const ProgressionEventService = {

  /** Émet un événement custom sur window */
  emit(eventName, detail = {}) {
    window.dispatchEvent(new CustomEvent(eventName, { detail }));
  },

  /** Session complétée → met à jour la barre de progression du niveau */
  sessionCompleted({ niveau, sessionId, completedCount, totalSessions, xp }) {
    const pct = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;
    this.emit('cyberpro:session-completed', { niveau, sessionId, completedCount, totalSessions, pct, xp });
    this._emitProgressionUpdate({ niveau, pct, completedSessions: completedCount, totalSessions, xp });
  },

  /** Cours consulté/terminé */
  coursCompleted({ niveau, coursId }) {
    this.emit('cyberpro:cours-completed', { niveau, coursId });
  },

  /** Quiz de session terminé */
  quizSessionDone({ niveau, sessionId, score, pct }) {
    this.emit('cyberpro:quiz-session-done', { niveau, sessionId, score, pct });
  },

  /** Quiz final de niveau terminé */
  quizFinalDone({ niveau, score, pct }) {
    this.emit('cyberpro:quiz-final-done', { niveau, score, pct });
  },

  /** Résumé global de progression (appelé après chaque changement) */
  _emitProgressionUpdate({ niveau, pct, completedSessions, totalSessions, xp }) {
    this.emit('cyberpro:progression-update', { niveau, pct, completedSessions, totalSessions, xp });
  },

  /**
   * Abonnement générique à un événement.
   * Retourne une fonction de désabonnement.
   */
  on(eventName, handler) {
    window.addEventListener(eventName, handler);
    return () => window.removeEventListener(eventName, handler);
  },

  /** Abonnement à toutes les mises à jour de progression */
  onProgressionUpdate(handler) {
    const events = [
      'cyberpro:session-completed',
      'cyberpro:cours-completed',
      'cyberpro:quiz-session-done',
      'cyberpro:quiz-final-done',
      'cyberpro:level-completed',
      'cyberpro:progression-update',
    ];
    const off = events.map(e => this.on(e, handler));
    return () => off.forEach(fn => fn());
  },
};

export default ProgressionEventService;
