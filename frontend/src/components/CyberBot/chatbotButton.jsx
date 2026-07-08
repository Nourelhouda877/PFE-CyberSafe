import { useState, useRef, useEffect, useCallback, useReducer } from 'react';
import { sendChatMessage, fetchChatHistory, clearChatHistory } from '../../services/ChatbotService';

/* ── Markdown renderer ── */
function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background:rgba(6,182,212,0.15);padding:1px 5px;border-radius:4px;font-size:12px">$1</code>')
    .replace(/^[-•] (.+)/gm, '<li style="margin:3px 0">$1</li>')
    .replace(/(<li.*<\/li>)/gs, '<ul style="margin:6px 0;padding-left:18px">$1</ul>')
    .replace(/\n/g, '<br/>');
}

/* ── Reducer ── */
const WELCOME = {
  id: 'w', role: 'assistant',
  content: '👋 Bonjour ! Je suis **CyberBot**, votre assistant cybersécurité. Posez-moi vos questions !',
  ts: new Date(),
};

function reducer(state, action) {
  switch (action.type) {
    case 'OPEN':    return { ...state, open: true };
    case 'CLOSE':   return { ...state, open: false };
    case 'ADD':     return { ...state, messages: [...state.messages, action.msg] };
    case 'LOADING': return { ...state, loading: action.v };
    case 'CLEAR':        return { ...state, messages: [WELCOME] };
    case 'LOAD_HISTORY': return { ...state, messages: [WELCOME, ...action.messages] };
    default:             return state;
  }
}

