import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

/**
 * SignUp.jsx
 * Page d'inscription inspirée de Duolingo : simple, colorée et responsive.
 * - Envoie POST /api/auth/signup
 * - Démarre le flux OAuth en redirigeant vers le backend (/oauth2/authorization/:provider)
 */
export default function SignUp() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [profil, setProfil] = useState('ENFANT');
  const [profession, setProfession] = useState('');
  const [age, setAge] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Validation simple côté client
  const validate = () => {
    if (!fullName.trim()) return 'Le nom complet est requis.';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) return 'Email non valide.';
    if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (password !== confirm) return 'La confirmation du mot de passe ne correspond pas.';
    if (profil === 'PROFESSIONNEL' && !profession.trim()) return 'La profession est requise pour les professionnels.';
    if (profil === 'ENFANT' && (!age || isNaN(parseInt(age)) || parseInt(age) <= 0)) return 'L\'âge valide est requis pour les enfants.';
    return null;
  };

  // Handler pour inscription classique
  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const v = validate();
    if (v) { setError(v); return; }

    setLoading(true);
    try {
      // Adapter le payload au RegisterRequest côté backend
      const payload = {
        email,
        password,
        profil: profil,
        role: profil, // par défaut on mappe role = profil
        niveau: 'DEBUTANT',
        profession: profil === 'PROFESSIONNEL' ? profession : '',
        age: profil === 'ENFANT' ? (age ? parseInt(age) : null) : null
      };

      const res = await api.post('/auth/register', payload);
      const token = res.data.accessToken;
      // Store token and redirect to quiz according to profil
      if (token) localStorage.setItem('accessToken', token);
      setSuccess("Inscription réussie — redirection vers le quiz...");
      // Redirect to appropriate quiz page
      setTimeout(() => {
        if (profil === 'ENFANT') navigate('/quiz-enfant');
        else navigate('/quiz-pro');
      }, 800);
    } catch (err) {
      console.error('Signup error:', err);
      // Distinguish network errors (no response) from HTTP errors
      if (err.request && !err.response) {
        setError("Network error: impossible de contacter le serveur. Vérifiez que le backend est démarré et l'URL de connexion.");
      } else {
        const msg = err?.response?.data?.message || err?.response?.data || err.message || "Erreur lors de l'inscription";
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handler pour OAuth (redirection vers le backend qui gère le flux)
  const handleOAuth = (provider) => {
    setError(null);
    try {
      const base = api.defaults.baseURL || '';
      window.location.href = `${base}/oauth2/authorization/${provider}`;
    } catch (e) {
      setError('Impossible de démarrer OAuth: ' + e.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-cyan-50 p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-extrabold text-center mb-2">Rejoignez SafeCyber</h2>
          <p className="text-center text-sm text-gray-500 mb-6">Inscrivez-vous gratuitement et commencez votre apprentissage</p>

          {error && <div className="mb-4 text-red-600 font-medium">{error}</div>}
          {success && <div className="mb-4 text-green-600 font-medium">{success}</div>}

          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Profil</label>
              <select value={profil} onChange={e => setProfil(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300">
                <option value="ENFANT">Enfant</option>
                <option value="PROFESSIONNEL">Professionnel</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Ex : Alice Dupont" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="votre@email.com" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Au moins 8 caractères" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300" />
            </div>

            {/* Conditional fields */}
            {profil === 'PROFESSIONNEL' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                <input value={profession} onChange={e => setProfession(e.target.value)} placeholder="Ex : Ingénieur sécurité" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300" />
              </div>
            )}

            {profil === 'ENFANT' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Âge</label>
                <input value={age} onChange={e => setAge(e.target.value)} placeholder="Ex : 10" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300" />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmez le mot de passe</label>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Confirmez le mot de passe" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300" />
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:opacity-95 transition">
              {loading ? 'Inscription...' : "S'inscrire"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <div className="text-xs text-gray-400">ou</div>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => handleOAuth('google')} className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:shadow">
              <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" className="w-5 h-5" />
              <span className="text-sm font-medium">Google</span>
            </button>

            <button type="button" onClick={() => handleOAuth('facebook')} className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:shadow">
              <img src="https://www.svgrepo.com/show/303145/facebook-icon-1-logo.svg" alt="Facebook" className="w-5 h-5" />
              <span className="text-sm font-medium">Facebook</span>
            </button>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">En vous inscrivant, vous acceptez nos conditions générales.</p>
        </div>
      </div>
    </div>
  );
}
