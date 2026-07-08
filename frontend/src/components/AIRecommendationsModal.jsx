// src/components/AIRecommendationsModal.jsx
// ═══════════════════════════════════════════════════════════════════
// Modal de recommandations IA après chaque quiz (session ou final)
//
// USAGE dans chaque Dashboard (PRO et ENFANT) :
//
//   import AIRecommendationsModal from '../components/AIRecommendationsModal';
//   import useAIRecommendations, { buildQuestionResults } from '../hooks/useAIRecommendations';
//
//   const { recommendations, loading, fetchRecommendations, reset } = useAIRecommendations();
//   const [showRecoModal, setShowRecoModal] = useState(false);
//
//   // Dans le handler de fin de quiz :
//   const handleQuizDone = async (score, total, answersObj) => {
//     // ... logique existante ...
//
//     // Générer les recommandations IA
//     const questionResults = buildQuestionResults(answersObj, questions);
//     await fetchRecommendations({
//       userId, userRole: 'ENFANT', niveau: 'DEBUTANT',
//       quizType: 'SESSION', sessionTitle: activeSession?.title,
//       score, total, questions: questionResults
//     });
//     setShowRecoModal(true);
//   };
//
//   // Dans le JSX :
//   {showRecoModal && (
//     <AIRecommendationsModal
//       recommendations={recommendations}
//       loading={loading}
//       profil="ENFANT"
//       onClose={() => { setShowRecoModal(false); reset(); }}
//       onContinue={() => { setShowRecoModal(false); reset(); continueToNext(); }}
//     />
//   )}
// ═══════════════════════════════════════════════════════════════════

import { useState } from 'react';

// ── Formatage des tags bruts du backend ─────────────────────────────────────
// Transforme "social_engineering" → "Social Eng."
// Transforme "authentification"   → "Auth"
// Transforme "web_security"       → "Web Security"
const TAG_LABELS = {
  social_engineering:  'Social Eng.',
  authentification:    'Auth',
  auth:                'Auth',
  web_security:        'Web Security',
  websecurity:         'Web Security',
  malware:             'Malware',
  virus:               'Virus',
  ransomware:          'Ransomware',
  phishing:            'Phishing',
  email:               'Email',
  password:            'Mot de passe',
  réseau:              'Réseau',
  reseau:              'Réseau',
  firewall:            'Firewall',
  vpn:                 'VPN',
  wifi:                'Wi-Fi',
  cryptographie:       'Crypto',
  chiffrement:         'Chiffrement',
  rgpd:                'RGPD',
  rgpd_pro:            'RGPD Pro',
  confidentialité:     'Confidentialité',
  vie_privee:          'Vie Privée',
  vie_privée:          'Vie Privée',
  sauvegarde:          'Sauvegarde',
  vulnérabilité:       'Vulnérabilité',
  vulnerabilite:       'Vulnérabilité',
  cloud:               'Cloud',
  endpoint:            'Endpoint',
  iot:                 'IoT',
  fondamentaux:        'Fondamentaux',
  cia:                 'CIA',
  navigation:          'Navigation',
  forensics:           'Forensics',
  soc:                 'SOC',
  réglementation:      'Réglementation',
  reglementation:      'Réglementation',
  pentest:             'Pentest',
  offsec:              'OffSec',
  appsec:              'AppSec',
  ia:                  'IA',
  respect:             'Respect',
  iam:                 'IAM',
  injection:           'Injection',
  menaces:             'Menaces',
};

/**
 * Formate un tag brut du backend en libellé lisible.
 * Ex: "social_engineering" → "Social Eng."
 *     "web_security"       → "Web Security"
 */
