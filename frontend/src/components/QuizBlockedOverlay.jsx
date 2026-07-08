// src/components/QuizBlockedOverlay.jsx
// ─────────────────────────────────────────────────────────────────
// Overlay affiché immédiatement quand une violation est détectée
// pendant le quiz final. Bloque tout l'écran, explique la raison,
// et redirige vers /login après 4 secondes.
//
// Avant de déconnecter, sauvegarde la route actuelle dans
// localStorage (clé : redirectAfterUnblock) afin que LoginForm
// puisse y rediriger l'utilisateur une fois débloqué par l'admin.
// ─────────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';

const REASON_LABELS = {
  VISIBILITY_HIDDEN: 'Vous avez changé d\'onglet',
  WINDOW_BLUR:       'Vous avez quitté la fenêtre',
  PAGE_LEAVE:        'Vous avez tenté de quitter la page',
  CHATBOT_OPEN:      'Vous avez ouvert le chatbot',
  QUIZ_VIOLATION:    'Violation détectée',
};

export default function QuizBlockedOverlay({ reason }) {
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    // Mémoriser immédiatement la route du quiz pour la reprise après déblocage.
    // On le fait ici (et non dans le countdown) pour être sûr que c'est enregistré
    // même si l'utilisateur ferme la fenêtre avant la fin du countdown.
    const currentPath = window.location.pathname;
    localStorage.setItem('redirectAfterUnblock', currentPath);

    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(interval);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user');
          window.location.href = '/login?blocked=quiz_violation';
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const label = REASON_LABELS[reason] || 'Violation détectée';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 99999,
      background: 'rgba(0,0,0,0.96)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(12px)',
      animation: 'fadeIn 0.3s ease',
    }}>
      <style>{`
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes shake  {
          0%,100% { transform: translateX(0); }
          20%,60% { transform: translateX(-8px); }
          40%,80% { transform: translateX(8px); }
        }
        @keyframes pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
          50%      { box-shadow: 0 0 0 20px rgba(239,68,68,0); }
        }
      `}</style>

      {/* Icône */}
      <div style={{
        width: 90, height: 90, borderRadius: '50%',
        background: 'rgba(239,68,68,0.12)',
        border: '2px solid rgba(239,68,68,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 44, marginBottom: 28,
        animation: 'pulse 2s ease-in-out infinite',
      }}>
        🚫
      </div>

      {/* Titre */}
      <div style={{
        fontSize: '1.7rem', fontWeight: 700, color: '#ef4444',
        marginBottom: 12, textAlign: 'center',
        animation: 'shake 0.5s ease',
      }}>
        Quiz interrompu
      </div>

      {/* Raison */}
      <div style={{
        fontSize: '1rem', color: '#fca5a5', marginBottom: 8,
        textAlign: 'center', maxWidth: 400,
      }}>
        {label} pendant le quiz final.
      </div>

      {/* Message */}
      <div style={{
        fontSize: '0.85rem', color: '#9ca3af',
        textAlign: 'center', maxWidth: 420, lineHeight: 1.7,
        marginBottom: 36,
      }}>
        Cette action est <strong style={{ color: '#f87171' }}>interdite</strong> pendant le quiz final.
        Votre compte a été <strong style={{ color: '#f87171' }}>suspendu automatiquement</strong>.
        L'administrateur définira la durée de suspension.
      </div>

      {/* Countdown */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 28px', borderRadius: 50,
        background: 'rgba(239,68,68,0.08)',
        border: '1px solid rgba(239,68,68,0.3)',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'rgba(239,68,68,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1rem', fontWeight: 700, color: '#ef4444',
        }}>
          {countdown}
        </div>
        <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
          Redirection vers la page de connexion...
        </span>
      </div>
    </div>
  );
}