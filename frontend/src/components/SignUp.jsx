import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const RECAPTCHA_SITE_KEY = '6LfNTOcsAAAAAEQkzR7McD9F8wiE-MYsDG9DHAN4';

const Shield = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);

const ChevronRight = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
  </svg>
);

// ✅ Logo Google inline SVG
const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

// ✅ Logo Facebook inline SVG (corrigé)
const FacebookIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1877F2">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

export default function SignUp() {
  const navigate = useNavigate();

  const [prenom, setPrenom]           = useState('');
  const [fullName, setFullName]       = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [profil, setProfil]           = useState('ENFANT');
  const [profession, setProfession]   = useState('');
  const [age, setAge]                 = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);
  const [success, setSuccess]         = useState(null);

  // ── reCAPTCHA ────────────────────────────────────────────────────────────────
  const recaptchaRef                  = useRef(null);
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [recaptchaError, setRecaptchaError] = useState(false);

  useEffect(() => {
    if (document.getElementById('recaptcha-script')) return;
    const script = document.createElement('script');
    script.id  = 'recaptcha-script';
    script.src = 'https://www.google.com/recaptcha/api.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  window.onRecaptchaSuccess = (token) => {
    setRecaptchaToken(token);
    setRecaptchaError(false);
  };
  window.onRecaptchaExpired = () => {
    setRecaptchaToken(null);
  };
  // ─────────────────────────────────────────────────────────────────────────────

  const [oauthProvider, setOauthProvider]     = useState(null);
  const [oauthProfil, setOauthProfil]         = useState('ENFANT');
  const [oauthAge, setOauthAge]               = useState('');
  const [oauthProfession, setOauthProfession] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorParam = params.get('error');
    if (errorParam === 'already_exists') {
      setError('Un compte existe déjà avec cet email Google/Facebook. Veuillez vous connecter.');
    } else if (errorParam === 'role_required') {
      setError('Le profil (Enfant ou Professionnel) est requis pour l\'inscription.');
    } else if (errorParam === 'not_registered') {
      setError('Aucun compte trouvé. Veuillez d\'abord vous inscrire.');
    }
    if (errorParam) {
      params.delete('error');
      window.history.replaceState({}, document.title,
        window.location.pathname + (params.toString() ? '?' + params.toString() : ''));
    }
  }, []);

  const validate = () => {
    if (!prenom.trim()) return 'Le prénom est requis.';
    if (!fullName.trim()) return 'Le nom est requis.';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) return 'Email non valide.';
    if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (password !== confirm) return 'La confirmation du mot de passe ne correspond pas.';
    if (profil === 'PROFESSIONNEL' && !profession.trim()) return 'La profession est requise pour les professionnels.';
    if (profil === 'ENFANT' && (!age || isNaN(parseInt(age)) || parseInt(age) <= 0)) return "L'âge valide est requis pour les enfants.";
    return null;
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const v = validate();
    if (v) { setError(v); return; }

    if (!recaptchaToken) {
      setRecaptchaError(true);
      return;
    }
    setLoading(true);
    try {
      const nom    = fullName.trim();
      const payload = {
        email, password, prenom: prenom.trim(), nom,
        profil, role: profil,
        profession: profil === 'PROFESSIONNEL' ? profession : '',
        age: profil === 'ENFANT' ? (age ? parseInt(age) : null) : null,
        recaptchaToken,
      };
      const res = await api.post('/auth/register', payload);
      const token = res.data.accessToken;
      if (token) localStorage.setItem('accessToken', token);
      localStorage.removeItem('userLevel');
      localStorage.setItem('userPrenom', prenom.trim());
      localStorage.setItem('userNom', nom);
      setSuccess("Inscription réussie — redirection vers le quiz...");
      setTimeout(() => {
        if (profil === 'ENFANT')             navigate('/EnfantQuiz');
        else if (profil === 'PROFESSIONNEL') navigate('/ProfessionalQuiz');
        else                                 navigate('/profile');
      }, 800);
    } catch (err) {
      console.error('Signup error:', err);
      if (err.request && !err.response) {
        setError("Network error: impossible de contacter le serveur.");
      } else {
        const data = err?.response?.data;
        const msg = typeof data === 'string'
          ? data
          : data?.message || data?.error || err.message || "Erreur lors de l'inscription";
        setError(msg);
      }
    } finally {
      setLoading(false);
      if (window.grecaptcha) window.grecaptcha.reset();
      setRecaptchaToken(null);
    }
  };

  const handleOAuth = (provider) => {
    setError(null);
    setOauthProvider(provider);
  };

  const handleOAuthConfirm = () => {
    if (oauthProfil === 'ENFANT' && (!oauthAge || isNaN(parseInt(oauthAge)) || parseInt(oauthAge) <= 0)) {
      setError("L'âge valide est requis.");
      return;
    }
    if (oauthProfil === 'PROFESSIONNEL' && !oauthProfession.trim()) {
      setError("La profession est requise.");
      return;
    }
    setError(null);

    const isSecure = window.location.protocol === 'https:';
    const sameSiteAttr = isSecure ? 'SameSite=None; Secure' : 'SameSite=Lax';

    document.cookie = `oauth_mode=register; path=/; max-age=300; ${sameSiteAttr}`;
    document.cookie = `oauth_role=${oauthProfil}; path=/; max-age=300; ${sameSiteAttr}`;

    if (oauthProfil === 'ENFANT') {
      document.cookie = `oauth_age=${oauthAge}; path=/; max-age=300; ${sameSiteAttr}`;
      document.cookie = `oauth_profession=; path=/; max-age=0`;
    } else {
      document.cookie = `oauth_profession=${encodeURIComponent(oauthProfession.trim())}; path=/; max-age=300; ${sameSiteAttr}`;
      document.cookie = `oauth_age=; path=/; max-age=0`;
    }

    sessionStorage.setItem('oauth_pending_mode', 'register');
    sessionStorage.setItem('oauth_pending_role', oauthProfil);
    sessionStorage.setItem('oauth_pending_age', oauthProfil === 'ENFANT' ? oauthAge : '');
    sessionStorage.setItem('oauth_pending_profession', oauthProfil === 'PROFESSIONNEL' ? oauthProfession.trim() : '');

    const base = api.defaults.baseURL || '';
    window.location.href = `${base}/oauth2/authorization/${oauthProvider}`;
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-hidden flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;}
        body{font-family:'Outfit',sans-serif;}
        .orbitron{font-family:'Orbitron',sans-serif;}
        @keyframes float{0%,100%{transform:translateY(0px) rotate(0deg)}50%{transform:translateY(-20px) rotate(5deg)}}
        @keyframes slide-in-left{from{opacity:0;transform:translateX(-50px)}to{opacity:1;transform:translateX(0)}}
        @keyframes slide-in-right{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:translateX(0)}}
        @keyframes scan-line{0%{transform:translateY(-100%)}100%{transform:translateY(100%)}}
        .animate-float{animation:float 6s ease-in-out infinite;}
        .animate-slide-in-left{animation:slide-in-left 0.8s ease-out forwards;}
        .animate-slide-in-right{animation:slide-in-right 0.8s ease-out forwards;}
        .grid-pattern{background-image:linear-gradient(rgba(59,130,246,0.1) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.1) 1px,transparent 1px);background-size:50px 50px;}
        .scan-line{position:absolute;width:100%;height:2px;background:linear-gradient(90deg,transparent,rgba(59,130,246,0.8),transparent);animation:scan-line 4s linear infinite;}
        .glass-morphism{background:rgba(255,255,255,0.05);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.1);}
        .gradient-text{background:linear-gradient(135deg,#3b82f6,#8b5cf6,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
      `}</style>

      {/* OAuth Popup */}
      {oauthProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-morphism rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-white/20">
            <h3 className="text-lg font-bold orbitron text-white mb-1 text-center">
              {oauthProvider === 'google' ? (
                <span className="flex items-center justify-center gap-2"><GoogleIcon /> Google</span>
              ) : (
                <span className="flex items-center justify-center gap-2"><FacebookIcon /> Facebook</span>
              )}
            </h3>
            <p className="text-xs text-gray-400 text-center mb-4">Quelques informations supplémentaires</p>

            {error && (
              <div className="mb-3 p-2 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-xs">{error}</div>
            )}

            <div className="mb-3">
              <label className="block text-xs font-semibold text-gray-200 mb-1">Profil</label>
              <select value={oauthProfil} onChange={e => setOauthProfil(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="ENFANT" className="bg-slate-800">👶 Enfant</option>
                <option value="PROFESSIONNEL" className="bg-slate-800">👨‍💼 Professionnel</option>
              </select>
            </div>

            {oauthProfil === 'ENFANT' && (
              <div className="mb-3">
                <label className="block text-xs font-semibold text-gray-200 mb-1">Âge</label>
                <input value={oauthAge} onChange={e => setOauthAge(e.target.value)}
                  placeholder="Ex: 10" type="number"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
            )}

            {oauthProfil === 'PROFESSIONNEL' && (
              <div className="mb-3">
                <label className="block text-xs font-semibold text-gray-200 mb-1">Profession</label>
                <input value={oauthProfession} onChange={e => setOauthProfession(e.target.value)}
                  placeholder="Ingénieur sécurité"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <button onClick={() => { setOauthProvider(null); setError(null); }}
                className="flex-1 py-2 rounded-lg border border-white/20 text-gray-300 text-sm hover:bg-white/10 transition-all">
                Annuler
              </button>
              <button onClick={handleOAuthConfirm}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-sm hover:scale-105 transition-all">
                Continuer
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 grid-pattern opacity-30"></div>
        <div className="scan-line"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'1s'}}></div>
        <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'2s'}}></div>
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-6 animate-slide-in-left">
            <h1 className="text-4xl md:text-5xl font-black orbitron mb-2 gradient-text">Rejoignez SafeCyber</h1>
            <p className="text-base text-gray-300">Créez votre compte et commencez</p>
          </div>

          <div className="glass-morphism rounded-2xl p-6 shadow-2xl border-white/20 animate-slide-in-right overflow-y-auto max-h-[calc(100vh-250px)]">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
            </div>

            {error && !oauthProvider && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-xs">{error}</div>
            )}
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-xs">{success}</div>
            )}

            <form onSubmit={handleSignUp} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Profil</label>
                <select value={profil} onChange={e => setProfil(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all">
                  <option value="ENFANT" className="bg-slate-800">👶 Enfant</option>
                  <option value="PROFESSIONNEL" className="bg-slate-800">👨‍💼 Professionnel</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Prénom</label>
                  <input value={prenom} onChange={e => setPrenom(e.target.value)} placeholder="Alice"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Nom</label>
                  <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Dupont"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@exemple.com"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Mot de passe</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 8 caractères"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
              </div>
              {profil === 'PROFESSIONNEL' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Profession</label>
                  <input value={profession} onChange={e => setProfession(e.target.value)} placeholder="Ingénieur sécurité"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
                </div>
              )}
              {profil === 'ENFANT' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Âge</label>
                  <input value={age} onChange={e => setAge(e.target.value)} placeholder="Ex: 10"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Confirmation</label>
                <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Confirmez le mot de passe"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
              </div>

              {/* ── Google reCAPTCHA v2 ───────────────────────────────────── */}
              <div className="flex flex-col items-center gap-1">
                <div
                  ref={recaptchaRef}
                  className="g-recaptcha"
                  data-sitekey={RECAPTCHA_SITE_KEY}
                  data-callback="onRecaptchaSuccess"
                  data-expired-callback="onRecaptchaExpired"
                  data-theme="dark"
                ></div>
                {recaptchaError && (
                  <p className="text-red-400 text-xs mt-1 text-center">
                    ❌ Veuillez cocher la case "Je ne suis pas un robot".
                  </p>
                )}
              </div>
              {/* ─────────────────────────────────────────────────────────── */}

              <button type="submit" disabled={loading}
                className="w-full py-2 px-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed mt-3 text-sm">
                {loading ? 'Inscription...' : "S'inscrire"}
              </button>
            </form>

            <div className="my-3 flex items-center gap-2">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-gray-400">ou</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* ✅ Boutons OAuth avec SVG inline (pas d'URL externe) */}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => handleOAuth('google')}
                className="flex items-center justify-center gap-2 py-2 px-2 glass-morphism rounded-lg hover:bg-white/20 transition-all border-white/20 text-xs font-semibold">
                <GoogleIcon />
                <span>Google</span>
              </button>
              <button type="button" onClick={() => handleOAuth('facebook')}
                className="flex items-center justify-center gap-2 py-2 px-2 glass-morphism rounded-lg hover:bg-white/20 transition-all border-white/20 text-xs font-semibold">
                <FacebookIcon />
                <span>Facebook</span>
              </button>
            </div>

            <p className="text-center text-xs text-gray-400 mt-3">
              En vous inscrivant, vous acceptez nos<br/>
              <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">conditions générales</a>
            </p>
          </div>

          <div className="text-center mt-4 animate-slide-in-left" style={{animationDelay:'0.2s'}}>
            <p className="text-gray-300 text-sm">
              Vous avez déjà un compte ?
              <button onClick={() => navigate('/login')}
                className="ml-1 inline-flex items-center gap-1 font-bold text-blue-400 hover:text-blue-300 transition-colors text-sm">
                Se connecter <ChevronRight className="w-3 h-3" />
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}






