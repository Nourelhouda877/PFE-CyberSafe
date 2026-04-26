//src/components/SignUp.jsx
// CORRIGÉ : age → ENFANT uniquement | profession → PROFESSIONNEL uniquement
// OAuth cookies étendus : oauth_age + oauth_profession envoyés au backend

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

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

export default function SignUp() {
  const navigate = useNavigate();

  const [nom, setNom]                 = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [profil, setProfil]           = useState('ENFANT');
  const [profession, setProfession]   = useState('');
  const [age, setAge]                 = useState('');
  const [loading, setLoading]         = useState(false);

  // Read error from URL query param (e.g. after failed Google OAuth on register)
  const _urlParams = new URLSearchParams(window.location.search);
  const _urlError = _urlParams.get('error');
  const _oauthErrorMessages = {
    already_exists: 'Un compte existe déjà avec cet email Google. Veuillez vous connecter.',
    role_required: 'Le rôle est requis pour créer un compte Google.',
  };
  const [error, setError]   = useState(_urlError ? (_oauthErrorMessages[_urlError] || 'Erreur Google OAuth.') : null);
  const [success, setSuccess] = useState(null);

  // OAuth popup state
  const [oauthProvider, setOauthProvider]     = useState(null);
  const [oauthProfil, setOauthProfil]         = useState('ENFANT');
  const [oauthAge, setOauthAge]               = useState('');
  const [oauthProfession, setOauthProfession] = useState('');

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    if (!nom.trim())    return 'Le nom est requis.';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) return 'Email non valide.';
    if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (password !== confirm) return 'La confirmation du mot de passe ne correspond pas.';

    // ENFANT : âge requis
    if (profil === 'ENFANT') {
      if (!age || isNaN(parseInt(age)) || parseInt(age) <= 0) return "L'âge est requis pour les enfants.";
    }
    // PROFESSIONNEL : profession requise
    if (profil === 'PROFESSIONNEL') {
      if (!profession.trim()) return 'La profession est requise pour les professionnels.';
    }
    return null;
  };

  // ── Normal registration ───────────────────────────────────────────────────
  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const v = validate();
    if (v) { setError(v); return; }

    setLoading(true);
    try {
      const payload = {
        email,
        password,
        nom:    nom.trim(),
        profil,
        role:   profil,   // role mirrors profil
        // niveau intentionally omitted → quiz determines it
        // ENFANT : age only
        ...(profil === 'ENFANT'         && { age: parseInt(age) }),
        // PROFESSIONNEL : profession only
        ...(profil === 'PROFESSIONNEL'  && { profession: profession.trim() }),
      };

      const res = await api.post('/auth/register', payload);
      const token = res.data.accessToken;

      if (token) localStorage.setItem('accessToken', token);
      // Clear any stale level so OAuthTokenHandler always routes to quiz
      localStorage.removeItem('userLevel');
      localStorage.setItem('userNom', nom.trim());

      setSuccess("Inscription réussie — redirection vers le quiz...");

      setTimeout(() => {
        if (profil === 'ENFANT')            navigate('/EnfantQuiz');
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
    }
  };

  // ── OAuth popup handlers ──────────────────────────────────────────────────
  const handleOAuth = (provider) => {
    setError(null);
    setOauthProvider(provider);
    setOauthProfil('ENFANT');
    setOauthAge('');
    setOauthProfession('');
  };

  const handleOAuthConfirm = () => {
    setError(null);

    // Validate popup fields based on chosen profil
    if (oauthProfil === 'ENFANT') {
      if (!oauthAge || isNaN(parseInt(oauthAge)) || parseInt(oauthAge) <= 0) {
        setError("L'âge valide est requis pour les enfants.");
        return;
      }
    }
    if (oauthProfil === 'PROFESSIONNEL') {
      if (!oauthProfession.trim()) {
        setError("La profession est requise.");
        return;
      }
    }

    // Set cookies so the backend OAuth handler knows role + extra fields
    const cookieOpts = '; path=/; max-age=300; SameSite=Lax';
    document.cookie = `oauth_mode=register${cookieOpts}`;
    document.cookie = `oauth_role=${oauthProfil}${cookieOpts}`;

    // Send age only for ENFANT
    if (oauthProfil === 'ENFANT') {
      document.cookie = `oauth_age=${oauthAge}${cookieOpts}`;
      document.cookie = `oauth_profession=${cookieOpts}`; // clear profession
    }
    // Send profession only for PROFESSIONNEL
    if (oauthProfil === 'PROFESSIONNEL') {
      document.cookie = `oauth_profession=${encodeURIComponent(oauthProfession.trim())}${cookieOpts}`;
      document.cookie = `oauth_age=${cookieOpts}`; // clear age
    }

    const base = api.defaults.baseURL || '';
    window.location.href = `${base}/oauth2/authorization/${oauthProvider}`;
  };

  // ── Render ────────────────────────────────────────────────────────────────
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
        .inp-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
      `}</style>

      {/* ── OAuth Popup ────────────────────────────────────────────────────── */}
      {oauthProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-morphism rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-white/20">
            <h3 className="text-lg font-bold orbitron text-white mb-1 text-center">
              Connexion avec {oauthProvider === 'google' ? '🔵 Google' : '🔷 Facebook'}
            </h3>
            <p className="text-xs text-gray-400 text-center mb-4">
              Quelques informations supplémentaires
            </p>

            {error && (
              <div className="mb-3 p-2 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-xs">{error}</div>
            )}

            {/* Profil selector */}
            <div className="mb-3">
              <label className="block text-xs font-semibold text-gray-200 mb-1">Profil</label>
              <select
                value={oauthProfil}
                onChange={e => { setOauthProfil(e.target.value); setOauthAge(''); setOauthProfession(''); setError(null); }}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ENFANT" className="bg-slate-800">👶 Enfant</option>
                <option value="PROFESSIONNEL" className="bg-slate-800">👨‍💼 Professionnel</option>
              </select>
            </div>

            {/* Age — ENFANT only */}
            {oauthProfil === 'ENFANT' && (
              <div className="mb-3">
                <label className="block text-xs font-semibold text-gray-200 mb-1">Âge *</label>
                <input
                  value={oauthAge}
                  onChange={e => setOauthAge(e.target.value)}
                  placeholder="Ex: 10"
                  type="number"
                  min="1"
                  max="17"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Profession — PROFESSIONNEL only */}
            {oauthProfil === 'PROFESSIONNEL' && (
              <div className="mb-3">
                <label className="block text-xs font-semibold text-gray-200 mb-1">Profession *</label>
                <input
                  value={oauthProfession}
                  onChange={e => setOauthProfession(e.target.value)}
                  placeholder="Ingénieur sécurité"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => { setOauthProvider(null); setError(null); }}
                className="flex-1 py-2 rounded-lg border border-white/20 text-gray-300 text-sm hover:bg-white/10 transition-all"
              >
                Annuler
              </button>
              <button
                onClick={handleOAuthConfirm}
                className="flex-1 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-sm hover:scale-105 transition-all"
              >
                Continuer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Background ──────────────────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 grid-pattern opacity-30"></div>
        <div className="scan-line"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'1s'}}></div>
        <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'2s'}}></div>
      </div>

      {/* ── Form ────────────────────────────────────────────────────────────── */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-6 animate-slide-in-left">
            <h1 className="text-4xl md:text-5xl font-black orbitron mb-2 gradient-text">Rejoignez SafeCyber</h1>
            <p className="text-base text-gray-300">Créez votre compte et commencez</p>
          </div>

          <div className="glass-morphism rounded-2xl p-6 shadow-2xl border-white/20 animate-slide-in-right overflow-y-auto max-h-[calc(100vh-220px)]">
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

              {/* Profil */}
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Profil</label>
                <select
                  value={profil}
                  onChange={e => { setProfil(e.target.value); setAge(''); setProfession(''); }}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="ENFANT" className="bg-slate-800">👶 Enfant</option>
                  <option value="PROFESSIONNEL" className="bg-slate-800">👨‍💼 Professionnel</option>
                </select>
              </div>

              {/* Nom */}
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Nom *</label>
                <input
                  value={nom}
                  onChange={e => setNom(e.target.value)}
                  placeholder="Dupont"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@exemple.com"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Âge — ENFANT uniquement */}
              {profil === 'ENFANT' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Âge *</label>
                  <input
                    type="number"
                    value={age}
                    onChange={e => setAge(e.target.value)}
                    placeholder="Ex: 10"
                    min="1"
                    max="17"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              )}

              {/* Profession — PROFESSIONNEL uniquement */}
              {profil === 'PROFESSIONNEL' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Profession *</label>
                  <input
                    value={profession}
                    onChange={e => setProfession(e.target.value)}
                    placeholder="Ingénieur sécurité"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              )}

              {/* Mot de passe */}
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Mot de passe *</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 caractères"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Confirmation */}
              <div>
                <label className="block text-xs font-semibold text-gray-200 mb-1">Confirmation *</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="Confirmez le mot de passe"
                  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed mt-3 text-sm"
              >
                {loading ? 'Inscription...' : "S'inscrire"}
              </button>
            </form>

            <div className="my-3 flex items-center gap-2">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-gray-400">ou</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleOAuth('google')}
                className="flex items-center justify-center gap-1 py-2 px-2 glass-morphism rounded-lg hover:bg-white/20 transition-all border-white/20 text-xs"
              >
                <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" className="w-4 h-4" />
                <span className="font-semibold hidden sm:inline">Google</span>
              </button>
              <button
                type="button"
                onClick={() => handleOAuth('facebook')}
                className="flex items-center justify-center gap-1 py-2 px-2 glass-morphism rounded-lg hover:bg-white/20 transition-all border-white/20 text-xs"
              >
                <img src="https://www.svgrepo.com/show/303145/facebook-icon-1-logo.svg" alt="Facebook" className="w-4 h-4" />
                <span className="font-semibold hidden sm:inline">Facebook</span>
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
              <button
                onClick={() => navigate('/login')}
                className="ml-1 inline-flex items-center gap-1 font-bold text-blue-400 hover:text-blue-300 transition-colors text-sm"
              >
                Se connecter <ChevronRight className="w-3 h-3" />
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

