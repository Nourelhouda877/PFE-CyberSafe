// src/components/RecommendationsHistoryModal.jsx
// ═══════════════════════════════════════════════════════════════════
// Modal de consultation des recommandations passées (revision).
// Affiché via le bouton "Consulter recommandations" dans chaque dashboard.
//
// PROPS :
//   userId   {number}
//   profil   {string}  - "ENFANT" | "PRO"
//   niveau   {string}  - filtre optionnel ("DEBUTANT"|"INTERMEDIAIRE"|"EXPERT")
//   onClose  {Function}
// ═══════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import RecommendationService from '../services/RecommendationService';

const NIVEAU_ORDER = ['DEBUTANT', 'INTERMEDIAIRE', 'EXPERT'];
const NIVEAU_LABELS = { DEBUTANT: '🌱 Débutant', INTERMEDIAIRE: '📗 Intermédiaire', EXPERT: '🏆 Expert' };

export default function RecommendationsHistoryModal({ userId, profil = 'ENFANT', niveau = null, onClose, freshReco = null }) {
  const [history,  setHistory]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null); // reco détaillée affichée
  const [filter,   setFilter]   = useState(niveau || 'ALL');

  const isKid   = profil === 'ENFANT';
  const accent  = isKid ? '#7c3aed' : '#6366f1';
  const bgModal = isKid ? 'linear-gradient(145deg,#fdf4ff,#eff6ff)' : 'linear-gradient(145deg,#0f172a,#1e293b)';
  const textMain = isKid ? '#1e1b4b' : '#e2e8f0';
  const textSub  = isKid ? '#6b7280' : '#94a3b8';
  const cardBg   = isKid ? 'rgba(255,255,255,0.85)' : 'rgba(30,41,59,0.8)';
  const cardBorder = isKid ? 'rgba(124,58,237,0.18)' : 'rgba(99,102,241,0.25)';

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    RecommendationService.getByUser(userId)
      .then(data => {
        let list = data || [];
        // Si la BDD est vide mais qu'on a une reco fraîche en mémoire, l'afficher
        if (list.length === 0 && freshReco && freshReco.hasRecommendations) {
          list = [{
            id:                  'fresh',
            niveau:              freshReco.niveau  || niveau || 'DEBUTANT',
            quizAttempt:         1,
            isPerfect:           freshReco.isPerfectScore || false,
            scoreValue:          freshReco.score   || 0,
            scoreTotal:          freshReco.total   || 0,
            scorePercent:        freshReco.scorePercent || 0,
            generatedAt:         new Date().toISOString(),
            generatedByLlm:      true,
            globalAnalysis:      freshReco.globalAnalysis      || '',
            weakPoints:          freshReco.weakPoints           || [],
            corrections:         freshReco.corrections          || [],
            improvements:        freshReco.improvements         || [],
            resources:           freshReco.resources            || [],
            resourcesExplanation: freshReco.resourcesExplanation || '',
            visuals:             freshReco.visuals              || [],
            visualsExplanation:  freshReco.visualsExplanation   || '',
            encouragement:       freshReco.encouragement        || '',
            _fresh: true,
          }];
        }
        setHistory(list);
      })
      .catch(() => {
        // Même en cas d'erreur réseau, montrer la reco fraîche si disponible
        if (freshReco && freshReco.hasRecommendations) {
          setHistory([{
            id: 'fresh', niveau: freshReco.niveau || niveau || 'DEBUTANT',
            quizAttempt: 1, isPerfect: false,
            scoreValue: freshReco.score || 0, scoreTotal: freshReco.total || 0,
            scorePercent: freshReco.scorePercent || 0,
            generatedAt: new Date().toISOString(), generatedByLlm: true,
            globalAnalysis: freshReco.globalAnalysis || '',
            weakPoints: freshReco.weakPoints || [],
            corrections: freshReco.corrections || [],
            improvements: freshReco.improvements || [],
            resources: freshReco.resources || [],
            resourcesExplanation: freshReco.resourcesExplanation || '',
            visuals: freshReco.visuals || [],
            visualsExplanation: freshReco.visualsExplanation || '',
            encouragement: freshReco.encouragement || '',
            _fresh: true,
          }]);
        } else {
          setHistory([]);
        }
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const filtered = filter === 'ALL'
    ? history
    : history.filter(r => r.niveau === filter);

  const S = {
    overlay: {
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(10px)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, overflowY: 'auto',
    },
    modal: {
      background: bgModal, borderRadius: 24,
      width: '100%', maxWidth: 720,
      maxHeight: '92vh', overflowY: 'auto',
      padding: '28px 24px 32px',
      border: `1.5px solid ${cardBorder}`,
      boxShadow: '0 28px 70px rgba(0,0,0,0.45)',
    },
    card: (isActive) => ({
      background: isActive ? `${accent}12` : cardBg,
      border: `1.5px solid ${isActive ? accent : cardBorder}`,
      borderRadius: 16, padding: '14px 16px',
      marginBottom: 12, cursor: 'pointer',
      transition: 'all 0.2s',
    }),
    tab: (active) => ({
      padding: '7px 16px', borderRadius: 99,
      background: active ? accent : 'transparent',
      border: `1.5px solid ${active ? accent : cardBorder}`,
      color: active ? '#fff' : textSub,
      fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
    }),
    pill: (color) => ({
      display: 'inline-block',
      background: `${color}18`, border: `1px solid ${color}44`,
      borderRadius: 99, padding: '2px 10px',
      fontSize: '0.7rem', fontWeight: 700, color,
    }),
    btnClose: {
      width: '100%', padding: '14px',
      background: `linear-gradient(135deg,${accent},${accent}cc)`,
      border: 'none', borderRadius: 14, color: '#fff',
      fontSize: '0.95rem', fontWeight: 800, cursor: 'pointer',
      marginTop: 20,
    },
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const scoreColor = (pct) => pct >= 70 ? '#10b981' : pct >= 50 ? '#f59e0b' : '#ef4444';

  if (loading) return (
    <div style={S.overlay}>
      <div style={{ ...S.modal, textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>⏳</div>
        <div style={{ color: textSub }}>Chargement de tes recommandations…</div>
      </div>
    </div>
  );

  // ── Vue détaillée d'une reco ────────────────────────────────────────
  if (selected) {
    const corrections  = selected.corrections  || [];
    const improvements = selected.improvements || [];
    const resources    = selected.resources    || [];
    const weakPoints   = selected.weakPoints   || [];
    const visuals      = selected.visuals      || [];
    const pct          = selected.scorePercent ?? 0;

    return (
      <div style={S.overlay}>
        <div style={S.modal}>
          <button onClick={() => setSelected(null)} style={{
            background: 'none', border: `1.5px solid ${cardBorder}`,
            borderRadius: 99, color: textSub, padding: '6px 14px',
            cursor: 'pointer', fontSize: '0.82rem', marginBottom: 16,
          }}>
            ← Retour à la liste
          </button>

          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 900, color: accent }}>
              {NIVEAU_LABELS[selected.niveau] || selected.niveau}
            </div>
            <div style={{ color: textSub, fontSize: '0.78rem', marginTop: 4 }}>
              {formatDate(selected.generatedAt)}
              {selected.isPerfect && ' · 🌟 Score parfait'}
            </div>
          </div>

          {/* Score */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 20 }}>
            {[
              { val: `${pct}%`, label: 'Score', color: scoreColor(pct) },
              { val: `${selected.scoreValue ?? 0}/${selected.scoreTotal ?? 0}`, label: 'Réponses', color: '#6366f1' },
            ].map((b, i) => (
              <div key={i} style={{ background: `${b.color}15`, border: `1.5px solid ${b.color}44`, borderRadius: 14, padding: '10px 18px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.7rem', fontWeight: 900, color: b.color }}>{b.val}</div>
                <div style={{ fontSize: '0.7rem', color: textSub }}>{b.label}</div>
              </div>
            ))}
          </div>

          {/* Analyse */}
          {selected.globalAnalysis && (
            <div style={{ background: `${accent}10`, border: `1px solid ${accent}30`, borderRadius: 12, padding: '12px 14px', marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accent, marginBottom: 6 }}>💡 ANALYSE GLOBALE</div>
              <p style={{ color: textMain, fontSize: '0.87rem', lineHeight: 1.6, margin: 0 }}>{selected.globalAnalysis}</p>
            </div>
          )}

          {/* Points faibles */}
          {weakPoints.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accent, marginBottom: 8 }}>⚠️ POINTS À RENFORCER</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {weakPoints.map((wp, i) => <span key={i} style={S.pill('#ef4444')}>⚠️ {wp}</span>)}
              </div>
            </div>
          )}

          {/* Corrections */}
          {corrections.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accent, marginBottom: 8 }}>🔧 CORRECTIONS</div>
              {corrections.map((c, i) => (
                <div key={i} style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 12, padding: '12px 14px', marginBottom: 8 }}>
                  <div style={{ fontWeight: 700, color: textMain, fontSize: '0.85rem', marginBottom: 6 }}>Q{i + 1}. {c.question}</div>
                  <div style={{ fontSize: '0.8rem', color: '#ef4444', marginBottom: 4 }}>❌ {c.error}</div>
                  <div style={{ fontSize: '0.8rem', color: '#10b981', marginBottom: c.tip ? 6 : 0 }}>✅ {c.explanation}</div>
                  {c.tip && <div style={{ fontSize: '0.76rem', color: textSub, fontStyle: 'italic' }}>💡 {c.tip}</div>}
                </div>
              ))}
            </div>
          )}

          {/* Conseils */}
          {improvements.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accent, marginBottom: 8 }}>🎯 CONSEILS</div>
              {improvements.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, padding: '6px 0', borderBottom: `1px dashed ${cardBorder}` }}>
                  <span style={{ color: accent, fontWeight: 800 }}>{i + 1}.</span>
                  <span style={{ color: textMain, fontSize: '0.85rem' }}>{tip}</span>
                </div>
              ))}
            </div>
          )}

          {/* Visuels (images + mind maps) */}
          {visuals.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: accent, marginBottom: 8 }}>
                🖼️ {selected.visualsExplanation || 'SUPPORTS VISUELS'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                {visuals.map((v, i) => (
                  <div key={i} style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 12, overflow: 'hidden' }}>
                    <img
                      src={v.src}
                      alt={v.alt || v.title}
                      style={{ width: '100%', height: 130, objectFit: 'cover', display: 'block' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div style={{ padding: '8px 10px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: textMain }}>{v.emoji} {v.title}</div>
                      {v.description && <div style={{ fontSize: '0.68rem', color: textSub, marginTop: 2 }}>{v.description}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Encouragement */}
          {selected.encouragement && (
            <div style={{ textAlign: 'center', color: accent, fontWeight: 800, padding: '12px', background: `${accent}10`, borderRadius: 12, marginBottom: 8 }}>
              {selected.encouragement}
            </div>
          )}

          <button style={S.btnClose} onClick={() => setSelected(null)}>← Retour à la liste</button>
        </div>
      </div>
    );
  }

  // ── Liste des recommandations ────────────────────────────────────
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: '2rem', marginBottom: 4 }}>
            {isKid ? '📋' : '📊'}
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: accent, fontFamily: isKid ? "'Fredoka One', cursive" : 'Inter, sans-serif' }}>
            {isKid ? 'Mes Recommandations 🌟' : 'Historique des Recommandations'}
          </div>
          <div style={{ color: textSub, fontSize: '0.82rem', marginTop: 4 }}>
            {history.length} recommandation(s) enregistrée(s)
          </div>
        </div>

        {/* Filtres par niveau */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
          {['ALL', ...NIVEAU_ORDER].map(n => (
            <button key={n} style={S.tab(filter === n)} onClick={() => setFilter(n)}>
              {n === 'ALL' ? 'Tous' : NIVEAU_LABELS[n]}
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px 0', color: textSub }}>
            {history.length === 0
              ? (isKid ? '😊 Complète ton premier quiz final pour voir tes recommandations !' : 'Aucune recommandation encore. Complétez un quiz final.')
              : 'Aucune recommandation pour ce niveau.'}
          </div>
        )}

        {filtered.map((r, i) => (
          <div key={i} style={S.card(false)} onClick={() => setSelected(r)}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>
                  {r.isPerfect ? '🌟' : '📝'}
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: textMain, fontSize: '0.9rem' }}>
                    {NIVEAU_LABELS[r.niveau] || r.niveau}
                    {r.quizAttempt > 1 && <span style={{ color: textSub, fontSize: '0.75rem', marginLeft: 6 }}>· Tentative {r.quizAttempt}</span>}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: textSub, marginTop: 2 }}>
                    {formatDate(r.generatedAt)}
                    {r.generatedByLlm && ' · ✨ IA'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 900, color: scoreColor(r.scorePercent ?? 0) }}>
                    {r.scorePercent ?? 0}%
                  </div>
                  <div style={{ fontSize: '0.68rem', color: textSub }}>{r.scoreValue}/{r.scoreTotal}</div>
                </div>
                {r.isPerfect
                  ? <span style={S.pill('#10b981')}>✅ Parfait</span>
                  : <span style={S.pill('#f59e0b')}>📋 Voir détails →</span>}
              </div>
            </div>
          </div>
        ))}

        <button style={S.btnClose} onClick={onClose}>
          {isKid ? '🏠 Retour au Dashboard' : '→ Fermer'}
        </button>
      </div>
    </div>
  );
}
