// src/components/QuizRecommendations.jsx
// Affiche les recommandations après le quiz final avec vidéos YouTube et sources
// Usage: <QuizRecommendations userId={userId} onClose={() => navigate('/dashboard')} />

import { useState, useEffect } from 'react';
import api from '../api/axios';

const STATUS_CONFIG = {
  MAITRISE:   { color: '#10b981', bg: 'rgba(16,185,129,0.12)', label: '✅ Maîtrisé',    bar: '#10b981' },
  EN_PROGRES: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: '📈 En progrès', bar: '#f59e0b' },
  FAIBLE:     { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  label: '⚠️ À renforcer', bar: '#ef4444' },
};

export default function QuizRecommendations({ userId, onClose, profil = 'ENFANT' }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    if (!userId) return;
    api.get(`/api/recommendations/${userId}`)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [userId]);

  const isKid = profil === 'ENFANT';

  const styles = {
    overlay: {
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
      overflowY: 'auto',
    },
    modal: {
      background: isKid
        ? 'linear-gradient(135deg,#fdf4ff,#fef3c7)'
        : 'linear-gradient(135deg,#0f172a,#1e293b)',
      borderRadius: 24,
      width: '100%', maxWidth: 720,
      maxHeight: '90vh', overflowY: 'auto',
      padding: 28,
      border: isKid ? '3px solid rgba(255,255,255,0.8)' : '1px solid rgba(99,102,241,0.3)',
      boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
    },
    title: {
      fontSize: isKid ? '1.6rem' : '1.3rem',
      fontWeight: 900,
      color: isKid ? '#7c3aed' : '#e2e8f0',
      textAlign: 'center',
      marginBottom: 6,
      fontFamily: isKid ? "'Fredoka One', cursive" : 'Inter, sans-serif',
    },
    subtitle: {
      textAlign: 'center', marginBottom: 24,
      color: isKid ? '#6b7280' : '#94a3b8',
      fontSize: '0.9rem',
    },
    scoreBox: {
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 24, marginBottom: 24, flexWrap: 'wrap',
    },
    scoreBadge: (color) => ({
      background: `${color}20`, border: `2px solid ${color}`,
      borderRadius: 16, padding: '12px 20px', textAlign: 'center',
    }),
    sectionTitle: {
      fontSize: '0.85rem', fontWeight: 700,
      color: isKid ? '#7c3aed' : '#6366f1',
      textTransform: 'uppercase', letterSpacing: '0.08em',
      marginBottom: 12, marginTop: 24,
    },
    tagCard: (status) => ({
      background: STATUS_CONFIG[status]?.bg || 'rgba(255,255,255,0.1)',
      borderRadius: 14, padding: '14px 16px', marginBottom: 10,
      border: `1px solid ${STATUS_CONFIG[status]?.color || '#ccc'}44`,
    }),
    progressBar: (pct, color) => ({
      height: 8, borderRadius: 99, overflow: 'hidden',
      background: 'rgba(255,255,255,0.15)', marginTop: 6,
    }),
    progressFill: (pct, color) => ({
      width: `${pct}%`, height: '100%',
      background: color, borderRadius: 99,
      transition: 'width 1s ease',
    }),
    resourceCard: {
      background: isKid ? 'rgba(255,255,255,0.7)' : 'rgba(15,23,42,0.8)',
      border: isKid ? '2px solid rgba(255,255,255,0.9)' : '1px solid rgba(99,102,241,0.25)',
      borderRadius: 16, padding: 16, marginBottom: 14,
    },
    ytThumb: (videoId) => ({
      width: '100%', height: 160, borderRadius: 12, overflow: 'hidden',
      cursor: 'pointer', position: 'relative',
      background: '#000',
    }),
    closeBtn: {
      width: '100%', padding: '14px',
      background: isKid
        ? 'linear-gradient(135deg,#f43f5e,#f97316)'
        : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
      border: 'none', borderRadius: 14, color: '#fff',
      fontSize: '1rem', fontWeight: 800, cursor: 'pointer',
      marginTop: 24,
      fontFamily: isKid ? "'Fredoka One', cursive" : 'Inter, sans-serif',
    },
  };

  if (loading) return (
    <div style={styles.overlay}>
      <div style={{ ...styles.modal, textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: '3rem', marginBottom: 16 }}>⏳</div>
        <div style={{ color: isKid ? '#7c3aed' : '#94a3b8', fontSize: '1rem' }}>
          Analyse de tes résultats...
        </div>
      </div>
    </div>
  );

  if (!data) return null;

  const { avgScore, totalQuizzes, globalMessage, globalEmoji, tagStats = [], weakResources = [] } = data;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: '3rem' }}>{globalEmoji}</div>
        </div>
        <div style={styles.title}>
          {isKid ? '🏆 Ton Bilan Cyber !' : '📊 Bilan de Compétences'}
        </div>
        <div style={styles.subtitle}>{globalMessage}</div>

        {/* Score global */}
        <div style={styles.scoreBox}>
          <div style={styles.scoreBadge('#6366f1')}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#6366f1' }}>{avgScore}%</div>
            <div style={{ fontSize: '0.75rem', color: isKid ? '#6b7280' : '#94a3b8', marginTop: 2 }}>Score moyen</div>
          </div>
          <div style={styles.scoreBadge('#10b981')}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981' }}>{totalQuizzes}</div>
            <div style={{ fontSize: '0.75rem', color: isKid ? '#6b7280' : '#94a3b8', marginTop: 2 }}>Quiz complétés</div>
          </div>
          <div style={styles.scoreBadge('#f59e0b')}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#f59e0b' }}>{tagStats.length}</div>
            <div style={{ fontSize: '0.75rem', color: isKid ? '#6b7280' : '#94a3b8', marginTop: 2 }}>Thèmes évalués</div>
          </div>
        </div>

        {/* Stats par tag */}
        {tagStats.length > 0 && (
          <>
            <div style={styles.sectionTitle}>📈 Tes résultats par thème</div>
            {tagStats.map((t, i) => {
              const cfg = STATUS_CONFIG[t.status] || STATUS_CONFIG.EN_PROGRES;
              return (
                <div key={i} style={styles.tagCard(t.status)}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.2rem' }}>{t.emoji || '🎯'}</span>
                      <span style={{ fontWeight: 700, color: isKid ? '#374151' : '#e2e8f0', fontSize: '0.95rem' }}>
                        {t.label || t.tag}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '0.8rem', color: isKid ? '#6b7280' : '#94a3b8' }}>
                        {t.correct}/{t.total} correctes
                      </span>
                      <span style={{ background: cfg.bg, color: cfg.color, padding: '3px 10px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700 }}>
                        {cfg.label}
                      </span>
                      <span style={{ fontWeight: 900, color: cfg.color, fontSize: '1rem' }}>{t.percentage}%</span>
                    </div>
                  </div>
                  <div style={styles.progressBar(t.percentage, cfg.color)}>
                    <div style={styles.progressFill(t.percentage, cfg.color)} />
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* Ressources pour les points faibles */}
        {weakResources.length > 0 && (
          <>
            <div style={styles.sectionTitle}>
              🎓 {isKid ? 'Apprends en vidéo !' : 'Ressources recommandées'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
              {weakResources.map((r, i) => (
                <div key={i} style={styles.resourceCard}>
                  {/* Titre du thème */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: '1.3rem' }}>{r.emoji}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: isKid ? '#374151' : '#e2e8f0', fontSize: '0.9rem' }}>
                        {r.label || r.tag}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 600 }}>
                        Score : {r.percentage}% — À améliorer
                      </div>
                    </div>
                  </div>

                  {/* Miniature YouTube cliquable */}
                  {r.youtubeId && (
                    activeVideo === r.youtubeId ? (
                      <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 10, aspectRatio: '16/9' }}>
                        <iframe
                          width="100%" height="100%"
                          src={`https://www.youtube.com/embed/${r.youtubeId}?autoplay=1`}
                          title={r.youtubeTitle}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          style={{ display: 'block' }}
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setActiveVideo(r.youtubeId)}
                        style={{ ...styles.ytThumb(r.youtubeId), marginBottom: 10, aspectRatio: '16/9', position: 'relative' }}
                      >
                        <img
                          src={`https://img.youtube.com/vi/${r.youtubeId}/hqdefault.jpg`}
                          alt={r.youtubeTitle}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }}
                        />
                        {/* Play button overlay */}
                        <div style={{
                          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: 'rgba(0,0,0,0.35)', borderRadius: 12,
                        }}>
                          <div style={{
                            width: 52, height: 52, borderRadius: '50%',
                            background: '#ff0000', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 4px 20px rgba(255,0,0,0.5)',
                          }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                              <path d="M8 5v14l11-7z"/>
                            </svg>
                          </div>
                        </div>
                        <div style={{
                          position: 'absolute', bottom: 8, left: 8, right: 8,
                          background: 'rgba(0,0,0,0.7)', borderRadius: 8, padding: '4px 8px',
                          color: '#fff', fontSize: '0.72rem', fontWeight: 600,
                        }}>
                          ▶ {r.youtubeTitle}
                        </div>
                      </div>
                    )
                  )}

                  {/* Conseil rapide */}
                  {r.tip && (
                    <div style={{
                      background: isKid ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.12)',
                      border: '1px solid rgba(99,102,241,0.2)',
                      borderRadius: 10, padding: '8px 12px', marginBottom: 10,
                      fontSize: '0.78rem', color: isKid ? '#4338ca' : '#a5b4fc',
                      fontStyle: 'italic',
                    }}>
                      💡 {r.tip}
                    </div>
                  )}

                  {/* Lien source */}
                  {r.sourceUrl && (
                    <a
                      href={r.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        color: '#6366f1', fontSize: '0.78rem', fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      🔗 En savoir plus → {r.sourceLabel}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Si tout est maîtrisé */}
        {weakResources.length === 0 && tagStats.length > 0 && (
          <div style={{
            textAlign: 'center', padding: '24px 0',
            color: '#10b981', fontSize: '1.1rem', fontWeight: 700,
          }}>
            🌟 Félicitations ! Tu maîtrises tous les thèmes. Passe au niveau supérieur !
          </div>
        )}

        {/* Bouton fermer */}
        <button onClick={onClose} style={styles.closeBtn}>
          {isKid ? '🚀 Aller à mon Dashboard !' : '→ Accéder au Dashboard'}
        </button>

      </div>
    </div>
  );
}