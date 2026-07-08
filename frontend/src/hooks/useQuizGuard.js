// src/hooks/useQuizGuard.js
// ─────────────────────────────────────────────────────────────────
// Hook à ajouter dans FinalLevelQuizView de chaque dashboard quiz final.
// Détecte :
//   1. Changement d'onglet (visibilitychange)
//   2. Sortie de la page (blur sur window)
//   3. Ouverture dans un autre navigateur (beforeunload)
//   4. Ouverture du chatbot (écoute un événement custom)
//
// Dès qu'une violation est détectée → appelle POST /api/users/auto-block
// et redirige vers /login avec un message d'erreur.
// ─────────────────────────────────────────────────────────────────

import { useEffect, useRef, useCallback } from 'react';
import api from '../api/axios';

/**
 * @param {boolean} active   - true seulement quand le quiz est en cours (phase === "quiz")
 * @param {function} onBlock - callback appelé localement avant la redirection
 */
export function useQuizGuard(active, onBlock) {
  const blockedRef  = useRef(false);   // évite les doubles appels
  const activeRef   = useRef(active);
  activeRef.current = active;

  const triggerBlock = useCallback(async (reason) => {
    if (!activeRef.current) return;
    if (blockedRef.current) return;
    blockedRef.current = true;

    // 1. Notifier le composant parent (afficher overlay local)
    onBlock?.(reason);

    // 2. Appeler le backend pour bloquer le compte
    try {
      await api.post('/api/users/auto-block', { reason });
    } catch (err) {
      console.error('[QuizGuard] auto-block error:', err);
    }

    // 3. Forcer la déconnexion et rediriger
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    window.location.href = '/login?blocked=quiz_violation';
  }, [onBlock]);

  useEffect(() => {
    if (!active) return;

    // ── Détection 1 : changement de visibilité (autre onglet) ────
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        triggerBlock('VISIBILITY_HIDDEN');
      }
    };

    // ── Détection 2 : perte de focus de la fenêtre ───────────────
    const onBlur = () => {
      triggerBlock('WINDOW_BLUR');
    };

    // ── Détection 3 : tentative de fermeture / navigation hors page
    const onBeforeUnload = (e) => {
      if (!blockedRef.current) {
        // Bloquer en arrière-plan (best-effort)
        navigator.sendBeacon('/api/users/auto-block',
          JSON.stringify({ reason: 'PAGE_LEAVE' })
        );
        e.preventDefault();
        e.returnValue = '';
      }
    };

    // ── Détection 4 : ouverture du chatbot ───────────────────────
    // CyberBot dispatch un événement custom 'cyberbot:open' quand il s'ouvre
    const onChatbotOpen = () => {
      triggerBlock('CHATBOT_OPEN');
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur',             onBlur);
    window.addEventListener('beforeunload',     onBeforeUnload);
    window.addEventListener('cyberbot:open',    onChatbotOpen);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur',             onBlur);
      window.removeEventListener('beforeunload',     onBeforeUnload);
      window.removeEventListener('cyberbot:open',    onChatbotOpen);
    };
  }, [active, triggerBlock]);
}