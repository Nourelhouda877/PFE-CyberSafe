/// src/components/CyberBot/CyberBot.jsx
// Version avec :
//   ✅ Saisie vocale (Speech-to-Text) robuste — fonctionne en HTTPS (ngrok)
//   ✅ TTS (Text-to-Speech) — lecture vocale des réponses
//   ✅ Détection proactive de la permission microphone
//   ✅ Guide d'activation microphone si refusé
//   ✅ Indicateur RAG actif
//   ✅ Historique BDD chargé au montage

import React, {
  useState, useRef, useEffect, useCallback, useReducer,
} from 'react';
import { sendChatMessage, fetchChatHistory } from '../../services/ChatbotService';

/* ─────────────── Constants ─────────────── */
const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  content: '👋 Bonjour ! Je suis **CyberBot**, votre assistant spécialisé en cybersécurité. Posez-moi vos questions sur la sécurité informatique, les menaces, la cryptographie, les bonnes pratiques…',
  ts: new Date(),
  ragUsed: false,
};

/* ─────────────── Reducer ─────────────── */
function chatReducer(state, action) {
  switch (action.type) {
    case 'ADD_MSG':       return { ...state, messages: [...state.messages, action.msg] };
    case 'SET_LOADING':   return { ...state, loading: action.value };
    case 'SET_OPEN':      return { ...state, open: action.value };
    case 'CLEAR':         return { ...state, messages: [WELCOME_MSG] };
    case 'LOAD_HISTORY':  return { ...state, messages: action.messages };
    default:              return state;
  }
}

const initialState = { messages: [WELCOME_MSG], loading: false, open: false };

/* ─────────────── Markdown-lite renderer ─────────────── */
function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/`(.*?)`/g,       '<code style="background:rgba(6,182,212,.15);padding:1px 5px;border-radius:4px;font-size:12px">$1</code>')
    .replace(/^[-•] (.+)/gm,   '<li style="margin:3px 0">$1</li>')
    .replace(/(<li.*<\/li>)/gs,'<ul style="margin:6px 0;padding-left:18px">$1</ul>')
    .replace(/\n/g, '<br/>');
}