/* ── Main Component ── */
export default function ChatbotButton({ accentColor = '#06b6d4', position = {} }) {
  const [state, dispatch] = useReducer(reducer, { open: false, messages: [WELCOME], loading: false });
  const [input, setInput] = useState('');
  const endRef     = useRef(null);
  const inputRef   = useRef(null);

  // ── Voice state ──
  const [listening,  setListening]  = useState(false);
  const [speaking,   setSpeaking]   = useState(false);
  const [supported,  setSupported]  = useState(false);
  const [voiceError, setVoiceError] = useState(null);
  const recRef = useRef(null);

  // Web Speech API — désactivée sur HTTP (Edge/Chrome bloquent en non-HTTPS)
  const isSecure = window.location.protocol === 'https:';
  const voiceAvailable = supported && isSecure;

  // ── Single master ref for sending — updated every render ──
  const masterSendRef = useRef(null);

  // ── Chargement de l'historique depuis le backend au montage ──
  useEffect(() => {
    async function loadHistory() {
      const history = await fetchChatHistory();
      if (!history || history.length === 0) return;

      // Convertir les logs backend en messages frontend
      const historyMessages = [];
      history.forEach((entry, index) => {
        // Message utilisateur
        historyMessages.push({
          id: `hist-user-${entry.id}`,
          role: 'user',
          content: entry.userMessage,
          ts: new Date(entry.timestamp),
        });
        // Réponse du bot
        historyMessages.push({
          id: `hist-bot-${entry.id}`,
          role: 'assistant',
          content: entry.botResponse,
          ts: new Date(entry.timestamp),
        });
      });

      dispatch({ type: 'LOAD_HISTORY', messages: historyMessages });
    }
    loadHistory();
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [state.messages, state.loading]);

  // ── speak ──
  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      text.replace(/<[^>]+>/g, '').replace(/\*+/g, '')
    );
    u.lang = 'fr-FR'; u.rate = 0.95;
    u.onstart = () => setSpeaking(true);
    u.onend   = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, []);

  const stopSpeak = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  // ── getHistory always reads latest state ──
  const stateRef = useRef(state);
  stateRef.current = state;
  const getHistory = () =>
    stateRef.current.messages
      .filter(m => m.id !== 'w')
      .map(m => ({ role: m.role, content: m.content }));

  // ── send — uses masterSendRef so voice can always call it ──
  const speakRef = useRef(speak);
  speakRef.current = speak;

  const send = async (txt) => {
    const msg = typeof txt === 'string' && txt.trim() ? txt.trim() : input.trim();
    console.log('[CyberBot] send called, msg:', msg, 'loading:', stateRef.current.loading);
    if (!msg || stateRef.current.loading) return;
    setInput('');
    dispatch({ type: 'ADD', msg: { id: Date.now(), role: 'user', content: msg, ts: new Date() } });
    dispatch({ type: 'LOADING', v: true });
    const res = await sendChatMessage(msg, getHistory());
    dispatch({ type: 'ADD', msg: { id: Date.now() + 1, role: 'assistant', content: res.reply || '...', offTopic: res.offTopic, ts: new Date() } });
    dispatch({ type: 'LOADING', v: false });
    if (res.reply) speakRef.current?.(res.reply);
  };

  // ✅ Update master ref every render — voice uses this
  masterSendRef.current = send;

  // ── Voice setup — only once, reads masterSendRef on each result ──
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setSupported(true);
    const r = new SR();
    r.lang = 'fr-FR';
    r.continuous = false;
    r.interimResults = false;

    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      console.log('[CyberBot Voice] got transcript:', transcript);
      setInput(transcript);
      // ✅ masterSendRef.current is ALWAYS the latest send function
      masterSendRef.current(transcript);
    };

    r.onend = () => { setListening(false); };
    r.onerror = (e) => {
      setListening(false);
      const msgs = {
        network:     '🌐 Erreur réseau — la reconnaissance vocale nécessite HTTPS.',
        'not-allowed': '🎤 Microphone refusé dans les paramètres du navigateur.',
        'no-speech':   '🔇 Aucun son détecté — réessayez.',
        aborted:     null, // silence, c'est normal (relâcher le bouton)
      };
      const msg = msgs[e.error];
      if (msg !== null) {
        setVoiceError(msg || ('Erreur vocale : ' + e.error));
        setTimeout(() => setVoiceError(null), 4000);
      }
    };

    recRef.current = r;
    return () => { try { r.abort(); } catch(e) {} };
  }, []);

  const startListen = () => {
    if (!recRef.current || listening) return;
    try { recRef.current.start(); setListening(true); }
    catch(e) { console.warn('[CyberBot Voice] already started'); }
  };
  const stopListen = () => {
    try { recRef.current?.stop(); } catch(e) {}
    setListening(false);
  };

  const fmtTime = d => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const pos = { bottom: 24, right: 24, ...position };
  const suggestions = ["C'est quoi le phishing ?", "Mot de passe sécurisé ?", "C'est quoi un VPN ?"];

  return (
    <>
      <style>{`
        @keyframes cbPulse { 0%,100%{transform:scale(1);opacity:.6} 50%{transform:scale(1.6);opacity:0} }
        @keyframes cbSlide { from{opacity:0;transform:translateY(10px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes cbDot   { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }
        @keyframes cbListen{ 0%,100%{opacity:1} 50%{opacity:.3} }
        .cb-typing span { display:inline-block;width:7px;height:7px;background:${accentColor};border-radius:50%;margin:0 2px;animation:cbDot 1.2s infinite; }
        .cb-typing span:nth-child(2){animation-delay:.2s}
        .cb-typing span:nth-child(3){animation-delay:.4s}
        .cb-input:focus { outline:none; border-color:${accentColor}55 !important; box-shadow:0 0 0 2px ${accentColor}22; }
        .cb-chip:hover { background:${accentColor}25 !important; }
        .cb-icon-btn:hover { background:rgba(255,255,255,.08) !important; color:#e2e8f0 !important; }
        .cb-send-btn { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; justify-content:center; }
        .cb-send-btn:disabled { cursor:not-allowed; }
        .cb-mic-btn  { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; justify-content:center; }
        .cb-mic-btn:disabled  { cursor:not-allowed; }
      `}</style>

      {/* FAB button */}
      <button
        onClick={() => {
          if (!state.open) {
            window.dispatchEvent(new CustomEvent('cyberbot:open'));
          }
          dispatch({ type: state.open ? 'CLOSE' : 'OPEN' });
        }}
        style={{
          position:'fixed', bottom:pos.bottom, right:pos.right,
          width:52, height:52, borderRadius:'50%', border:'none', cursor:'pointer',
          background:`linear-gradient(135deg,${accentColor},${accentColor}bb)`,
          color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:`0 4px 20px ${accentColor}55`, zIndex:9000, transition:'transform .2s',
        }}
        title="CyberBot — Assistant Cybersécurité"
      >
        {state.open
          ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/></svg>
        }
        <span style={{ position:'absolute', top:0, right:0, width:12, height:12, borderRadius:'50%', background:'#22d3ee', animation:'cbPulse 2s infinite' }}/>
      </button>

      {/* Panel */}
      {state.open && (
        <div style={{
          position:'fixed', bottom: pos.bottom + 64, right: pos.right,
          width:360, maxWidth:'calc(100vw - 32px)',
          height:520, maxHeight:'calc(100vh - 110px)',
          display:'flex', flexDirection:'column',
          background:'#0f172a', border:'1px solid rgba(6,182,212,.18)',
          borderRadius:18, overflow:'hidden',
          boxShadow:'0 20px 60px rgba(0,0,0,.55)',
          zIndex:8999, animation:'cbSlide .22s ease-out',
          fontFamily:"'Segoe UI',system-ui,sans-serif",
        }}>

          {/* Header */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 14px', background:'#1e293b', borderBottom:'1px solid rgba(6,182,212,.15)', flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:9 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:`${accentColor}22`, border:`1px solid ${accentColor}44`, display:'flex', alignItems:'center', justifyContent:'center', color:accentColor }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:'#f1f5f9' }}>CyberBot</div>
                <div style={{ fontSize:10.5, color:`${accentColor}cc` }}>Assistant Cybersécurité • En ligne</div>
              </div>
            </div>
            <div style={{ display:'flex', gap:2 }}>
              {speaking && (
                <button className="cb-icon-btn" onClick={stopSpeak} title="Arrêter" style={{ background:'transparent', border:'none', color:'#64748b', cursor:'pointer', padding:'5px 6px', borderRadius:7, display:'flex', alignItems:'center' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                </button>
              )}
              <button className="cb-icon-btn" onClick={async () => { await clearChatHistory(); dispatch({ type:'CLEAR' }); }} title="Effacer la conversation" style={{ background:'transparent', border:'none', color:'#64748b', cursor:'pointer', padding:'5px 6px', borderRadius:7, display:'flex', alignItems:'center' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
              </button>
              <button className="cb-icon-btn" onClick={() => dispatch({ type:'CLOSE' })} title="Fermer" style={{ background:'transparent', border:'none', color:'#64748b', cursor:'pointer', padding:'5px 6px', borderRadius:7, display:'flex', alignItems:'center' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', padding:'14px', display:'flex', flexDirection:'column', scrollbarWidth:'thin', scrollbarColor:'#334155 transparent' }}>
            {state.messages.map(m => (
              <div key={m.id} style={{ display:'flex', flexDirection:'column', alignItems: m.role==='user' ? 'flex-end' : 'flex-start', marginBottom:10 }}>
                <div style={m.role==='user'
                  ? { maxWidth:'80%', background:`linear-gradient(135deg,${accentColor}cc,${accentColor}99)`, color:'#fff', borderRadius:'14px 3px 14px 14px', padding:'9px 13px', fontSize:13, lineHeight:1.5 }
                  : m.offTopic
                    ? { maxWidth:'88%', background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.25)', color:'#fca5a5', borderRadius:'3px 14px 14px 14px', padding:'9px 13px', fontSize:13, lineHeight:1.5 }
                    : { maxWidth:'88%', background:'#1e293b', border:'1px solid rgba(6,182,212,.14)', color:'#e2e8f0', borderRadius:'3px 14px 14px 14px', padding:'9px 13px', fontSize:13, lineHeight:1.5 }
                }>
                  {m.role==='assistant'
                    ? <span dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }}/>
                    : m.content}
                </div>
                <span style={{ fontSize:10, color:'#475569', marginTop:2, padding:'0 2px' }}>{fmtTime(m.ts)}</span>
              </div>
            ))}
            {state.loading && (
              <div style={{ display:'flex', marginBottom:10 }}>
                <div style={{ background:'#1e293b', border:'1px solid rgba(6,182,212,.14)', borderRadius:'3px 14px 14px 14px', padding:'11px 15px' }}>
                  <span className="cb-typing"><span/><span/><span/></span>
                </div>
              </div>
            )}
            <div ref={endRef}/>
          </div>

          {/* Input */}
          <div style={{ borderTop:'1px solid rgba(6,182,212,.12)', background:'#1e293b', padding:'10px 12px', flexShrink:0 }}>
            {state.messages.length === 1 && (
              <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:8 }}>
                {suggestions.map(s => (
                  <button key={s} className="cb-chip" onClick={() => send(s)}
                    style={{ background:`${accentColor}14`, border:`1px solid ${accentColor}28`, color:accentColor, borderRadius:20, padding:'4px 10px', fontSize:11.5, cursor:'pointer', transition:'background .15s' }}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div style={{ display:'flex', gap:7, alignItems:'flex-end' }}>
              <textarea
                ref={inputRef}
                className="cb-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Posez votre question…"
                rows={1}
                disabled={state.loading}
                style={{ flex:1, background:'#0f172a', border:'1px solid rgba(6,182,212,.18)', borderRadius:10, color:'#f1f5f9', padding:'8px 11px', fontSize:13, resize:'none', fontFamily:'inherit', lineHeight:1.4, maxHeight:80, overflowY:'auto', scrollbarWidth:'thin' }}
              />
              {voiceAvailable && (
                <button
                  className="cb-mic-btn"
                  onMouseDown={startListen}
                  onMouseUp={stopListen}
                  onTouchStart={startListen}
                  onTouchEnd={stopListen}
                  disabled={state.loading}
                  title={listening ? 'Relâchez pour envoyer' : 'Maintenir pour parler (voix)'}
                  style={{ width:36, height:36, borderRadius:9, border:`1px solid ${listening ? '#ef4444' : 'rgba(6,182,212,.2)'}`, background: listening ? '#ef4444' : '#0f172a', color: listening ? '#fff' : '#64748b', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, animation: listening ? 'cbListen 1s infinite' : 'none' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill={listening?'#fff':'currentColor'}>
                    <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" fill="none" stroke={listening?'#fff':'currentColor'} strokeWidth="2" strokeLinecap="round"/>
                    <line x1="12" y1="19" x2="12" y2="23" stroke={listening?'#fff':'currentColor'} strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              )}
              <button
                className="cb-send-btn"
                onClick={() => send()}
                disabled={state.loading || !input.trim()}
                style={{ width:36, height:36, borderRadius:9, border:'none', background:`linear-gradient(135deg,${accentColor},${accentColor}aa)`, color:'#fff', cursor: (!input.trim()||state.loading) ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, opacity: (!input.trim()||state.loading)?0.45:1 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
            {listening && (
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:7, fontSize:11, color:'#ef4444', background:'rgba(239,68,68,.08)', border:'1px solid rgba(239,68,68,.2)', borderRadius:7, padding:'5px 9px' }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:'#ef4444', display:'inline-block', animation:'cbListen 1s infinite' }}/>
                Écoute… relâchez pour envoyer
              </div>
            )}
            {voiceError && !listening && (
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:7, fontSize:11, color:'#fbbf24', background:'rgba(251,191,36,.08)', border:'1px solid rgba(251,191,36,.25)', borderRadius:7, padding:'5px 9px' }}>
                {voiceError}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}














































