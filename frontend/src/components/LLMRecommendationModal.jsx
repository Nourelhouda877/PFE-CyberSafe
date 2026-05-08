// src/components/LLMRecommendationsModal.jsx
// ═══════════════════════════════════════════════════════════════════
// Modal recommandations IA — avec images illustratives par cours
// ═══════════════════════════════════════════════════════════════════

import { useState } from 'react';

const NIVEAU_LABELS = {
  DEBUTANT:      '🌱 Débutant',
  INTERMEDIAIRE: '📗 Intermédiaire',
  EXPERT:        '🏆 Expert',
};

export default function LLMRecommendationsModal({
  data,
  profil = 'ENFANT',
  niveau = 'DEBUTANT',
  onClose,
  onNextLevel,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [openCorr,  setOpenCorr]  = useState(null);
  const [imgErrors, setImgErrors] = useState({});

  const isKid    = profil === 'ENFANT';
  const isPerfect = data?.isPerfectScore || data?.hasRecommendations === false;

  const accent    = isKid ? '#7c3aed' : '#6366f1';
  const bgModal   = isKid
    ? 'linear-gradient(145deg,#fdf4ff,#eff6ff)'
    : 'linear-gradient(145deg,#0f172a,#1e293b)';
  const textMain  = isKid ? '#1e1b4b' : '#e2e8f0';
  const textSub   = isKid ? '#6b7280' : '#94a3b8';
  const cardBg    = isKid ? 'rgba(255,255,255,0.85)' : 'rgba(30,41,59,0.8)';
  const cardBorder= isKid ? 'rgba(124,58,237,0.18)'  : 'rgba(99,102,241,0.25)';

  const S = {
    overlay: {
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(10px)',
      zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, overflowY: 'auto',
    },
    modal: {
      background: bgModal,
      borderRadius: 24,
      width: '100%', maxWidth: 780,
      maxHeight: '92vh', overflowY: 'auto',
      padding: '28px 28px 32px',
      border: `1.5px solid ${cardBorder}`,
      boxShadow: '0 28px 70px rgba(0,0,0,0.45)',
      animation: 'fadeUp 0.3s ease',
    },
    title: {
      fontSize: isKid ? '1.7rem' : '1.35rem',
      fontWeight: 900,
      color: accent,
      fontFamily: isKid ? "'Fredoka One', cursive" : 'Inter, sans-serif',
      marginBottom: 4, textAlign: 'center',
    },
    subtitle: { color: textSub, fontSize: '0.88rem', marginBottom: 12, textAlign: 'center' },
    scoreRow: { display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 },
    badge: (color) => ({
      background: `${color}18`, border: `1.5px solid ${color}55`,
      borderRadius: 14, padding: '10px 18px', textAlign: 'center',
    }),
    tabs: { display: 'flex', gap: 6, marginBottom: 22, flexWrap: 'wrap' },
    tab: (active) => ({
      padding: '8px 18px', borderRadius: 99,
      background: active ? accent : 'transparent',
      border: `1.5px solid ${active ? accent : cardBorder}`,
      color: active ? '#fff' : textSub,
      fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
      transition: 'all 0.2s',
    }),
    card: {
      background: cardBg,
      border: `1.5px solid ${cardBorder}`,
      borderRadius: 16, padding: '14px 16px', marginBottom: 12,
    },
    sectionTitle: {
      fontSize: '0.78rem', fontWeight: 800,
      color: accent, textTransform: 'uppercase', letterSpacing: '0.07em',
      marginBottom: 12,
    },
    pill: (color) => ({
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: `${color}18`, border: `1px solid ${color}44`,
      borderRadius: 99, padding: '3px 10px',
      fontSize: '0.72rem', fontWeight: 700, color,
    }),
    btnPrimary: {
      flex: 1, padding: '14px',
      background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
      border: 'none', borderRadius: 14, color: '#fff',
      fontSize: '0.97rem', fontWeight: 800, cursor: 'pointer',
    },
    btnSecondary: {
      flex: 1, padding: '14px',
      background: 'transparent',
      border: `2px solid ${cardBorder}`,
      borderRadius: 14, color: textSub,
      fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
    },
  };

  // ── Score parfait ───────────────────────────────────────────────
  if (isPerfect) {
    return (
      <div style={S.overlay}>
        <div style={{ ...S.modal, textAlign: 'center', padding: 48 }}>
          <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>🌟</div>
          <div style={S.title}>{isKid ? 'Score Parfait ! Bravo !' : 'Niveau Maîtrisé !'}</div>
          <div style={{ color: textSub, fontSize: '0.95rem', margin: '12px 0 28px' }}>
            {data?.message || (isKid
              ? 'Tu as tout bon ! Tu peux passer au niveau suivant 🚀'
              : 'Félicitations ! Vous pouvez accéder au niveau suivant.')}
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {onNextLevel && <button style={S.btnPrimary} onClick={onNextLevel}>{isKid ? '🚀 Niveau Suivant !' : '→ Niveau suivant'}</button>}
            <button style={S.btnSecondary} onClick={onClose}>Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  const weakPoints   = data?.weakPoints   || [];
  const corrections  = data?.corrections  || [];
  const improvements = data?.improvements || [];
  const resources    = data?.resources    || [];
  const scorePercent = data?.scorePercent ?? 0;
  const scoreColor   = scorePercent >= 70 ? '#10b981' : scorePercent >= 50 ? '#f59e0b' : '#ef4444';

  // ── Image avec fallback ─────────────────────────────────────────
  const CourseImage = ({ src, query, index }) => {
    const hasError = imgErrors[index];
    const fallback = `https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80`;
    return (
      <div style={{
        width: '100%', height: 160, borderRadius: 12, overflow: 'hidden',
        marginBottom: 12, position: 'relative',
        background: isKid ? '#ede9fe' : '#1e293b',
      }}>
        <img
          src={hasError ? fallback : (src || fallback)}
          alt={query || 'cours cybersécurité'}
          onError={() => setImgErrors(p => ({ ...p, [index]: true }))}
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            display: 'block',
          }}
        />
        {/* Overlay dégradé + label */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 100%)',
          padding: '10px 12px',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{ fontSize: '0.95rem' }}>📸</span>
          <span style={{
            color: '#fff', fontSize: '0.72rem', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            {isKid ? 'Illustration du cours' : 'Visuel du concept'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div style={S.overlay}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        .corrcard:hover{filter:brightness(1.04)}
        .img-zoom{transition:transform 0.3s ease}
        .img-zoom:hover{transform:scale(1.03)}
      `}</style>

      <div style={S.modal}>
        {/* ── HEADER ── */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: '2.4rem', marginBottom: 4 }}>{isKid ? '🧠' : '📊'}</div>
          <div style={S.title}>{isKid ? '🏆 Tes Recommandations IA' : 'Analyse & Recommandations IA'}</div>
          <div style={S.subtitle}>
            {NIVEAU_LABELS[niveau]} · {data?.userRole || profil}
            {data?.generatedByLLM ? ' · Généré par IA ✨' : ' · Analyse automatique'}
          </div>
        </div>

        {/* ── SCORE BADGES ── */}
        <div style={S.scoreRow}>
          <div style={S.badge(scoreColor)}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: scoreColor }}>{scorePercent}%</div>
            <div style={{ fontSize: '0.72rem', color: textSub, marginTop: 2 }}>Score</div>
          </div>
          <div style={S.badge('#6366f1')}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#6366f1' }}>{data?.score ?? 0}/{data?.total ?? 0}</div>
            <div style={{ fontSize: '0.72rem', color: textSub, marginTop: 2 }}>Réponses</div>
          </div>
          <div style={S.badge('#ef4444')}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#ef4444' }}>{data?.errorsCount ?? corrections.length}</div>
            <div style={{ fontSize: '0.72rem', color: textSub, marginTop: 2 }}>Erreurs</div>
          </div>
        </div>

        {/* ── ANALYSE GLOBALE ── */}
        {data?.globalAnalysis && (
          <div style={{ ...S.card, background: `${accent}12`, border: `1.5px solid ${accent}33`, marginBottom: 18 }}>
            <div style={S.sectionTitle}>💡 Analyse Globale</div>
            <p style={{ color: textMain, fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
              {data.globalAnalysis}
            </p>
          </div>
        )}

        {/* ── TABS ── */}
        <div style={S.tabs}>
          {[
            { key: 'overview',    label: `📈 Points faibles (${weakPoints.length})` },
            { key: 'corrections', label: `🔧 Cours à revoir (${corrections.length})` },
            { key: 'resources',   label: `📚 Ressources (${resources.length})` },
          ].map(t => (
            <button key={t.key} style={S.tab(activeTab === t.key)} onClick={() => setActiveTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB : OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div>
            {weakPoints.length > 0 && (
              <>
                <div style={S.sectionTitle}>⚠️ Points à renforcer</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
                  {weakPoints.map((wp, i) => (
                    <span key={i} style={S.pill('#ef4444')}>⚠️ {wp}</span>
                  ))}
                </div>
              </>
            )}
            {improvements.length > 0 && (
              <>
                <div style={S.sectionTitle}>🎯 Conseils d'amélioration</div>
                <div style={S.card}>
                  {improvements.map((tip, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 10, alignItems: 'flex-start',
                      padding: '8px 0',
                      borderBottom: i < improvements.length - 1 ? `1px dashed ${cardBorder}` : 'none',
                    }}>
                      <span style={{ color: accent, fontWeight: 800 }}>{i + 1}.</span>
                      <span style={{ color: textMain, fontSize: '0.88rem', lineHeight: 1.5 }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── TAB : CORRECTIONS + IMAGES ── */}
        {activeTab === 'corrections' && (
          <div>
            <div style={S.sectionTitle}>
              🔧 Cours illustrés à revoir
              <span style={{
                marginLeft: 8, fontSize: '0.7rem', fontWeight: 500,
                color: textSub, textTransform: 'none', letterSpacing: 0,
              }}>
                — cliquez sur une question pour voir le cours illustré
              </span>
            </div>
            {corrections.length === 0 && (
              <p style={{ color: textSub, fontSize: '0.88rem' }}>Aucune correction disponible.</p>
            )}
            {corrections.map((c, i) => (
              <div
                key={i}
                className="corrcard"
                style={{ ...S.card, cursor: 'pointer', overflow: 'hidden' }}
                onClick={() => setOpenCorr(openCorr === i ? null : i)}
              >
                {/* En-tête de la correction */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={S.pill('#ef4444')}>❌ Q{i + 1}</span>
                    <span style={{ color: textMain, fontSize: '0.88rem', fontWeight: 700 }}>
                      {c.question?.length > 80 ? c.question.substring(0, 80) + '…' : c.question}
                    </span>
                  </div>
                  <span style={{ color: textSub, fontSize: '0.9rem', flexShrink: 0 }}>
                    {openCorr === i ? '▲' : '▼'}
                  </span>
                </div>

                {/* Corps expandable avec image */}
                {openCorr === i && (
                  <div style={{
                    marginTop: 14, paddingTop: 14,
                    borderTop: `1px dashed ${cardBorder}`,
                  }}>
                    {/* IMAGE ILLUSTRATIVE DU COURS */}
                    <div className="img-zoom">
                      <CourseImage
                        src={c.courseImageUrl}
                        query={c.courseImageQuery || c.courseTitle}
                        index={i}
                      />
                    </div>

                    {/* Titre & description du cours */}
                    {(c.courseTitle || c.courseDescription) && (
                      <div style={{
                        background: `${accent}10`,
                        border: `1px solid ${accent}25`,
                        borderRadius: 10, padding: '10px 14px', marginBottom: 12,
                      }}>
                        {c.courseTitle && (
                          <div style={{ fontWeight: 800, color: accent, fontSize: '0.9rem', marginBottom: 4 }}>
                            📖 {c.courseTitle}
                          </div>
                        )}
                        {c.courseDescription && (
                          <div style={{ color: textSub, fontSize: '0.82rem', lineHeight: 1.5 }}>
                            {c.courseDescription}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Erreur */}
                    <div style={{ marginBottom: 8 }}>
                      <span style={{ ...S.pill('#ef4444'), marginRight: 6 }}>Votre réponse</span>
                      <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>{c.error || c.userAnswer}</span>
                    </div>

                    {/* Bonne réponse */}
                    <div style={{ marginBottom: 10 }}>
                      <span style={{ ...S.pill('#10b981'), marginRight: 6 }}>Bonne réponse</span>
                      <span style={{ color: '#10b981', fontSize: '0.85rem' }}>{c.explanation}</span>
                    </div>

                    {/* Conseil */}
                    {c.tip && (
                      <div style={{
                        background: `${accent}12`, borderRadius: 10,
                        padding: '8px 12px', fontSize: '0.82rem',
                        color: isKid ? '#4338ca' : '#a5b4fc', fontStyle: 'italic',
                      }}>
                        💡 {c.tip}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── TAB : RESOURCES ── */}
        {activeTab === 'resources' && (
          <div>
            <div style={S.sectionTitle}>📚 Ressources recommandées</div>
            {resources.length === 0 && (
              <p style={{ color: textSub, fontSize: '0.88rem' }}>
                Aucune ressource externe générée. Consultez les cours du dashboard.
              </p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 14 }}>
              {resources.map((r, i) => (
                <div key={i} style={S.card}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: '1.4rem' }}>{r.emoji || '📖'}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: textMain, fontSize: '0.88rem' }}>{r.title}</div>
                      <span style={S.pill(r.type === 'video' ? '#ef4444' : r.type === 'cours' ? '#10b981' : '#6366f1')}>
                        {r.type || 'article'}
                      </span>
                    </div>
                  </div>
                  {r.description && (
                    <p style={{ color: textSub, fontSize: '0.78rem', marginBottom: 8, lineHeight: 1.5 }}>
                      {r.description}
                    </p>
                  )}
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer"
                       style={{ color: accent, fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}>
                      🔗 Accéder à la ressource →
                    </a>
                  )}
                </div>
              ))}
            </div>
            {data?.resourcesExplanation && (
              <div style={{ ...S.card, marginTop: 12, background: `${accent}08` }}>
                <span style={{ color: textSub, fontSize: '0.82rem', fontStyle: 'italic' }}>
                  💬 {data.resourcesExplanation}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ── ENCOURAGEMENT ── */}
        {data?.encouragement && (
          <div style={{
            textAlign: 'center', margin: '22px 0 6px',
            padding: '14px 16px',
            background: `${accent}10`, border: `1px solid ${accent}30`,
            borderRadius: 14, color: accent, fontWeight: 800, fontSize: '0.95rem',
          }}>
            {data.encouragement}
          </div>
        )}

        {/* ── ACTIONS ── */}
        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
          {onNextLevel && (
            <button style={S.btnPrimary} onClick={onNextLevel}>
              {isKid ? '🚀 Niveau Suivant !' : '→ Niveau suivant'}
            </button>
          )}
          <button style={S.btnSecondary} onClick={onClose}>
            {isKid ? '🏠 Mon Dashboard' : '→ Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