/* ─────────────── useVoice hook — MediaRecorder + Groq Whisper ─────────────── */
// Fonctionne en HTTP pur (localhost) — pas besoin de HTTPS ni de Web Speech API
function useVoice({ onTranscript, onEnd, onSend }) {
  const [listening,     setListening]     = useState(false);
  const [speaking,      setSpeaking]      = useState(false);
  const [voiceSupport,  setVoiceSupport]  = useState(false);
  const [voiceError,    setVoiceError]    = useState(null);
  const [micPermission, setMicPermission] = useState('unknown');

  const mediaRecorderRef = useRef(null);
  const chunksRef        = useRef([]);
  const listeningRef     = useRef(false);
  const streamRef        = useRef(null);

  const onTranscriptRef = useRef(onTranscript);
  const onSendRef       = useRef(onSend);
  const onEndRef        = useRef(onEnd);
  onTranscriptRef.current = onTranscript;
  onSendRef.current       = onSend;
  onEndRef.current        = onEnd;

  const showError = useCallback((msg, duration = 5000) => {
    setVoiceError(msg);
    setTimeout(() => setVoiceError(null), duration);
  }, []);

  // Vérifier support MediaRecorder
  useEffect(() => {
    if (navigator.mediaDevices && window.MediaRecorder) {
      setVoiceSupport(true);
    }
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'microphone' })
        .then(r => { setMicPermission(r.state); r.onchange = () => setMicPermission(r.state); })
        .catch(() => {});
    }
  }, []);

  // Envoyer l'audio au backend pour transcription Groq Whisper
  const transcribeAudio = useCallback(async (blob) => {
    try {
      const formData = new FormData();
      formData.append('audio', blob, 'audio.webm');
      const token = localStorage.getItem('accessToken');
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8686'}/api/chatbot/transcribe`,
        {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data.text?.trim();
      if (!text) {
        showError('🔇 Aucun son détecté — réessayez en parlant plus clairement.');
        return;
      }
      console.log('[CyberBot Whisper] Transcription :', text);
      onTranscriptRef.current?.(text);
      onSendRef.current?.(text);
    } catch (err) {
      console.error('[CyberBot Whisper] Erreur :', err);
      showError('🎤 Erreur de transcription — réessayez.', 5000);
    }
  }, [showError]);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  // Démarrer l'enregistrement
  const startListening = useCallback(async () => {
    if (listeningRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicPermission('granted');
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        listeningRef.current = false;
        setListening(false);
        stopStream();
        onEndRef.current?.();
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        if (blob.size < 1000) {
          showError('🔇 Enregistrement trop court — parlez plus longtemps.');
          return;
        }
        await transcribeAudio(blob);
      };
      recorder.start();
      listeningRef.current = true;
      setListening(true);
    } catch (err) {
      setMicPermission('denied');
      showError('🎤 Microphone refusé — autorisez-le dans les paramètres du navigateur.', 8000);
    }
  }, [showError, stopStream, transcribeAudio]);

  // Arrêter l'enregistrement
  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && listeningRef.current) {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const requestMicPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
      setMicPermission('granted');
      return true;
    } catch {
      setMicPermission('denied');
      showError('🎤 Microphone refusé.', 6000);
      return false;
    }
  }, [showError]);

  // Text-to-Speech (inchangé)
  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/<[^>]+>/g, '').replace(/\*+/g, '');
    const utt   = new SpeechSynthesisUtterance(clean);
    utt.lang    = 'fr-FR';
    utt.rate    = 0.95;
    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utt);
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  return {
    listening, speaking, voiceSupport, voiceError, micPermission,
    startListening, stopListening, speak, stopSpeaking, requestMicPermission,
  };
}

/* ─────────────── Badge RAG ─────────────── */
function RagBadge({ score }) {
  return (
    <span title={`Réponse enrichie par la base RAG (similarité : ${(score * 100).toFixed(0)}%)`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '3px',
        fontSize: '10px', color: '#34d399',
        background: 'rgba(52,211,153,.12)',
        border: '1px solid rgba(52,211,153,.25)',
        borderRadius: '10px', padding: '1px 6px',
        marginLeft: '6px', verticalAlign: 'middle',
        cursor: 'default',
      }}>
      <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      RAG
    </span>
  );
}

/* ─────────────── MicPermissionBanner ─────────────── */
function MicPermissionBanner({ onRequest }) {
  return (
    <div style={{
      margin: '0 0 10px 0',
      padding: '8px 12px',
      background: 'rgba(6,182,212,0.08)',
      border: '1px solid rgba(6,182,212,0.25)',
      borderRadius: '10px',
      fontSize: '12px',
      color: '#94a3b8',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    }}>
      <span style={{ fontSize: '16px' }}>🎤</span>
      <span style={{ flex: 1 }}>Autorisez le microphone pour la saisie vocale</span>
      <button
        onClick={onRequest}
        style={{
          background: 'rgba(6,182,212,0.2)',
          border: '1px solid rgba(6,182,212,0.4)',
          borderRadius: '6px',
          color: '#06b6d4',
          padding: '3px 10px',
          fontSize: '11px',
          cursor: 'pointer',
        }}
      >
        Autoriser
      </button>
    </div>
  );
}

