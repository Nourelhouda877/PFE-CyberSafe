import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getUserFromToken } from '../utils/token';
import { getLevelRoute } from '../utils/levelRoute';

const Shield = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);

export default function LoginForm() {
  // Read error from URL query param (e.g. after failed Google OAuth)
  const urlParams = new URLSearchParams(window.location.search);
  const urlError = urlParams.get('error');
  const errorMessages = { not_registered: "Aucun compte trouv00e9 pour cet email Google. Veuillez d'abord vous inscrire." };
  const [error, setError] = useState(urlError ? (errorMessages[urlError] || 'Erreur de connexion Google.') : null);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // ── Essayer d'abord le login admin (/auth/admin/login) ────────────
      // Puis fallback sur le login normal (/auth/login)
      let token = null;
      let isAdmin = false;

      try {
        const adminRes = await api.post('/auth/admin/login', { email, password });
        if (adminRes.data?.token) {
          token = adminRes.data.token;
          isAdmin = true;
        }
      } catch (adminErr) {
        // Pas un admin → essayer login normal
        const res = await api.post('/auth/login', { email, password });
        token = res.data?.accessToken || res.data?.token;
      }

      if (!token || typeof token !== 'string') {
        throw new Error('Token invalide reçu du serveur.');
      }

      // ── Si admin (via /auth/admin/login) ─────────────────────────────
      if (isAdmin) {
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminEmail', email);
        // Effacer l'ancien token user pour éviter les conflits
        localStorage.removeItem('accessToken');
        navigate('/admin/dashboard');
        return;
      }

      // ── Login normal (user/professionnel/enfant) ──────────────────────
      localStorage.setItem('accessToken', token);

      const parsed = getUserFromToken();
      if (!parsed) throw new Error('Impossible de lire les infos du token.');

      localStorage.setItem('user', JSON.stringify(parsed));

      // Si le token JWT contient role=ADMIN (admin dans users table)
      if (parsed.role === 'ADMIN') {
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminEmail', parsed.email || email);
        navigate('/admin/dashboard');
        return;
      }

      if (parsed.niveau) {
        localStorage.setItem('userLevel', parsed.niveau.toLowerCase());
      }

      navigate(getLevelRoute(parsed.role));

    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || err.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    // Tell the backend this is a LOGIN attempt (user must already exist)
    document.cookie = 'oauth_mode=login; path=/; max-age=300; SameSite=Lax';
    document.cookie = 'oauth_role=; path=/; max-age=0'; // clear role cookie
    const base = api.defaults.baseURL || '';
    window.location.href = `${base}/oauth2/authorization/${provider}`;
  };

  return (
    <div className="w-full max-w-md">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        .orbitron { font-family: 'Orbitron', sans-serif; }
        .glass-morphism { background: rgba(255,255,255,0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
        @keyframes slide-in-up { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        .animate-slide-in-up { animation: slide-in-up 0.6s ease-out forwards; }
      `}</style>

      <div className="glass-morphism rounded-2xl p-6 shadow-2xl border-white/20 animate-slide-in-up">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-black orbitron mb-1 text-white">Bienvenue</h2>
          <p className="text-xs text-gray-300">Connectez-vous à SafeCyber Academy</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-200 mb-1">Email</label>
            <input type="email" placeholder="email@exemple.com" value={email}
              onChange={e => setEmail(e.target.value)} required
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-gray-200">Mot de passe</label>
              <button type="button" onClick={() => navigate('/forgot-password')}
                className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors font-semibold">
                Oublié ?
              </button>
            </div>
            <input type="password" placeholder="••••••••" value={password}
              onChange={e => setPassword(e.target.value)} required
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"/>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2 px-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2">
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="my-3 flex items-center gap-2">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-gray-400">ou</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => handleOAuth('google')}
            className="flex items-center justify-center gap-1 py-2 px-2 glass-morphism rounded-lg hover:bg-white/20 transition-all border-white/20 text-xs">
            <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" className="w-4 h-4" />
            <span className="font-semibold hidden sm:inline">Google</span>
          </button>
          <button type="button" onClick={() => handleOAuth('facebook')}
            className="flex items-center justify-center gap-1 py-2 px-2 glass-morphism rounded-lg hover:bg-white/20 transition-all border-white/20 text-xs">
            <img src="https://www.svgrepo.com/show/303145/facebook-icon-1-logo.svg" alt="Facebook" className="w-4 h-4" />
            <span className="font-semibold hidden sm:inline">Facebook</span>
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-3">
          Pas encore de compte ?{' '}
          <button onClick={() => navigate('/signup')}
            className="text-blue-400 hover:text-blue-300 transition-colors font-semibold">
            S'inscrire
          </button>
        </p>
      </div>
    </div>
  );
}