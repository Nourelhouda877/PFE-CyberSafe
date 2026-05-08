// src/components/SmartRecommendationModal.jsx
// ═══════════════════════════════════════════════════════════════════
// Modal recommandations IA — Appel DIRECT à Claude/Gemini
// Reçoit les vraies réponses du quiz en props → génère analyse complète
// Corrections + Explications + Conseils + Sources (liens, vidéos)
// ═══════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef } from 'react';

const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// ── Helper : appel Gemini direct depuis le frontend ──────────────
async function callGemini(apiKey, prompt) {
  const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// ── Prompt builder ───────────────────────────────────────────────
function buildPrompt(questions, answersObj, niveau, profil) {
  const isKid = profil === 'ENFANT';

  // Construire la liste des réponses avec corrections
  const items = questions.map((q, i) => {
    const answer = answersObj?.[i];
    const opts = q.options || [];
    const correctOpt = opts.find(o => o.isCorrect === true);
    let selectedOpt = null;
    let isCorrect = false;

    if (answer && typeof answer === 'object' && 'optionId' in answer) {
      selectedOpt = opts.find(o => o.id === answer.optionId);
      isCorrect = Boolean(answer.isCorrect);
    } else if (typeof answer === 'number') {
      selectedOpt = opts[answer];
      const correctIdx = opts.findIndex(o => o.isCorrect === true);
      isCorrect = answer === correctIdx;
    }

    return {
      idx: i + 1,
      question: q.questionText || q.text || `Question ${i + 1}`,
      userAnswer: selectedOpt?.optionText || selectedOpt?.text || '(sans réponse)',
      correctAnswer: correctOpt?.optionText || correctOpt?.text || '?',
      isCorrect,
      theme: q.competenceTag || q.competenceType || null,
    };
  });

  const errors = items.filter(x => !x.isCorrect);
  const score = items.filter(x => x.isCorrect).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  let prompt = `Tu es un expert en cybersécurité et pédagogie.\n\n`;
  prompt += `=== CONTEXTE ===\n`;
  prompt += `Profil : ${isKid ? 'Enfant (8-15 ans)' : 'Professionnel'}\n`;
  prompt += `Niveau : ${niveau}\n`;
  prompt += `Score  : ${score}/${total} (${pct}%)\n`;
  prompt += `Erreurs: ${errors.length}\n\n`;

  prompt += `=== TOUTES LES RÉPONSES DU QUIZ ===\n`;
  items.forEach(it => {
    prompt += `${it.idx}. [${it.isCorrect ? '✓' : '✗'}] ${it.question}\n`;
    prompt += `   Répondu  : ${it.userAnswer}\n`;
    prompt += `   Correct  : ${it.correctAnswer}\n`;
    if (it.theme) prompt += `   Thème    : ${it.theme}\n`;
    prompt += '\n';
  });

  prompt += `=== RÈGLES ===\n`;
  prompt += `- Pour chaque ERREUR : explication pédagogique détaillée (2-3 phrases) + conseil de mémorisation.\n`;
  prompt += `- Ressources RÉELLES avec VRAIS liens YouTube et articles (URLs vérifiables).\n`;
  if (isKid) {
    prompt += `- Langage simple, emojis, exemples du quotidien, ton très encourageant.\n`;
    prompt += `- Chaînes YouTube pour enfants/ados : Micode, Cyberini, Underscore_, Science Étonnante.\n`;
  } else {
    prompt += `- Ton professionnel, précis, références ANSSI/NIST/OWASP/ISO 27001 si pertinent.\n`;
    prompt += `- Chaînes YouTube pro : NetworkChuck, HackerSploit, IppSec, John Hammond, LiveOverflow.\n`;
    prompt += `- Sources : ANSSI (ssi.gouv.fr), CNIL, OWASP, NIST, Have I Been Pwned.\n`;
  }
  prompt += `\n`;

  prompt += `Retourne STRICTEMENT ce JSON (sans markdown, sans commentaires, sans texte avant ou après) :\n`;
  prompt += `{
  "globalAnalysis": "Analyse personnalisée 2-3 phrases selon le score et les erreurs",
  "scoreComment": "Commentaire sur le score (encourageant même si bas)",
  "weakPoints": ["thème faible 1", "thème faible 2"],
  "corrections": [
    {
      "questionIdx": 1,
      "question": "Texte exact de la question ratée",
      "userAnswer": "Ce que l'utilisateur a répondu",
      "correctAnswer": "La bonne réponse",
      "explanation": "Explication pédagogique claire et détaillée (2-3 phrases) de POURQUOI c'est la bonne réponse",
      "tip": "Conseil concret et mnémotechnique pour retenir et éviter cette erreur",
      "courseTitle": "Titre du cours/concept à revoir",
      "courseDescription": "Description courte du concept (1 phrase)"
    }
  ],
  "improvements": ["Conseil personnalisé 1", "Conseil 2", "Conseil 3", "Conseil 4"],
  "resources": [
    { "title": "Titre ressource", "type": "video", "description": "Description courte", "url": "https://www.youtube.com/watch?v=VRAI_ID", "videoId": "VRAI_ID_11_CHARS", "emoji": "🎬", "theme": "thème concerné" },
    { "title": "Titre article", "type": "article", "description": "Description courte", "url": "https://url-reelle.com/page", "videoId": null, "emoji": "📄", "theme": "thème concerné" },
    { "title": "Titre cours", "type": "cours", "description": "Description courte", "url": "https://url-reelle.com/cours", "videoId": null, "emoji": "📚", "theme": "thème concerné" }
  ],
  "encouragement": "Message motivant personnalisé basé sur le score réel et les efforts"
}\n`;
  prompt += `videoId : vrai ID YouTube 11 caractères UNIQUEMENT si tu es certain que la vidéo existe. Sinon null.\n`;
  prompt += `Minimum 3 ressources, maximum 6. URLs réelles et vérifiables.\n`;

  return { prompt, items, errors, score, total, pct };
}

// ── Parse JSON from Gemini response ─────────────────────────────
function parseGeminiJSON(raw) {
  if (!raw) return null;
  let json = raw.trim()
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = json.indexOf('{');
  const end = json.lastIndexOf('}');
  if (start >= 0 && end > start) json = json.substring(start, end + 1);
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ═══════════════════════════════════════════════════════════════════
export default function SmartRecommendationModal({
  // Données du quiz
  questions = [],        // Array de questions avec options
  answersObj = {},       // Map index → { optionId, isCorrect } ou index numérique
  score,                 // Score (nb bonnes réponses)
  total,                 // Total questions
  // Contexte
  niveau = 'EXPERT',
  profil = 'ENFANT',
  geminiApiKey,          // Clé Gemini depuis application.properties ou env
  // Callbacks
  onClose,
  onNextLevel,
}) {
  const [phase, setPhase] = useState('generating'); // generating | ready | error
  const [data, setData] = useState(null);
  const [rawItems, setRawItems] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [openCorr, setOpenCorr] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState('🧠 Analyse de tes réponses...');
  const [errorMsg, setErrorMsg] = useState('');
  const generatedRef = useRef(false);

  const isKid = profil === 'ENFANT';
  const accent = isKid ? '#7c3aed' : '#6366f1';
  const scoreVal = score ?? (data?.score ?? 0);
  const totalVal = total ?? (data?.total ?? 0);
  const pct = totalVal > 0 ? Math.round((scoreVal / totalVal) * 100) : 0;
  const scoreColor = pct >= 70 ? '#10b981' : pct >= 50 ? '#f59e0b' : '#ef4444';

  // ── Génération au montage ─────────────────────────────────────
  useEffect(() => {
    if (generatedRef.current) return;
    generatedRef.current = true;

    const run = async () => {
      try {
        const msgs = [
          '🧠 Analyse de tes réponses...',
          '🔍 Identification des erreurs...',
          '💡 Génération des explications...',
          '📚 Recherche des meilleures ressources...',
          '✨ Finalisation de ton rapport...',
        ];
        let mi = 0;
        const ticker = setInterval(() => {
          mi = (mi + 1) % msgs.length;
          setLoadingMsg(msgs[mi]);
        }, 1800);

        // Récupérer la clé Gemini depuis le backend si non fournie
        let key = geminiApiKey;
        if (!key) {
          try {
            // Essayer de récupérer la clé depuis une endpoint dédiée
            const cfgRes = await fetch('/api/config/gemini-key', {
              headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });
            if (cfgRes.ok) {
              const cfg = await cfgRes.json();
              key = cfg.key;
            }
          } catch {}
        }

        if (!key) {
          // Fallback: clé hardcodée depuis application.properties (à remplacer en prod)
          key = 'AIzaSyAdCtL6zNI54kG5gBkLRcdXSyx87HR5YhM';
        }

        const { prompt, items, errors, score: sc, total: tot, pct: p } =
          buildPrompt(questions, answersObj, niveau, profil);

        setRawItems(items);

        if (errors.length === 0) {
          // Score parfait
          clearInterval(ticker);
          setData({
            isPerfectScore: true,
            score: sc, total: tot, scorePercent: p,
            encouragement: isKid
              ? '🌟 Wow! Tu as tout juste! Tu es un vrai champion de la cybersécurité!'
              : '🏆 Score parfait ! Vous maîtrisez parfaitement ce niveau.',
            message: isKid
              ? 'Tu peux passer au niveau suivant! 🚀'
              : 'Félicitations ! Vous pouvez accéder au niveau suivant.',
          });
          setPhase('ready');
          return;
        }

        const raw = await callGemini(key, prompt);
        clearInterval(ticker);

        const parsed = parseGeminiJSON(raw);
        if (!parsed) throw new Error('Réponse Gemini invalide (JSON malformé)');

        // Enrichir avec les données du quiz
        const result = {
          ...parsed,
          hasRecommendations: true,
          isPerfectScore: false,
          score: sc,
          total: tot,
          scorePercent: p,
          errorsCount: errors.length,
          generatedByLLM: true,
          rawItems: items,
        };

        setData(result);
        setPhase('ready');

        // Sauvegarder en BDD en arrière-plan
        try {
          const userId = JSON.parse(atob(localStorage.getItem('accessToken')?.split('.')?.[1] || 'e30=')).sub;
          if (userId) {
            await fetch('/api/recommendations/save', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
              },
              body: JSON.stringify({
                userId: parseInt(userId),
                role: profil,
                level: niveau,
                score: sc,
                total: tot,
                quizAttempt: 1,
                ...result,
              }),
            });
          }
        } catch {}

      } catch (err) {
        console.error('[SmartReco]', err);
        setErrorMsg(err.message || 'Erreur inconnue');
        setPhase('error');
      }
    };

    run();
  }, []);

  // ── Styles ────────────────────────────────────────────────────
  const S = {
    overlay: {
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.85)',
      backdropFilter: 'blur(12px)',
      zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, overflowY: 'auto',
    },
    modal: {
      background: isKid
        ? 'linear-gradient(145deg,#fdf4ff,#eff6ff)'
        : 'linear-gradient(145deg,#0f172a,#1e293b)',
      borderRadius: 24,
      width: '100%', maxWidth: 820,
      maxHeight: '92vh', overflowY: 'auto',
      padding: '28px 28px 32px',
      border: `1.5px solid ${accent}33`,
      boxShadow: '0 28px 70px rgba(0,0,0,0.55)',
      animation: 'fadeUp 0.3s ease',
    },
    tab: (active) => ({
      padding: '8px 18px', borderRadius: 99,
      background: active ? accent : 'transparent',
      border: `1.5px solid ${active ? accent : accent + '44'}`,
      color: active ? '#fff' : (isKid ? '#6b7280' : '#94a3b8'),
      fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
      transition: 'all 0.2s',
    }),
    card: {
      background: isKid ? 'rgba(255,255,255,0.85)' : 'rgba(30,41,59,0.8)',
      border: `1.5px solid ${accent}22`,
      borderRadius: 16, padding: '14px 16px', marginBottom: 12,
    },
    pill: (color) => ({
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: `${color}18`, border: `1px solid ${color}44`,
      borderRadius: 99, padding: '3px 10px',
      fontSize: '0.72rem', fontWeight: 700, color,
    }),
    textMain: isKid ? '#1e1b4b' : '#e2e8f0',
    textSub: isKid ? '#6b7280' : '#94a3b8',
  };

  // ── Écran de chargement ───────────────────────────────────────
  if (phase === 'generating') return (
    <div style={S.overlay}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
        @keyframes dots{0%{content:''}33%{content:'.'}66%{content:'..'}100%{content:'...'}}
      `}</style>
      <div style={{ ...S.modal, textAlign: 'center', padding: '60px 40px' }}>
        <div style={{ fontSize: '4rem', marginBottom: 20, animation: 'pulse 2s ease infinite' }}>🧠</div>
        <div style={{ fontFamily: isKid ? "'Fredoka One',cursive" : 'inherit', fontSize: '1.5rem', fontWeight: 900, color: accent, marginBottom: 12 }}>
          {isKid ? 'L\'IA analyse tes réponses...' : 'Analyse IA en cours...'}
        </div>
        <div style={{ color: S.textSub, fontSize: '0.9rem', marginBottom: 28, minHeight: 24 }}>{loadingMsg}</div>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: accent, animation: `pulse 1.2s ease ${i * 0.2}s infinite` }} />
          ))}
        </div>
        <div style={{ marginTop: 28, padding: '12px 20px', background: `${accent}12`, borderRadius: 12, color: S.textSub, fontSize: '0.8rem' }}>
          {isKid
            ? '💡 L\'IA regarde chaque réponse pour t\'aider à progresser !'
            : '💡 Analyse approfondie de vos patterns d\'erreurs par IA...'}
        </div>
      </div>
    </div>
  );

  // ── Écran d'erreur ────────────────────────────────────────────
  if (phase === 'error') return (
    <div style={S.overlay}>
      <div style={{ ...S.modal, textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: '3rem', marginBottom: 12 }}>⚠️</div>
        <div style={{ color: accent, fontSize: '1.2rem', fontWeight: 800, marginBottom: 8 }}>
          L&apos;IA n&apos;a pas pu générer les recommandations
        </div>
        <div style={{ color: S.textSub, fontSize: '0.85rem', marginBottom: 20, maxWidth: 400, margin: '0 auto 20px' }}>
          {errorMsg}
        </div>

        {/* Affichage manuel des corrections même sans IA */}
        {rawItems.filter(x => !x.isCorrect).length > 0 && (
          <div style={{ textAlign: 'left', maxHeight: 300, overflowY: 'auto', marginBottom: 20 }}>
            <div style={{ fontWeight: 800, color: accent, marginBottom: 10, fontSize: '0.85rem' }}>
              📋 Tes erreurs (correction basique) :
            </div>
            {rawItems.filter(x => !x.isCorrect).map((it, i) => (
              <div key={i} style={{ ...S.card, marginBottom: 8 }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: S.textMain, marginBottom: 6 }}>
                  ❌ Q{it.idx}: {it.question}
                </div>
                <div style={{ fontSize: '0.8rem', marginBottom: 3 }}>
                  <span style={{ color: '#ef4444' }}>Ta réponse : {it.userAnswer}</span>
                </div>
                <div style={{ fontSize: '0.8rem' }}>
                  <span style={{ color: '#10b981' }}>✅ Bonne réponse : {it.correctAnswer}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => { generatedRef.current = false; setPhase('generating'); setErrorMsg(''); }}
            style={{ padding: '12px 24px', borderRadius: 12, background: accent, color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}
          >
            🔄 Réessayer
          </button>
          <button onClick={onClose} style={{ padding: '12px 24px', borderRadius: 12, background: 'transparent', border: `2px solid ${accent}44`, color: S.textSub, fontWeight: 700, cursor: 'pointer' }}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );

  // ── Score parfait ─────────────────────────────────────────────
  if (data?.isPerfectScore) return (
    <div style={S.overlay}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`}</style>
      <div style={{ ...S.modal, textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: '4rem', marginBottom: 16, animation: 'bounce 1.5s ease infinite' }}>🌟</div>
        <div style={{ fontFamily: isKid ? "'Fredoka One',cursive" : 'inherit', fontSize: '1.8rem', fontWeight: 900, color: accent, marginBottom: 8 }}>
          {isKid ? 'Score Parfait ! Bravo ! 🎉' : 'Niveau Maîtrisé ! 🏆'}
        </div>
        <div style={{ color: S.textSub, fontSize: '1rem', margin: '12px 0 28px' }}>
          {data.encouragement}
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981', marginBottom: 24 }}>
          {scoreVal}/{totalVal} — 100% ✨
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          {onNextLevel && (
            <button onClick={onNextLevel} style={{ padding: '14px 28px', borderRadius: 14, background: `linear-gradient(135deg,${accent},${accent}cc)`, border: 'none', color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer' }}>
              {isKid ? '🚀 Niveau Suivant !' : '→ Niveau suivant'}
            </button>
          )}
          <button onClick={onClose} style={{ padding: '14px 28px', borderRadius: 14, background: 'transparent', border: `2px solid ${accent}44`, color: S.textSub, fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer' }}>
            🏠 Dashboard
          </button>
        </div>
      </div>
    </div>
  );

  // ── Données calculées ─────────────────────────────────────────
  const weakPoints = data?.weakPoints || [];
  const corrections = data?.corrections || [];
  const improvements = data?.improvements || [];
  const resources = data?.resources || [];

  const NIVEAU_LABELS = {
    DEBUTANT: '🌱 Débutant', INTERMEDIAIRE: '📗 Intermédiaire', EXPERT: '🏆 Expert',
  };

  // ── Rendu principal ───────────────────────────────────────────
  return (
    <div style={S.overlay}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{opacity:0;max-height:0}to{opacity:1;max-height:800px}}
        .reco-card:hover{filter:brightness(1.03);transform:translateY(-1px)}
        .reco-resource:hover{border-color:${accent} !important;transform:translateY(-2px)}
      `}</style>

      <div style={S.modal}>
        {/* ── HEADER ── */}
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 6 }}>{isKid ? '🧠' : '📊'}</div>
          <div style={{ fontFamily: isKid ? "'Fredoka One',cursive" : 'inherit', fontSize: isKid ? '1.7rem' : '1.35rem', fontWeight: 900, color: accent, marginBottom: 4 }}>
            {isKid ? '🏆 Tes Recommandations IA' : 'Analyse & Recommandations IA'}
          </div>
          <div style={{ color: S.textSub, fontSize: '0.85rem' }}>
            {NIVEAU_LABELS[niveau]} · {profil} · Généré par IA ✨
          </div>
        </div>

        {/* ── SCORE BADGES ── */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
          {[
            { label: 'Score', value: `${pct}%`, color: scoreColor },
            { label: 'Réponses', value: `${scoreVal}/${totalVal}`, color: '#6366f1' },
            { label: 'Erreurs', value: corrections.length || rawItems.filter(x => !x.isCorrect).length, color: '#ef4444' },
          ].map((b, i) => (
            <div key={i} style={{ background: `${b.color}18`, border: `1.5px solid ${b.color}44`, borderRadius: 14, padding: '12px 20px', textAlign: 'center', minWidth: 90 }}>
              <div style={{ fontSize: '1.9rem', fontWeight: 900, color: b.color, lineHeight: 1 }}>{b.value}</div>
              <div style={{ fontSize: '0.72rem', color: S.textSub, marginTop: 4 }}>{b.label}</div>
            </div>
          ))}
        </div>

        {/* ── ANALYSE GLOBALE ── */}
        {data?.globalAnalysis && (
          <div style={{ background: `${accent}10`, border: `1.5px solid ${accent}33`, borderRadius: 14, padding: '14px 16px', marginBottom: 18 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>💡 Analyse Globale</div>
            <p style={{ color: S.textMain, fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>{data.globalAnalysis}</p>
          </div>
        )}

        {/* ── TABS ── */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { key: 'overview', label: `📈 Points faibles (${weakPoints.length})` },
            { key: 'corrections', label: `🔧 Corrections (${corrections.length || rawItems.filter(x=>!x.isCorrect).length})` },
            { key: 'resources', label: `📚 Ressources (${resources.length})` },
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
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>⚠️ Points à renforcer</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
                  {weakPoints.map((wp, i) => <span key={i} style={S.pill('#ef4444')}>⚠️ {wp}</span>)}
                </div>
              </>
            )}

            {/* Toutes les réponses */}
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>📋 Toutes tes réponses</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              {rawItems.map((it, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 12, background: it.isCorrect ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1.5px solid ${it.isCorrect ? '#10b98133' : '#ef444433'}` }}>
                  <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: 1 }}>{it.isCorrect ? '✅' : '❌'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: S.textMain, marginBottom: 4 }}>
                      Q{it.idx}. {it.question}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: '0.78rem' }}>
                      <span style={{ color: it.isCorrect ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                        {it.isCorrect ? '✓' : '✗'} {it.userAnswer}
                      </span>
                      {!it.isCorrect && (
                        <span style={{ color: '#10b981', fontWeight: 600 }}>
                          → Correct : {it.correctAnswer}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {improvements.length > 0 && (
              <>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>🎯 Conseils d'amélioration</div>
                <div style={S.card}>
                  {improvements.map((tip, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderBottom: i < improvements.length - 1 ? `1px dashed ${accent}22` : 'none' }}>
                      <span style={{ color: accent, fontWeight: 800, flexShrink: 0 }}>{i + 1}.</span>
                      <span style={{ color: S.textMain, fontSize: '0.88rem', lineHeight: 1.5 }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── TAB : CORRECTIONS ── */}
        {activeTab === 'corrections' && (
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
              🔧 Corrections détaillées avec explications
              <span style={{ marginLeft: 8, fontSize: '0.68rem', fontWeight: 500, color: S.textSub, textTransform: 'none' }}>
                — cliquez pour voir l'explication complète
              </span>
            </div>

            {corrections.length === 0 && rawItems.filter(x => !x.isCorrect).length === 0 && (
              <p style={{ color: S.textSub }}>Aucune erreur ! 🎉</p>
            )}

            {/* Corrections de l'IA (riches) */}
            {corrections.map((c, i) => (
              <div
                key={i}
                className="reco-card"
                style={{ ...S.card, cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => setOpenCorr(openCorr === i ? null : i)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                    <span style={S.pill('#ef4444')}>❌ Q{c.questionIdx || i + 1}</span>
                    <span style={{ color: S.textMain, fontSize: '0.88rem', fontWeight: 700 }}>
                      {(c.question || '').length > 90 ? (c.question || '').substring(0, 90) + '…' : c.question}
                    </span>
                  </div>
                  <span style={{ color: S.textSub, flexShrink: 0 }}>{openCorr === i ? '▲' : '▼'}</span>
                </div>

                {openCorr === i && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px dashed ${accent}22`, animation: 'fadeUp 0.25s ease' }}>

                    {/* Réponse utilisateur vs bonne réponse */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                      <div style={{ background: 'rgba(239,68,68,0.08)', border: '1.5px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '10px 14px' }}>
                        <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#ef4444', textTransform: 'uppercase', marginBottom: 4 }}>❌ Ta réponse</div>
                        <div style={{ fontSize: '0.85rem', color: '#ef4444', fontWeight: 600 }}>{c.userAnswer}</div>
                      </div>
                      <div style={{ background: 'rgba(16,185,129,0.08)', border: '1.5px solid rgba(16,185,129,0.3)', borderRadius: 12, padding: '10px 14px' }}>
                        <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', marginBottom: 4 }}>✅ Bonne réponse</div>
                        <div style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>{c.correctAnswer}</div>
                      </div>
                    </div>

                    {/* Explication pédagogique */}
                    {c.explanation && (
                      <div style={{ background: `${accent}10`, border: `1.5px solid ${accent}2a`, borderRadius: 12, padding: '12px 14px', marginBottom: 12 }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: accent, textTransform: 'uppercase', marginBottom: 6 }}>📖 Explication</div>
                        <p style={{ color: S.textMain, fontSize: '0.88rem', lineHeight: 1.65, margin: 0 }}>{c.explanation}</p>
                      </div>
                    )}

                    {/* Conseil mnémotechnique */}
                    {c.tip && (
                      <div style={{ background: 'rgba(245,158,11,0.08)', border: '1.5px solid rgba(245,158,11,0.3)', borderRadius: 12, padding: '10px 14px', marginBottom: 12 }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', marginBottom: 4 }}>💡 Conseil & Astuce</div>
                        <p style={{ color: isKid ? '#92400e' : '#fbbf24', fontSize: '0.85rem', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>{c.tip}</p>
                      </div>
                    )}

                    {/* Cours à revoir */}
                    {(c.courseTitle || c.courseDescription) && (
                      <div style={{ background: 'rgba(99,102,241,0.08)', border: '1.5px solid rgba(99,102,241,0.25)', borderRadius: 12, padding: '10px 14px' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#6366f1', textTransform: 'uppercase', marginBottom: 4 }}>📚 Cours à revoir</div>
                        {c.courseTitle && <div style={{ fontWeight: 700, color: isKid ? '#4338ca' : '#a5b4fc', fontSize: '0.88rem', marginBottom: 3 }}>{c.courseTitle}</div>}
                        {c.courseDescription && <div style={{ color: S.textSub, fontSize: '0.8rem', lineHeight: 1.5 }}>{c.courseDescription}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Fallback : corrections basiques si IA n'a pas retourné de corrections */}
            {corrections.length === 0 && rawItems.filter(x => !x.isCorrect).map((it, i) => (
              <div key={i} style={S.card}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <span style={S.pill('#ef4444')}>❌ Q{it.idx}</span>
                  <span style={{ color: S.textMain, fontSize: '0.88rem', fontWeight: 700 }}>{it.question}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div style={{ fontSize: '0.82rem', color: '#ef4444' }}>✗ {it.userAnswer}</div>
                  <div style={{ fontSize: '0.82rem', color: '#10b981' }}>✅ {it.correctAnswer}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB : RESOURCES ── */}
        {activeTab === 'resources' && (
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
              📚 Ressources recommandées par l'IA
            </div>
            {resources.length === 0 && (
              <p style={{ color: S.textSub, fontSize: '0.88rem' }}>Aucune ressource générée.</p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 14 }}>
              {resources.map((r, i) => {
                const typeColors = { video: '#ef4444', article: '#6366f1', cours: '#10b981', default: '#f59e0b' };
                const tc = typeColors[r.type] || typeColors.default;
                return (
                  <div
                    key={i}
                    className="reco-resource"
                    style={{ ...S.card, transition: 'all 0.2s', cursor: r.url ? 'pointer' : 'default' }}
                    onClick={() => r.url && window.open(r.url, '_blank', 'noopener')}
                  >
                    {/* Miniature YouTube si videoId */}
                    {r.videoId && (
                      <div style={{ width: '100%', height: 120, borderRadius: 10, overflow: 'hidden', marginBottom: 10, position: 'relative', background: '#000' }}>
                        <img
                          src={`https://img.youtube.com/vi/${r.videoId}/mqdefault.jpg`}
                          alt={r.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>▶️</div>
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: '1.4rem' }}>{r.emoji || '📖'}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: S.textMain, fontSize: '0.88rem', marginBottom: 3 }}>{r.title}</div>
                        <span style={S.pill(tc)}>{r.type || 'ressource'}</span>
                      </div>
                    </div>

                    {r.theme && (
                      <div style={{ marginBottom: 6 }}>
                        <span style={S.pill(accent)}>🎯 {r.theme}</span>
                      </div>
                    )}

                    {r.description && (
                      <p style={{ color: S.textSub, fontSize: '0.78rem', marginBottom: 8, lineHeight: 1.5, margin: '0 0 8px' }}>
                        {r.description}
                      </p>
                    )}

                    {r.url && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                        <span style={{ color: tc, fontSize: '0.78rem', fontWeight: 700 }}>
                          {r.type === 'video' ? '▶️' : '🔗'} {r.type === 'video' ? 'Regarder la vidéo' : 'Accéder à la ressource'} →
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {data?.resourcesExplanation && (
              <div style={{ ...S.card, marginTop: 12, background: `${accent}08` }}>
                <span style={{ color: S.textSub, fontSize: '0.82rem', fontStyle: 'italic' }}>
                  💬 {data.resourcesExplanation}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ── ENCOURAGEMENT ── */}
        {data?.encouragement && (
          <div style={{ textAlign: 'center', margin: '22px 0 6px', padding: '14px 16px', background: `${accent}10`, border: `1px solid ${accent}30`, borderRadius: 14, color: accent, fontWeight: 800, fontSize: '0.95rem' }}>
            {data.encouragement}
          </div>
        )}

        {/* ── ACTIONS ── */}
        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
          {onNextLevel && (
            <button
              style={{ flex: 1, padding: '14px', background: `linear-gradient(135deg,${accent},${accent}cc)`, border: 'none', borderRadius: 14, color: '#fff', fontSize: '0.97rem', fontWeight: 800, cursor: 'pointer', minWidth: 140 }}
              onClick={onNextLevel}
            >
              {isKid ? '🚀 Niveau Suivant !' : '→ Niveau suivant'}
            </button>
          )}
          <button
            style={{ flex: 1, padding: '14px', background: 'transparent', border: `2px solid ${accent}44`, borderRadius: 14, color: S.textSub, fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', minWidth: 140 }}
            onClick={onClose}
          >
            {isKid ? '🏠 Mon Dashboard' : '→ Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
