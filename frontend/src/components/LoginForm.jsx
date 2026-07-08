import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getUserFromToken } from '../utils/token';
import { getLevelRoute } from '../utils/levelRoute';
import UserService from '../services/UserService';

/* ── Icônes ── */
const Shield = () => (
  <svg width="28" height="28" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);

const EyeOn = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOff = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const GoogleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const FacebookIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
  </svg>
);

/* ── Styles identiques au style SignUp ── */
const STYLES = `
  .lf-glass {
    background: rgba(255,255,255,0.05);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.4);
  }
  .lf-input {
    width: 100%;
    padding: 10px 14px;
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 10px;
    color: #fff;
    font-size: 14px;
    font-family: 'Outfit', sans-serif;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    box-sizing: border-box;
  }
  .lf-input::placeholder { color: rgba(255,255,255,0.35); }
  .lf-input:focus {
    border-color: rgba(99,102,241,0.7);
    box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
  }
  .lf-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255,255,255,0.75);
    margin-bottom: 5px;
    font-family: 'Outfit', sans-serif;
  }
  .lf-btn-submit {
    width: 100%;
    padding: 11px;
    background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
    color: #fff;
    font-weight: 700;
    font-size: 14px;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    font-family: 'Outfit', sans-serif;
    transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
    box-shadow: 0 4px 20px rgba(99,102,241,0.4);
  }
  .lf-btn-submit:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
    box-shadow: 0 8px 28px rgba(99,102,241,0.55);
  }
  .lf-btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
  .lf-oauth-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 9px 12px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.15);
    border-radius: 10px;
    color: rgba(255,255,255,0.85);
    font-size: 13px;
    font-weight: 600;
    font-family: 'Outfit', sans-serif;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s;
    white-space: nowrap;
  }
  .lf-oauth-btn:hover {
    background: rgba(255,255,255,0.13);
    border-color: rgba(255,255,255,0.3);
  }
  .lf-divider {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 14px 0;
  }
  .lf-divider-line { flex:1; height:1px; background: rgba(255,255,255,0.1); }
  .lf-divider-text { font-size:11px; color:rgba(255,255,255,0.35); font-family:'Outfit',sans-serif; letter-spacing:0.06em; }
  .lf-error {
    background: rgba(239,68,68,0.12);
    border: 1px solid rgba(239,68,68,0.4);
    border-radius: 10px;
    padding: 9px 13px;
    color: #fca5a5;
    font-size: 13px;
    font-family: 'Outfit', sans-serif;
    margin-bottom: 14px;
  }
  .lf-pwd-wrap { position: relative; }
  .lf-pwd-toggle {
    position: absolute; right: 11px; top: 50%;
    transform: translateY(-50%);
    background: none; border: none;
    color: rgba(255,255,255,0.4);
    cursor: pointer; padding: 2px;
    display: flex; align-items: center;
    transition: color 0.2s;
  }
  .lf-pwd-toggle:hover { color: rgba(255,255,255,0.7); }
  .lf-input-pwd { padding-right: 40px !important; }
`;

export default function LoginForm() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState(null);
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const token = res.data?.accessToken || res.data?.token;
      if (!token || typeof token !== 'string') throw new Error('Token invalide reçu du serveur.');
      localStorage.setItem('accessToken', token);
      const parsed = getUserFromToken();
      if (!parsed) throw new Error('Impossible de lire les infos du token.');
      localStorage.setItem('user', JSON.stringify(parsed));

      // ── Redirection après déblocage ───────────────────────────────
      const redirectTarget = localStorage.getItem('redirectAfterUnblock');
      if (redirectTarget) {
        localStorage.removeItem('redirectAfterUnblock');
        localStorage.removeItem('userLevel');   // ← vider le niveau pour éviter toute redirection dashboard
        window.location.replace(redirectTarget);
        return;
      }

      // ── Récupération du niveau depuis la BDD (cas normal) ─────────
      try {
        const profile = await UserService.getCurrentUser();
        const niveauBDD = profile?.niveau;
        if (niveauBDD) localStorage.setItem('userLevel', niveauBDD.toLowerCase());
        else localStorage.removeItem('userLevel');
      } catch (profileErr) {
        console.warn('⚠️ Fallback JWT niveau:', profileErr);
        if (parsed.niveau) localStorage.setItem('userLevel', parsed.niveau.toLowerCase());
        else localStorage.removeItem('userLevel');
      }

      // ── Redirection normale selon rôle/niveau ────────────────────
      navigate(getLevelRoute(parsed.role));
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || err.message || 'Échec de la connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    const base = api.defaults.baseURL || '';
    window.location.href = `${base}/oauth2/authorization/${provider}`;
  };

  return (
    <>
      <style>{STYLES}</style>

      <div className="lf-glass">

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ display:'flex', justifyContent:'center', marginBottom: 12 }}>
            <div style={{
              width: 52, height: 52,
              background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
              borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(59,130,246,0.45)'
            }}>
              <Shield />
            </div>
          </div>
          <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 22, fontWeight: 900, color: '#fff', marginBottom: 5 }}>
            Bienvenue
          </h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
            Connectez-vous à SafeCyber Academy
          </p>
        </div>

        {/* Erreur */}
        {error && <div className="lf-error">⚠️ {error}</div>}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Email */}
          <div>
            <label className="lf-label">Email</label>
            <input
              className="lf-input"
              type="email"
              placeholder="email@exemple.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* Mot de passe */}
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 5 }}>
              <label className="lf-label" style={{ margin:0 }}>Mot de passe</label>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                style={{ fontFamily:"'Outfit',sans-serif", fontSize:12, color:'#f59e0b', background:'none', border:'none', cursor:'pointer', fontWeight:600 }}
              >
                Oublié ?
              </button>
            </div>
            <div className="lf-pwd-wrap">
              <input
                className="lf-input lf-input-pwd"
                type={showPwd ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button type="button" className="lf-pwd-toggle" onClick={() => setShowPwd(p => !p)} tabIndex={-1}>
                {showPwd ? <EyeOff /> : <EyeOn />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" className="lf-btn-submit" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

        </form>

        {/* Divider */}
        <div className="lf-divider">
          <div className="lf-divider-line" />
          <span className="lf-divider-text">ou</span>
          <div className="lf-divider-line" />
        </div>

        {/* OAuth */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 10 }}>
          <button type="button" className="lf-oauth-btn" onClick={() => handleOAuth('google')}>
            <GoogleIcon /> Google
          </button>
          <button type="button" className="lf-oauth-btn" onClick={() => handleOAuth('facebook')}>
            <FacebookIcon /> Facebook
          </button>
        </div>

        {/* Lien inscription */}
        <p style={{ textAlign:'center', fontSize:13, color:'rgba(255,255,255,0.4)', marginTop:14, fontFamily:"'Outfit',sans-serif" }}>
          Pas encore de compte ?{' '}
          <button
            onClick={() => navigate('/signup')}
            style={{ color:'#60a5fa', fontWeight:700, background:'none', border:'none', cursor:'pointer', fontSize:13, fontFamily:"'Outfit',sans-serif" }}
          >
            S'inscrire
          </button>
        </p>

      </div>
    </>
  );
}