function formatTag(tag) {
  if (!tag) return '';
  const lower = tag.toLowerCase().trim();
  if (TAG_LABELS[lower]) return TAG_LABELS[lower];
  // Fallback : remplace underscores, met en title case
  return lower
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

const ANIMATION_CSS = `
  @keyframes aiModalIn {
    from { opacity:0; transform:translateY(30px) scale(0.96); }
    to   { opacity:1; transform:translateY(0)    scale(1); }
  }
  @keyframes aiSlideUp {
    from { opacity:0; transform:translateY(16px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes aiPulse {
    0%,100% { transform:scale(1); }
    50%     { transform:scale(1.04); }
  }
  @keyframes aiSpin {
    from { transform:rotate(0deg); }
    to   { transform:rotate(360deg); }
  }
  @keyframes aiShimmer {
    0%   { background-position:-200% center; }
    100% { background-position:200% center; }
  }
  @keyframes aiImageLoad {
    from { opacity:0; transform:scale(0.97); }
    to   { opacity:1; transform:scale(1); }
  }
`;

// ── Thèmes selon le profil ────────────────────────────────────────
const THEMES = {
  ENFANT: {
    bg:        'linear-gradient(135deg,#fdf4ff 0%,#fef3c7 50%,#fce7f3 100%)',
    card:      'rgba(255,255,255,0.92)',
    accent:    '#7c3aed',
    accent2:   '#ec4899',
    text:      '#374151',
    muted:     '#6b7280',
    border:    'rgba(124,58,237,0.2)',
    badgeOk:   { bg:'#d1fae5', color:'#065f46', border:'#6ee7b7' },
    badgeErr:  { bg:'#fee2e2', color:'#991b1b', border:'#fca5a5' },
    badgeTip:  { bg:'#ede9fe', color:'#5b21b6', border:'#c4b5fd' },
    font:      "'Nunito', sans-serif",
    titleFont: "'Fredoka One', cursive",
  },
  PRO: {
    bg:        'linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#0f172a 100%)',
    card:      'rgba(30,41,59,0.95)',
    accent:    '#6366f1',
    accent2:   '#8b5cf6',
    text:      '#e2e8f0',
    muted:     '#94a3b8',
    border:    'rgba(99,102,241,0.25)',
    badgeOk:   { bg:'rgba(16,185,129,0.15)', color:'#34d399', border:'rgba(52,211,153,0.3)' },
    badgeErr:  { bg:'rgba(239,68,68,0.12)',  color:'#f87171', border:'rgba(248,113,113,0.3)' },
    badgeTip:  { bg:'rgba(99,102,241,0.12)', color:'#a5b4fc', border:'rgba(165,180,252,0.3)' },
    font:      "'Inter', system-ui, sans-serif",
    titleFont: "'Inter', system-ui, sans-serif",
  }
};

// ── Composant image visuelle avec fallback ─────────────────────────
function VisualImage({ src, alt, title, style = {} }) {
  const [loaded, setLoaded] = useState(false);
  const [error,  setError]  = useState(false);

  if (error) {
    // Placeholder si l'image PNG n'existe pas encore
    return (
      <div style={{
        width: '100%', minHeight: 180,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'rgba(99,102,241,0.06)',
        borderRadius: 12,
        border: '2px dashed rgba(99,102,241,0.25)',
        color: '#94a3b8',
        fontSize: '0.82rem',
        gap: 8,
        ...style,
      }}>
        <span style={{ fontSize: '2rem' }}>🖼️</span>
        <span style={{ fontStyle: 'italic', textAlign: 'center', padding: '0 16px' }}>
          {title}
          <br />
          <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>Image disponible prochainement</span>
        </span>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {!loaded && (
        <div style={{
          width: '100%', minHeight: 180,
          background: 'rgba(99,102,241,0.06)',
          borderRadius: 12,
          animation: 'aiShimmer 1.5s ease infinite',
          backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)',
          backgroundSize: '200% 100%',
        }} />
      )}
      <img
        src={src}
        alt={alt || title}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        style={{
          width: '100%',
          borderRadius: 12,
          display: loaded ? 'block' : 'none',
          animation: 'aiImageLoad 0.4s ease',
          ...style,
        }}
      />
    </div>
  );
}

// ── Composant principal ───────────────────────────────────────────
export default function AIRecommendationsModal({
  recommendations,
  loading = false,
  profil = 'ENFANT',
  onClose,
  onContinue,
}) {
  const [activeTab, setActiveTab] = useState('analyse');
  const t = THEMES[profil] || THEMES.ENFANT;
  const isKid = profil === 'ENFANT';

  // ── Styles ──────────────────────────────────────────────────────
  const s = {
    overlay: {
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(10px)',
      zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
      overflowY: 'auto',
    },
    modal: {
      background: t.bg,
      borderRadius: 28,
      width: '100%', maxWidth: 780,
      maxHeight: '92vh', overflowY: 'auto',
      padding: 0,
      border: `1px solid ${t.border}`,
      boxShadow: isKid
        ? '0 30px 80px rgba(124,58,237,0.25), 0 0 0 1px rgba(255,255,255,0.3)'
        : '0 30px 80px rgba(0,0,0,0.6)',
      animation: 'aiModalIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
      fontFamily: t.font,
    },
    header: {
      padding: '28px 32px 0',
      position: 'relative',
    },
    closeBtn: {
      position: 'absolute', top: 20, right: 20,
      width: 36, height: 36, borderRadius: '50%',
      border: `1.5px solid ${t.border}`,
      background: isKid ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.08)',
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '1rem', color: t.muted, transition: 'all 0.2s',
    },
    badge: (colors) => ({
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', borderRadius: 99,
      background: colors.bg,
      border: `1.5px solid ${colors.border}`,
      color: colors.color,
      fontSize: '0.78rem', fontWeight: 700,
    }),
    tabBar: {
      display: 'flex', gap: 4,
      padding: '20px 32px 0',
      borderBottom: `1px solid ${t.border}`,
      overflowX: 'auto',
    },
    tab: (active) => ({
      padding: '10px 18px',
      borderRadius: '12px 12px 0 0',
      border: 'none',
      background: active
        ? (isKid ? 'rgba(255,255,255,0.9)' : 'rgba(99,102,241,0.15)')
        : 'transparent',
      color: active ? t.accent : t.muted,
      fontWeight: active ? 800 : 600,
      fontSize: '0.82rem',
      cursor: 'pointer',
      fontFamily: t.font,
      borderBottom: active ? `2px solid ${t.accent}` : '2px solid transparent',
      transition: 'all 0.2s',
      whiteSpace: 'nowrap',
    }),
    content: {
      padding: '24px 32px 32px',
    },
    card: {
      background: t.card,
      borderRadius: 18,
      padding: '18px 20px',
      border: `1px solid ${t.border}`,
      marginBottom: 14,
      animation: 'aiSlideUp 0.35s ease both',
    },
    sectionLabel: {
      fontSize: '0.68rem', fontWeight: 800,
      textTransform: 'uppercase', letterSpacing: '0.1em',
      color: t.accent, marginBottom: 12,
    },
    correctionCard: (i) => ({
      background: t.card,
      borderRadius: 16,
      padding: '16px 18px',
      border: `1px solid ${t.border}`,
      marginBottom: 12,
      animation: `aiSlideUp 0.35s ease ${0.07 * i}s both`,
    }),
    resourceCard: (i) => ({
      display: 'flex', alignItems: 'flex-start', gap: 14,
      background: t.card,
      borderRadius: 16,
      padding: '14px 16px',
      border: `1px solid ${t.border}`,
      marginBottom: 10,
      textDecoration: 'none',
      animation: `aiSlideUp 0.35s ease ${0.08 * i}s both`,
      transition: 'border-color 0.2s',
      cursor: 'pointer',
    }),
    actionBtn: (primary) => ({
      flex: 1, padding: '14px',
      background: primary
        ? `linear-gradient(135deg,${t.accent},${t.accent2})`
        : 'transparent',
      border: primary ? 'none' : `2px solid ${t.border}`,
      borderRadius: 14,
      color: primary ? '#fff' : t.muted,
      fontFamily: t.titleFont,
      fontSize: '1rem', fontWeight: primary ? 800 : 600,
      cursor: 'pointer',
      transition: 'all 0.2s',
      animation: 'aiPulse 2.5s ease-in-out infinite',
    }),
    // ── Styles spécifiques aux visuels ──────────────────────────
    visualCard: (i) => ({
      background: t.card,
      borderRadius: 18,
      padding: '16px',
      border: `1px solid ${t.border}`,
      marginBottom: 16,
      animation: `aiSlideUp 0.35s ease ${0.09 * i}s both`,
    }),
    visualBadge: (type) => ({
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 99,
      background: type === 'mindmap'
        ? (isKid ? '#ede9fe' : 'rgba(99,102,241,0.15)')
        : (isKid ? '#fce7f3' : 'rgba(139,92,246,0.15)'),
      color: type === 'mindmap' ? t.accent : t.accent2,
      border: `1px solid ${type === 'mindmap' ? t.accent : t.accent2}40`,
      fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
    }),
  };

  // ── Écran de chargement ─────────────────────────────────────────
  if (loading) return (
    <>
      <style>{ANIMATION_CSS}</style>
      <div style={s.overlay}>
        <div style={{ ...s.modal, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 280 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', border: `4px solid ${t.border}`, borderTopColor: t.accent, animation: 'aiSpin 0.9s linear infinite', marginBottom: 20 }} />
          <div style={{ fontFamily: t.titleFont, fontSize: isKid ? '1.3rem' : '1.1rem', color: t.accent, marginBottom: 8 }}>
            {isKid ? '🤖 L\'IA analyse tes résultats...' : '🔍 Analyse en cours...'}
          </div>
          <div style={{ fontSize: '0.82rem', color: t.muted }}>
            {isKid ? 'Je prépare tes conseils personnalisés !' : 'Génération des recommandations personnalisées'}
          </div>
        </div>
      </div>
    </>
  );

  // ── Pas de données ──────────────────────────────────────────────
  if (!recommendations) return null;

  // ── Gemini temporairement indisponible ──────────────────────────
  if (recommendations.geminiError) return (
    <>
      <style>{ANIMATION_CSS}</style>
      <div style={s.overlay} onClick={onClose}>
        <div style={{ ...s.modal, textAlign: 'center', padding: '48px 40px' }} onClick={e => e.stopPropagation()}>
          <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🤖</div>
          <div style={{ fontFamily: t.titleFont, fontSize: isKid ? '1.6rem' : '1.3rem', color: t.accent, marginBottom: 12 }}>
            {isKid ? 'Le robot IA est occupé !' : 'Service IA temporairement indisponible'}
          </div>
          <div style={{ fontSize: '0.92rem', color: t.muted, marginBottom: 28, lineHeight: 1.7 }}>
            {recommendations.errorMessage}
          </div>
          <button onClick={onClose} style={{ ...s.actionBtn(true), maxWidth: 240, margin: '0 auto' }}>
            {isKid ? '↩ Retour' : 'Fermer'}
          </button>
        </div>
      </div>
    </>
  );

  // ── Score parfait ───────────────────────────────────────────────
  if (recommendations.isPerfectScore) return (
    <>
      <style>{ANIMATION_CSS}</style>
      <div style={s.overlay}>
        <div style={{ ...s.modal, textAlign: 'center', padding: '48px 40px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 16, animation: 'aiPulse 1.5s ease-in-out infinite' }}>🌟</div>
          <div style={{ fontFamily: t.titleFont, fontSize: isKid ? '2rem' : '1.6rem', color: t.accent, marginBottom: 12 }}>
            {isKid ? 'Score Parfait ! Tu es un génie !' : 'Score parfait — Excellent !'}
          </div>
          <div style={{ fontSize: '0.95rem', color: t.muted, marginBottom: 32, lineHeight: 1.7 }}>
            {recommendations.message}
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={onContinue || onClose} style={s.actionBtn(true)}>
              {isKid ? '🚀 Niveau Suivant !' : '→ Continuer'}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  const {
    corrections = [],
    improvements = [],
    resources = [],
    weakPoints = [],
    resourcesExplanation = '',
    visuals = [],                   // [NOUVEAU]
    visualsExplanation = '',        // [NOUVEAU]
  } = recommendations;

  const tabs = [
    { id: 'analyse',     label: isKid ? '📊 Mon Bilan'       : '📊 Analyse',        show: true },
    { id: 'corrections', label: isKid ? '💡 Mes Erreurs'     : '💡 Corrections',    show: corrections.length > 0 },
    { id: 'conseils',    label: isKid ? '🚀 Mes Conseils'    : '🎯 Conseils',       show: improvements.length > 0 },
    { id: 'visuels',     label: isKid ? '🖼️ Mes Images'     : '🗺️ Visuels',       show: visuals.length > 0 },  // [NOUVEAU]
    { id: 'ressources',  label: isKid ? '📚 Pour Apprendre'  : '📚 Ressources',     show: resources.length > 0 },
  ].filter(t => t.show);

  const scorePercent = recommendations.scorePercent ?? 0;
  const scoreColor = scorePercent >= 70 ? '#10b981' : scorePercent >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <>
      <style>{ANIMATION_CSS}</style>
      <div style={s.overlay} onClick={onClose}>
        <div style={s.modal} onClick={e => e.stopPropagation()}>

          {/* ── Header ── */}
          <div style={s.header}>
            <button onClick={onClose} style={s.closeBtn}>✕</button>

            {/* Score badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              {/* Cercle score */}
              <div style={{
                width: 72, height: 72, borderRadius: '50%', flexShrink: 0,
                background: `conic-gradient(${scoreColor} ${scorePercent * 3.6}deg, ${isKid ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'} 0deg)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative',
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%',
                  background: isKid ? '#fff' : '#1e293b',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column',
                }}>
                  <span style={{ fontFamily: t.titleFont, fontSize: '1.1rem', color: scoreColor, lineHeight: 1 }}>{scorePercent}%</span>
                  <span style={{ fontSize: '0.55rem', color: t.muted }}>score</span>
                </div>
              </div>

              <div>
                <div style={{ fontFamily: t.titleFont, fontSize: isKid ? '1.5rem' : '1.25rem', color: t.text, marginBottom: 6 }}>
                  {isKid ? '🤖 Tes Recommandations IA !' : '🧠 Recommandations personnalisées'}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={s.badge(scorePercent >= 70 ? t.badgeOk : t.badgeErr)}>
                    {recommendations.score}/{recommendations.total} bonnes réponses
                  </span>
                  {recommendations.errorsCount > 0 && (
                    <span style={s.badge(t.badgeErr)}>
                      {recommendations.errorsCount} erreur{recommendations.errorsCount > 1 ? 's' : ''} détectée{recommendations.errorsCount > 1 ? 's' : ''}
                    </span>
                  )}
                  {recommendations.generatedByLLM && (
                    <span style={s.badge(t.badgeTip)}>✨ Générées par IA</span>
                  )}
                  {visuals.length > 0 && (
                    <span style={s.badge({ bg: isKid ? '#fce7f3' : 'rgba(139,92,246,0.12)', color: t.accent2, border: `${t.accent2}40` })}>
                      🖼️ {visuals.length} visuel{visuals.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div style={s.tabBar}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={s.tab(activeTab === tab.id)}
              >{tab.label}</button>
            ))}
          </div>

          {/* ── Contenu ── */}
          <div style={s.content}>

            {/* ──── Onglet Analyse ──── */}
            {activeTab === 'analyse' && (
              <div>
                {/* Analyse globale */}
                {recommendations.globalAnalysis && (
                  <div style={{ ...s.card, borderLeft: `4px solid ${t.accent}` }}>
                    <div style={s.sectionLabel}>🔍 Analyse générale</div>
                    <p style={{ fontSize: '0.9rem', color: t.text, lineHeight: 1.8, margin: 0 }}>
                      {recommendations.globalAnalysis}
                    </p>
                  </div>
                )}

                {/* Points faibles */}
                {weakPoints.length > 0 && (
                  <div style={s.card}>
                    <div style={s.sectionLabel}>⚠️ Points à renforcer</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {weakPoints.map((pt, i) => (
                        <span key={i} style={{
                          padding: '6px 14px', borderRadius: 99,
                          background: t.badgeErr.bg,
                          border: `1.5px solid ${t.badgeErr.border}`,
                          color: t.badgeErr.color,
                          fontSize: '0.8rem', fontWeight: 700,
                        }}>⚠️ {formatTag(pt)}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Encouragement */}
                {recommendations.encouragement && (
                  <div style={{ ...s.card, background: `linear-gradient(135deg,${t.accent}18,${t.accent2}12)`, border: `1.5px solid ${t.accent}30` }}>
                    <p style={{ fontSize: isKid ? '1rem' : '0.92rem', color: t.text, lineHeight: 1.7, margin: 0, fontWeight: 600 }}>
                      {recommendations.encouragement}
                    </p>
                  </div>
                )}

                {/* Aperçu visuels dans l'analyse [NOUVEAU] */}
                {visuals.length > 0 && (
                  <div style={{ ...s.card, borderLeft: `4px solid ${t.accent2}` }}>
                    <div style={s.sectionLabel}>
                      {isKid ? '🖼️ Des images pour t\'aider' : '🗺️ Supports visuels disponibles'}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: t.muted, margin: '0 0 12px' }}>
                      {isKid
                        ? `${visuals.length} image${visuals.length > 1 ? 's' : ''} sélectionnée${visuals.length > 1 ? 's' : ''} pour tes compétences à améliorer.`
                        : `${visuals.length} support${visuals.length > 1 ? 's' : ''} visuel${visuals.length > 1 ? 's' : ''} adapté${visuals.length > 1 ? 's' : ''} à vos lacunes identifiées.`
                      }
                    </p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {visuals.map((v, i) => (
                        <span key={i} style={s.visualBadge(v.type)}>
                          {v.type === 'mindmap' ? '🗺️ Mind Map' : '🖼️ Infographie'} — {formatTag(v.tag)}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => setActiveTab('visuels')}
                      style={{
                        marginTop: 12, padding: '8px 18px', borderRadius: 10,
                        background: `linear-gradient(135deg,${t.accent},${t.accent2})`,
                        border: 'none', color: '#fff',
                        fontFamily: t.font, fontSize: '0.82rem', fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {isKid ? '👉 Voir mes images' : '→ Accéder aux visuels'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ──── Onglet Corrections ──── */}
            {activeTab === 'corrections' && (
              <div>
                {corrections.map((c, i) => (
                  <div key={i} style={s.correctionCard(i)}>
                    {/* Question */}
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                      Question {i + 1}
                    </div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: t.text, marginBottom: 12 }}>
                      {c.question}
                    </div>

                    {/* Erreur */}
                    <div style={{ display: 'flex', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 160, padding: '10px 14px', borderRadius: 12, background: t.badgeErr.bg, border: `1.5px solid ${t.badgeErr.border}` }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: t.badgeErr.color, marginBottom: 4, textTransform: 'uppercase' }}>❌ Ta réponse</div>
                        <div style={{ fontSize: '0.85rem', color: t.badgeErr.color, fontWeight: 600 }}>{c.error}</div>
                      </div>
                    </div>

                    {/* Explication */}
                    {c.explanation && (
                      <div style={{ padding: '12px 14px', borderRadius: 12, background: t.badgeOk.bg, border: `1.5px solid ${t.badgeOk.border}`, marginBottom: 10 }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: t.badgeOk.color, marginBottom: 4, textTransform: 'uppercase' }}>✅ Explication</div>
                        <div style={{ fontSize: '0.87rem', color: t.text, lineHeight: 1.7 }}>{c.explanation}</div>
                      </div>
                    )}

                    {/* Conseil rapide */}
                    {c.tip && (
                      <div style={{ padding: '10px 14px', borderRadius: 12, background: t.badgeTip.bg, border: `1.5px solid ${t.badgeTip.border}` }}>
                        <div style={{ fontSize: '0.82rem', color: t.badgeTip.color, fontStyle: 'italic' }}>💡 {c.tip}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ──── Onglet Conseils ──── */}
            {activeTab === 'conseils' && (
              <div>
                <div style={s.card}>
                  <div style={s.sectionLabel}>🎯 Conseils d'amélioration</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {improvements.map((tip, i) => (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'flex-start', gap: 12,
                        padding: '12px 14px', borderRadius: 12,
                        background: isKid ? `rgba(124,58,237,${0.04 + i * 0.02})` : `rgba(99,102,241,${0.06 + i * 0.02})`,
                        border: `1px solid ${t.border}`,
                        animation: `aiSlideUp 0.35s ease ${0.08 * i}s both`,
                      }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                          background: `linear-gradient(135deg,${t.accent},${t.accent2})`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontFamily: t.titleFont, fontSize: '0.8rem',
                        }}>{i + 1}</div>
                        <div style={{ fontSize: '0.88rem', color: t.text, lineHeight: 1.7, flex: 1 }}>{tip}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ──── Onglet Visuels [NOUVEAU] ──── */}
            {activeTab === 'visuels' && (
              <div>
                {/* Explication */}
                {visualsExplanation && (
                  <div style={{ ...s.card, borderLeft: `4px solid ${t.accent2}` }}>
                    <div style={s.sectionLabel}>
                      {isKid ? '💬 Pourquoi ces images ?' : '💬 À propos de ces visuels'}
                    </div>
                    <p style={{ fontSize: '0.9rem', color: t.text, lineHeight: 1.7, margin: 0 }}>
                      {visualsExplanation}
                    </p>
                  </div>
                )}

                {/* Section infographies */}
                {visuals.filter(v => v.type === 'image').length > 0 && (
                  <div style={{ marginBottom: 24 }}>
                    {/* N'afficher le titre "Infographies" que s'il y a aussi des mindmaps */}
                    {visuals.filter(v => v.type === 'mindmap').length > 0 && (
                      <div style={s.sectionLabel}>
                        {isKid ? '🖼️ Infographies' : '🖼️ Infographies explicatives'}
                      </div>
                    )}
                    {visuals.filter(v => v.type === 'image').map((v, i) => (
                      <div key={i} style={s.visualCard(i)}>
                        {/* En-tête de la carte */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                          <span style={{ fontSize: '1.5rem' }}>{v.emoji}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, color: t.text, fontSize: '0.92rem' }}>{v.title}</div>
                            {v.description && (
                              <div style={{ fontSize: '0.75rem', color: t.muted, marginTop: 2 }}>{v.description}</div>
                            )}
                          </div>
                          <span style={s.visualBadge('image')}>🖼️ Infographie</span>
                        </div>

                        {/* Image avec fallback */}
                        <VisualImage
                          src={v.src}
                          alt={v.alt || v.title}
                          title={v.title}
                        />

                        {/* Tag compétence */}
                        <div style={{ marginTop: 10 }}>
                          <span style={{
                            padding: '2px 10px', borderRadius: 99,
                            background: t.badgeTip.bg,
                            color: t.badgeTip.color,
                            border: `1px solid ${t.badgeTip.border}`,
                            fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
                          }}>
                            🏷️ {formatTag(v.tag)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Section mind maps (pros uniquement) */}
                {visuals.filter(v => v.type === 'mindmap').length > 0 && (
                  <div>
                    <div style={s.sectionLabel}>🗺️ Cartes mentales</div>
                    {visuals.filter(v => v.type === 'mindmap').map((v, i) => (
                      <div key={i} style={s.visualCard(visuals.filter(x => x.type === 'image').length + i)}>
                        {/* En-tête */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                          <span style={{ fontSize: '1.5rem' }}>{v.emoji}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, color: t.text, fontSize: '0.92rem' }}>{v.title}</div>
                            {v.description && (
                              <div style={{ fontSize: '0.75rem', color: t.muted, marginTop: 2 }}>{v.description}</div>
                            )}
                          </div>
                          <span style={s.visualBadge('mindmap')}>🗺️ Mind Map</span>
                        </div>

                        {/* Image mind map */}
                        <VisualImage
                          src={v.src}
                          alt={v.alt || v.title}
                          title={v.title}
                        />

                        <div style={{ marginTop: 10 }}>
                          <span style={{
                            padding: '2px 10px', borderRadius: 99,
                            background: t.badgeTip.bg,
                            color: t.badgeTip.color,
                            border: `1px solid ${t.badgeTip.border}`,
                            fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
                          }}>
                            🏷️ {formatTag(v.tag)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message si aucun visuel */}
                {visuals.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '32px 0', color: t.muted }}>
                    {isKid
                      ? 'Pas d\'images disponibles pour le moment. 😊'
                      : 'Aucun support visuel disponible pour ces compétences.'
                    }
                  </div>
                )}
              </div>
            )}

            {/* ──── Onglet Ressources ──── */}
            {activeTab === 'ressources' && (
              <div>
                {resources.length === 0 && !resourcesExplanation ? (
                  <div style={{ textAlign: 'center', padding: '32px 0', color: t.muted }}>
                    Aucune ressource disponible pour le moment.
                  </div>
                ) : (
                  <>
                    {resourcesExplanation && (
                      <div style={{ ...s.card, borderLeft: `4px solid ${t.accent}`, marginBottom: 16 }}>
                        <div style={s.sectionLabel}>
                          {isKid ? '💬 Pourquoi ces ressources ?' : '💬 Explication des ressources'}
                        </div>
                        <p style={{ fontSize: '0.9rem', color: t.text, lineHeight: 1.7, margin: 0 }}>
                          {resourcesExplanation}
                        </p>
                      </div>
                    )}

                    {/* Vidéos YouTube en embed */}
                    {resources.filter(r => r.type === 'video' && r.videoId).length > 0 && (
                      <div style={{ marginBottom: 20 }}>
                        <div style={s.sectionLabel}>🎬 {isKid ? 'Vidéos pour apprendre' : 'Vidéos explicatives'}</div>
                        {resources.filter(r => r.type === 'video' && r.videoId).map((r, i) => (
                          <div key={i} style={{ ...s.card, padding: 0, overflow: 'hidden', marginBottom: 16, animation: `aiSlideUp 0.35s ease ${0.08 * i}s both` }}>
                            {/* Embed YouTube */}
                            <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', borderRadius: '18px 18px 0 0', overflow: 'hidden' }}>
                              <iframe
                                src={`https://www.youtube.com/embed/${r.videoId}?rel=0&modestbranding=1`}
                                title={r.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                              />
                            </div>
                            {/* Info sous la vidéo */}
                            <div style={{ padding: '14px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                                <span style={{ fontSize: '1.3rem' }}>{r.emoji || '🎬'}</span>
                                <div style={{ fontWeight: 700, color: t.text, fontSize: '0.92rem' }}>{r.title}</div>
                                <span style={{
                                  marginLeft: 'auto', padding: '2px 8px', borderRadius: 6,
                                  background: '#ff000022', border: '1px solid #ff000044',
                                  color: '#ef4444', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', whiteSpace: 'nowrap',
                                }}>🎬 YouTube</span>
                              </div>
                              {r.description && (
                                <div style={{ fontSize: '0.78rem', color: t.muted, lineHeight: 1.6 }}>{r.description}</div>
                              )}
                              <a
                                href={r.url || `https://www.youtube.com/watch?v=${r.videoId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: '0.75rem', color: t.accent, fontWeight: 700, textDecoration: 'none' }}
                              >
                                ↗ Ouvrir sur YouTube
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Vidéos sans embed (pas de videoId) + articles + cours */}
                    {resources.filter(r => !(r.type === 'video' && r.videoId)).map((r, i) => (
                      <a
                        key={i}
                        href={r.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={s.resourceCard(i)}
                      >
                        <div style={{
                          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                          background: `linear-gradient(135deg,${t.accent}30,${t.accent2}20)`,
                          border: `1.5px solid ${t.border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1.4rem',
                        }}>{r.emoji || '📖'}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: t.text, fontSize: '0.9rem', marginBottom: 4 }}>
                            {r.title}
                          </div>
                          {r.description && (
                            <div style={{ fontSize: '0.78rem', color: t.muted, lineHeight: 1.6 }}>
                              {r.description}
                            </div>
                          )}
                          <div style={{ marginTop: 6 }}>
                            <span style={{
                              padding: '2px 8px', borderRadius: 6,
                              background: t.badgeTip.bg,
                              color: t.badgeTip.color,
                              fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
                            }}>
                              {r.type === 'video' ? '🎬 Vidéo' : r.type === 'cours' ? '🎓 Cours' : '📄 Article'}
                            </span>
                          </div>
                        </div>
                        <div style={{ color: t.accent, fontSize: '1rem', flexShrink: 0 }}>→</div>
                      </a>
                    ))}
                  </>
                )}
              </div>
            )}

            {/* ── Actions ── */}
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              {onContinue && (
                <button onClick={onContinue} style={s.actionBtn(true)}>
                  {isKid ? '🚀 Niveau Suivant !' : '→ Continuer'}
                </button>
              )}
              <button onClick={onClose} style={s.actionBtn(false)}>
                {isKid ? '📊 Retour au Dashboard' : 'Fermer'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