/* ─────────────── Main Component ─────────────── */
export default function CyberBot({ className = '' }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const [input, setInput] = useState('');
  const [showMicBanner, setShowMicBanner] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef       = useRef(null);

  // Refs anti-stale closure
  const inputRef2    = useRef('');
  const loadingRef   = useRef(false);
  const stateRef     = useRef(state);
  const speakRef     = useRef(null);
  const sendMsgRef   = useRef(null);

  inputRef2.current  = input;
  loadingRef.current = state.loading;
  stateRef.current   = state;

  const getHistory = () =>
    stateRef.current.messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

  const {
    listening, speaking, voiceSupport, voiceError, micPermission,
    startListening, stopListening, speak, stopSpeaking, requestMicPermission,
  } = useVoice({
    onTranscript: (text) => setInput(text),
    onEnd:        () => inputRef.current?.focus(),
    onSend:       (txt) => sendMsgRef.current?.(txt),
  });

  speakRef.current = speak;

  // Afficher la bannière micro si permission inconnue et vocale supportée
  useEffect(() => {
    if (voiceSupport && micPermission === 'prompt' && state.open) {
      setShowMicBanner(true);
    } else {
      setShowMicBanner(false);
    }
  }, [voiceSupport, micPermission, state.open]);

  // ── Charger l'historique au montage ───────────────────────────
  useEffect(() => {
    fetchChatHistory().then((history) => {
      if (!history || history.length === 0) return;
      const loaded = [WELCOME_MSG];
      history.forEach((entry) => {
        loaded.push({ id: `h-user-${entry.id}`, role: 'user',      content: entry.userMessage, ts: new Date(entry.timestamp), ragUsed: false });
        loaded.push({ id: `h-bot-${entry.id}`,  role: 'assistant', content: entry.botResponse,  ts: new Date(entry.timestamp), ragUsed: false });
      });
      dispatch({ type: 'LOAD_HISTORY', messages: loaded });
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages, state.loading]);

  // ── Envoi du message ──────────────────────────────────────────
  const sendMessage = useCallback(async (text) => {
    const msg = (text != null && text !== '' ? text : inputRef2.current).trim();
    if (!msg || loadingRef.current) return;
    setInput('');

    const userMsg = { id: Date.now(), role: 'user', content: msg, ts: new Date() };
    dispatch({ type: 'ADD_MSG', msg: userMsg });
    dispatch({ type: 'SET_LOADING', value: true });

    const res = await sendChatMessage(msg, getHistory());

    const botMsg = {
      id:       Date.now() + 1,
      role:     'assistant',
      content:  res.reply || 'Je rencontre des difficultés. Réessayez.',
      offTopic: res.offTopic,
      ragUsed:  res.ragUsed  || false,
      ragScore: res.ragScore || 0,
      ts:       new Date(),
    };
    dispatch({ type: 'ADD_MSG', msg: botMsg });
    dispatch({ type: 'SET_LOADING', value: false });

    if (res.reply && !res.offTopic) speakRef.current?.(res.reply);
  }, []);

  sendMsgRef.current = sendMessage;

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const toggleOpen = () => {
    if (!state.open) window.dispatchEvent(new CustomEvent('cyberbot:open'));
    dispatch({ type: 'SET_OPEN', value: !state.open });
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  // ── Bouton micro : click = toggle écoute ──────────────────────
  const handleMicClick = useCallback(async () => {
    if (listening) {
      stopListening();
    } else {
      await startListening();
    }
  }, [listening, startListening, stopListening]);

  const SUGGESTIONS = [
    "C'est quoi le phishing ?",
    "Comment créer un mot de passe fort ?",
    "Qu'est-ce que le chiffrement ?",
  ];

  return (
    <>
      {/* ── Floating trigger button ── */}
      <button
        onClick={toggleOpen}
        style={styles.fab}
        aria-label="Ouvrir CyberBot"
        title="CyberBot — Assistant Cybersécurité"
      >
        {state.open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            <circle cx="9" cy="10" r="1" fill="currentColor"/>
            <circle cx="12" cy="10" r="1" fill="currentColor"/>
            <circle cx="15" cy="10" r="1" fill="currentColor"/>
          </svg>
        )}
        <span style={styles.fabPulse} />
      </button>

      {/* ── Chat panel ── */}
      {state.open && (
        <div style={styles.panel} className={className}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <div style={styles.avatar}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div>
                <div style={styles.headerTitle}>CyberBot</div>
                <div style={styles.headerSub}>
                  Assistant Cybersécurité • RAG actif
                  {voiceSupport && (
                    <span style={{ marginLeft: '6px', color: '#34d399' }}>• 🎤 Vocal actif</span>
                  )}
                </div>
              </div>
            </div>
            <div style={styles.headerActions}>
              {speaking && (
                <button onClick={stopSpeaking} style={styles.iconBtn} title="Arrêter la lecture">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"/>
                    <rect x="14" y="4" width="4" height="16"/>
                  </svg>
                </button>
              )}
              <button onClick={() => dispatch({ type: 'CLEAR' })} style={styles.iconBtn} title="Effacer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14H6L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/>
                  <path d="M9 6V4h6v2"/>
                </svg>
              </button>
              <button onClick={toggleOpen} style={styles.iconBtn} title="Fermer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={styles.messages}>
            {state.messages.map((m) => (
              <div key={m.id} style={{
                display: 'flex', flexDirection: 'column',
                alignItems: m.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: '12px',
              }}>
                <div style={
                  m.role === 'user'    ? styles.userBubble :
                  m.offTopic           ? styles.offTopicBubble :
                                         styles.botBubble
                }>
                  {m.role === 'assistant' ? (
                    <span dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }} />
                  ) : (
                    m.content
                  )}
                  {m.role === 'assistant' && m.ragUsed && (
                    <RagBadge score={m.ragScore} />
                  )}
                </div>
                <span style={styles.timestamp}>{formatTime(m.ts)}</span>
              </div>
            ))}

            {/* Typing indicator */}
            {state.loading && (
              <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ ...styles.botBubble, padding: '12px 16px' }}>
                  <span className="cyberbot-typing">
                    <span/><span/><span/>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div style={styles.inputArea}>

            {/* Bannière permission microphone */}
            {showMicBanner && (
              <MicPermissionBanner
                onRequest={async () => {
                  await requestMicPermission();
                  setShowMicBanner(false);
                }}
              />
            )}

            {/* Quick suggestions */}
            {state.messages.length === 1 && (
              <div style={styles.suggestions}>
                {SUGGESTIONS.map((s) => (
                  <button key={s} style={styles.suggestionChip} onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div style={styles.inputRow}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Posez votre question en cybersécurité…"
                style={styles.textarea}
                rows={1}
                disabled={state.loading}
              />

              {/* Bouton micro — visible si vocal supporté */}
              {voiceSupport && (
                <button
                  className="cyberbot-action-btn"
                  onClick={handleMicClick}
                  style={
                    listening
                      ? { background: '#ef4444', border: '1px solid #ef4444', color: '#fff', animation: 'listeningPulse 1s infinite' }
                      : micPermission === 'denied'
                        ? { background: 'rgba(251,113,133,0.15)', border: '1px solid rgba(251,113,133,0.4)', color: '#fda4af' }
                        : {}
                  }
                  title={
                    listening           ? 'Cliquez pour arrêter l\'écoute' :
                    micPermission === 'denied' ? 'Microphone refusé — autorisez-le dans les paramètres' :
                                          'Cliquez pour parler'
                  }
                  disabled={state.loading}
                >
                  {micPermission === 'denied' ? (
                    /* Icône barré si refusé */
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="1" y1="1" x2="23" y2="23"/>
                      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
                      <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
                      <line x1="12" y1="19" x2="12" y2="23"/>
                      <line x1="8" y1="23" x2="16" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill={listening ? '#fff' : 'currentColor'}>
                      <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z"/>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" fill="none"
                        stroke={listening ? '#fff' : 'currentColor'} strokeWidth="2" strokeLinecap="round"/>
                      <line x1="12" y1="19" x2="12" y2="23"
                        stroke={listening ? '#fff' : 'currentColor'} strokeWidth="2" strokeLinecap="round"/>
                      <line x1="8" y1="23" x2="16" y2="23"
                        stroke={listening ? '#fff' : 'currentColor'} strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  )}
                </button>
              )}

              {/* Bouton envoyer */}
              <button
                className="cyberbot-send-btn"
                onClick={() => sendMessage()}
                disabled={state.loading || !input.trim()}
                title="Envoyer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>

            {/* Barre d'écoute */}
            {listening && (
              <div style={styles.listeningBar}>
                <span style={styles.listeningDot}/>
                Écoute en cours… cliquez à nouveau sur le micro pour envoyer
              </div>
            )}

            {/* Erreur vocale */}
            {voiceError && !listening && (
              <div style={styles.voiceErrorBar}>
                {voiceError}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        @keyframes cyberPulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50%       { transform: scale(1.5); opacity: 0; }
        }
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40%           { transform: translateY(-6px); }
        }
        @keyframes panelSlide {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
        @keyframes listeningPulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.4; }
        }
        .cyberbot-typing span {
          display: inline-block;
          width: 7px; height: 7px;
          background: #06b6d4;
          border-radius: 50%;
          margin: 0 2px;
          animation: dot-bounce 1.2s infinite;
        }
        .cyberbot-typing span:nth-child(2) { animation-delay: 0.2s; }
        .cyberbot-typing span:nth-child(3) { animation-delay: 0.4s; }
        .cyberbot-action-btn {
          all: unset;
          box-sizing: border-box;
          width: 40px; height: 40px;
          border-radius: 10px;
          border: 1px solid rgba(6,182,212,0.18);
          background: #334155;
          color: #94a3b8;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        .cyberbot-action-btn:hover:not(:disabled) {
          background: rgba(6,182,212,0.15);
          color: #06b6d4;
          border-color: rgba(6,182,212,0.4);
        }
        .cyberbot-action-btn:disabled { cursor: not-allowed; }
        .cyberbot-send-btn {
          all: unset;
          box-sizing: border-box;
          width: 40px; height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #06b6d4, #0891b2);
          color: #fff;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: opacity 0.15s;
        }
        .cyberbot-send-btn:disabled { cursor: not-allowed; opacity: 0.45; }
      `}</style>
    </>
  );
}

/* ─────────────── Styles ─────────────── */
const CYAN   = '#06b6d4';
const DARK   = '#0f172a';
const DARK2  = '#1e293b';
const DARK3  = '#334155';
const BORDER = 'rgba(6,182,212,0.18)';

const styles = {
  fab: {
    position: 'fixed', bottom: '28px', right: '28px',
    width: '56px', height: '56px', borderRadius: '50%',
    background: `linear-gradient(135deg, ${CYAN}, #0891b2)`,
    border: 'none', color: '#fff', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: `0 4px 24px rgba(6,182,212,0.45)`,
    zIndex: 9999, transition: 'transform 0.2s, box-shadow 0.2s',
  },
  fabPulse: {
    position: 'absolute', top: '-2px', right: '-2px',
    width: '14px', height: '14px', borderRadius: '50%',
    background: '#22d3ee', animation: 'cyberPulse 2s infinite',
  },
  panel: {
    position: 'fixed', bottom: '96px', right: '28px',
    width: '385px', maxWidth: 'calc(100vw - 40px)',
    height: '590px', maxHeight: 'calc(100vh - 120px)',
    display: 'flex', flexDirection: 'column',
    background: DARK, border: `1px solid ${BORDER}`,
    borderRadius: '20px', overflow: 'hidden',
    boxShadow: `0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px ${BORDER}`,
    zIndex: 9998, animation: 'panelSlide 0.25s ease-out',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 16px',
    background: `linear-gradient(135deg, ${DARK2}, ${DARK})`,
    borderBottom: `1px solid ${BORDER}`, flexShrink: 0,
  },
  headerLeft:    { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '36px', height: '36px', borderRadius: '10px',
    background: `linear-gradient(135deg, ${CYAN}22, ${CYAN}44)`,
    border: `1px solid ${CYAN}44`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: CYAN,
  },
  headerTitle:   { fontSize: '14px', fontWeight: 700, color: '#f1f5f9', letterSpacing: '0.02em' },
  headerSub:     { fontSize: '11px', color: `${CYAN}cc`, marginTop: '1px' },
  headerActions: { display: 'flex', gap: '4px' },
  iconBtn: {
    background: 'transparent', border: 'none', color: '#94a3b8',
    cursor: 'pointer', padding: '6px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.15s, color 0.15s',
  },
  messages: {
    flex: 1, overflowY: 'auto', padding: '16px',
    display: 'flex', flexDirection: 'column',
    scrollbarWidth: 'thin', scrollbarColor: `${DARK3} transparent`,
  },
  botBubble: {
    maxWidth: '88%', background: DARK2, border: `1px solid ${BORDER}`,
    color: '#e2e8f0', borderRadius: '4px 16px 16px 16px',
    padding: '10px 14px', fontSize: '13.5px', lineHeight: '1.55',
  },
  userBubble: {
    maxWidth: '80%',
    background: `linear-gradient(135deg, ${CYAN}cc, #0891b2cc)`,
    color: '#fff', borderRadius: '16px 4px 16px 16px',
    padding: '10px 14px', fontSize: '13.5px', lineHeight: '1.55',
  },
  offTopicBubble: {
    maxWidth: '88%', background: 'rgba(251,113,133,0.12)',
    border: '1px solid rgba(251,113,133,0.3)', color: '#fda4af',
    borderRadius: '4px 16px 16px 16px',
    padding: '10px 14px', fontSize: '13.5px', lineHeight: '1.55',
  },
  timestamp: { fontSize: '10px', color: '#475569', marginTop: '3px', padding: '0 2px' },
  inputArea: {
    borderTop: `1px solid ${BORDER}`, background: DARK2,
    padding: '12px', flexShrink: 0,
  },
  httpWarningBar: {
    marginBottom: '8px', padding: '6px 10px',
    background: 'rgba(251,191,36,0.07)',
    border: '1px solid rgba(251,191,36,0.2)',
    borderRadius: '8px', fontSize: '11px', color: '#fbbf24',
  },
  suggestions:    { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' },
  suggestionChip: {
    background: `${CYAN}14`, border: `1px solid ${CYAN}33`,
    color: CYAN, borderRadius: '20px', padding: '5px 12px',
    fontSize: '11.5px', cursor: 'pointer', transition: 'background 0.15s',
    whiteSpace: 'nowrap',
  },
  inputRow: { display: 'flex', gap: '8px', alignItems: 'flex-end' },
  textarea: {
    flex: 1, background: DARK3, border: `1px solid ${BORDER}`,
    borderRadius: '12px', color: '#f1f5f9',
    padding: '10px 14px', fontSize: '13.5px', resize: 'none',
    outline: 'none', fontFamily: 'inherit', lineHeight: '1.45',
    maxHeight: '90px', overflowY: 'auto', scrollbarWidth: 'thin',
  },
  listeningBar: {
    display: 'flex', alignItems: 'center', gap: '6px',
    marginTop: '8px', fontSize: '11.5px', color: '#ef4444',
    padding: '6px 10px', background: 'rgba(239,68,68,0.08)',
    borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)',
  },
  listeningDot: {
    width: '7px', height: '7px', borderRadius: '50%',
    background: '#ef4444', display: 'inline-block',
    animation: 'listeningPulse 1s infinite',
  },
  voiceErrorBar: {
    display: 'flex', alignItems: 'center', gap: '6px',
    marginTop: '8px', fontSize: '11.5px', color: '#fbbf24',
    padding: '6px 10px', background: 'rgba(251,191,36,0.08)',
    borderRadius: '8px', border: '1px solid rgba(251,191,36,0.25)',
  },
};



