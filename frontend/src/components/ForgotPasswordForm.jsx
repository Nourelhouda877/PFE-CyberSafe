import React, { useState } from 'react';
import api from '../api/axios';

const Lock = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm6-10V7a3 3 0 00-3-3H9a3 3 0 00-3 3v4h12V7z"/>
  </svg>
);

const CheckCircle = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
  </svg>
);

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // étape 1 = email, étape 2 = code + nouveau mdp
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Étape 1 — Envoyer le code
  const handleSendCode = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email) { setError('Veuillez entrer votre email'); return; }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setStep(2); // passer à l'étape 2
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'envoi du code');
    } finally {
      setLoading(false);
    }
  };

  // Étape 2 — Vérifier le code et changer le mot de passe
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(null);
    if (!code || !newPassword || !confirmPassword) {
      setError('Veuillez remplir tous les champs'); return;
    }
    if (newPassword.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères'); return;
    }
    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas'); return;
    }
    setLoading(true);
    try {
      await api.post('/auth/verify-reset-code', { email, code, newPassword });
      setSuccess('Mot de passe réinitialisé avec succès ! Vous pouvez vous connecter.');
    } catch (err) {
      setError(err.response?.data?.message || 'Code invalide ou expiré');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center px-4">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        .orbitron { font-family: 'Orbitron', sans-serif; }
        .glass-morphism { background: rgba(255,255,255,0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); }
        @keyframes slide-in-up { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
        .animate-slide-in-up { animation: slide-in-up 0.6s ease-out forwards; }
      `}</style>

      <div className="w-full max-w-md animate-slide-in-up">
        <div className="glass-morphism rounded-2xl p-6 shadow-2xl">

          {/* Étape indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-yellow-500 text-white' : 'bg-white/10 text-gray-400'}`}>1</div>
            <div className={`h-1 w-12 rounded ${step >= 2 ? 'bg-yellow-500' : 'bg-white/10'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-green-500 text-white' : 'bg-white/10 text-gray-400'}`}>2</div>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-xs">{error}</div>
          )}
          {success && (
            <div className="mb-4 p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-xs">{success}</div>
          )}

          {/* ── ÉTAPE 1 — Email ── */}
          {step === 1 && !success && (
            <>
              <div className="text-center mb-6">
                <div className="flex justify-center mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Lock className="w-7 h-7 text-white" />
                  </div>
                </div>
                <h2 className="text-2xl font-black orbitron mb-1 text-white">Mot de passe oublié</h2>
                <p className="text-xs text-gray-300">Entrez votre email pour recevoir un code</p>
              </div>

              <form onSubmit={handleSendCode} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 px-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold rounded-lg hover:shadow-lg transition-all hover:scale-105 disabled:opacity-50 text-sm mt-2"
                >
                  {loading ? 'Envoi en cours...' : 'Envoyer le code'}
                </button>
              </form>
            </>
          )}

          {/* ── ÉTAPE 2 — Code + Nouveau mot de passe ── */}
          {step === 2 && !success && (
            <>
              <div className="text-center mb-6">
                <div className="flex justify-center mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <CheckCircle className="w-7 h-7 text-white" />
                  </div>
                </div>
                <h2 className="text-2xl font-black orbitron mb-1 text-white">Vérification</h2>
                <p className="text-xs text-gray-300">Code envoyé à <span className="text-green-400">{email}</span></p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Code de vérification</label>
                  <input
                    type="text"
                    placeholder="123456"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    required
                    maxLength="6"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-center font-mono text-lg tracking-widest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Nouveau mot de passe</label>
                  <input
                    type="password"
                    placeholder="Min. 8 caractères"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-200 mb-1">Confirmer le mot de passe</label>
                  <input
                    type="password"
                    placeholder="Confirmez le mot de passe"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 px-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:shadow-lg transition-all hover:scale-105 disabled:opacity-50 text-sm mt-2"
                >
                  {loading ? 'Vérification...' : 'Valider le nouveau mot de passe'}
                </button>

                {/* Renvoyer le code */}
                <p className="text-center text-xs text-gray-400 mt-2">
                  Pas reçu le code ?{' '}
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-yellow-400 hover:text-yellow-300 font-semibold"
                  >
                    Renvoyer
                  </button>
                </p>
              </form>
            </>
          )}

          {/* ── SUCCÈS ── */}
          {success && (
            <div className="text-center py-4">
              <div className="flex justify-center mb-3">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                
              </div>
              <h2 className="text-xl font-black orbitron text-white mb-2">Succès !</h2>
              <p className="text-gray-300 text-sm mb-4">Votre mot de passe a été réinitialisé.</p>
              <a href="/login" className="inline-block py-2 px-6 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold rounded-lg text-sm hover:scale-105 transition-all">
                Se connecter
              </a>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}