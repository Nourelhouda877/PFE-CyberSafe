// src/components/ProDashboard/LevelUpModal.jsx
// Modal de passage au niveau suivant

import { Ic } from './shared';

const LEVEL_INFO = {
  INTERMEDIAIRE: {
    label: 'Intermédiaire',
    emoji: '⚡',
    color: '#a78bfa',
    colorDim: 'rgba(167,139,250,0.1)',
    colorBorder: 'rgba(167,139,250,0.25)',
    route: '/DashboardProIntermediare',
    desc: 'Sécurité réseau, chiffrement, gestion des incidents avancée.',
  },
  EXPERT: {
    label: 'Expert',
    emoji: '🔥',
    color: '#f87171',
    colorDim: 'rgba(248,113,113,0.1)',
    colorBorder: 'rgba(248,113,113,0.25)',
    route: '/DashboardProExpert',
    desc: 'Ethical hacking, forensics, SOC et réponse aux incidents.',
  },
};

export default function LevelUpModal({ nextLevel, score, pct, onContinue, onStay }) {
  const info = LEVEL_INFO[nextLevel];
  if (!info) return null;

  return (
    <div className="modal-bg">
      <div className="level-up-anim" style={{
        width: '100%', maxWidth: 520, background: 'var(--surface)',
        border: `1px solid ${info.colorBorder}`,
        borderRadius: 'var(--r-lg)', overflow: 'hidden',
        boxShadow: `0 32px 80px rgba(0,0,0,.6), 0 0 80px ${info.colorDim}`,
        position: 'relative',
      }}>
        {/* Glow */}
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 200, height: 200,
          borderRadius: '50%', background: info.color, opacity: .15, filter: 'blur(60px)',
          pointerEvents: 'none',
        }} />

        {/* Header */}
        <div style={{
          padding: '32px 32px 24px', textAlign: 'center',
          borderBottom: '1px solid var(--border)', background: info.colorDim,
        }}>
          <div style={{ fontSize: 56, marginBottom: 14 }}>🏆</div>
          <div className="serif" style={{ fontSize: 28, color: 'var(--text)', marginBottom: 8, fontStyle: 'italic' }}>
            Niveau complété !
          </div>
          <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>
            Félicitations ! Vous avez validé ce niveau avec succès.
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 12,
            padding: '6px 16px', borderRadius: 99, background: 'rgba(52,211,153,.1)',
            border: '1px solid rgba(52,211,153,.25)',
          }}>
            {Ic.check('#34d399', 13)}
            <span style={{ fontSize: 13, color: '#34d399', fontWeight: 600 }}>
              Score final : {pct}% ({score} bonnes réponses)
            </span>
          </div>
        </div>

        {/* Next level preview */}
        <div style={{ padding: '24px 32px' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>
              Niveau suivant débloqué
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px',
              borderRadius: 12, background: info.colorDim, border: `1px solid ${info.colorBorder}`,
            }}>
              <div style={{
                width: 52, height: 52, borderRadius: 13, background: `${info.color}18`,
                border: `1px solid ${info.colorBorder}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
              }}>
                {info.emoji}
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: info.color, marginBottom: 4 }}>
                  Niveau {info.label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.5 }}>
                  {info.desc}
                </div>
              </div>
            </div>
          </div>

          <div style={{
            padding: '12px 16px', borderRadius: 9,
            background: 'rgba(251,191,36,.06)', border: '1px solid rgba(251,191,36,.18)',
            fontSize: 12, color: 'var(--text2)', marginBottom: 20,
            display: 'flex', alignItems: 'center', gap: 9,
          }}>
            <span style={{ fontSize: 16 }}>💾</span>
            <span>Votre progression est automatiquement sauvegardée. Vous pouvez continuer plus tard.</span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1, background: info.color }}
              onClick={onContinue}
            >
              {info.emoji} Aller au niveau {info.label} {Ic.arrow()}
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onStay}>
              Rester ici
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
