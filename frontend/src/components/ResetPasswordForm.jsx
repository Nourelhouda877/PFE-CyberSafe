import React, { useState } from 'react';
import api from '../api/axios';

// Icône SVG
const CheckCircle = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
  </svg>
);

export default function ResetPasswordForm() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !code || !newPassword) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    if (newPassword.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/verify-reset-code', {
        email,
        code,
        newPassword
      });
      setSuccess(res.data.message || 'Mot de passe réinitialisé avec succès');
      setEmail('');
      setCode('');
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la réinitialisation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        
        .orbitron {
          font-family: 'Orbitron', sans-serif;
        }
        
        .glass-morphism {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        @keyframes slide-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-slide-in-up {
          animation: slide-in-up 0.6s ease-out forwards;
        }
      `}</style>

      <div className="glass-morphism rounded-2xl p-6 shadow-2xl border-white/20 animate-slide-in-up">
        {/* Logo + Titre */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-black orbitron mb-1 text-white">Réinitialiser le mot de passe</h2>
          <p className="text-xs text-gray-300">Entrez le code et votre nouveau mot de passe</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-xs">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-xs">
            {success}
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-gray-200 mb-1">Email</label>
            <input 
              type="email" 
              placeholder="votre@email.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Code */}
          <div>
            <label className="block text-xs font-semibold text-gray-200 mb-1">Code de vérification</label>
            <input 
              type="text" 
              placeholder="ABC123" 
              value={code} 
              onChange={e => setCode(e.target.value.toUpperCase())}
              required
              maxLength="6"
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-center font-mono text-lg tracking-widest"
            />
          </div>

          {/* Nouveau mot de passe */}
          <div>
            <label className="block text-xs font-semibold text-gray-200 mb-1">Nouveau mot de passe</label>
            <input 
              type="password" 
              placeholder="Min. 8 caractères" 
              value={newPassword} 
              onChange={e => setNewPassword(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Bouton */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-2 px-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-4"
          >
            {loading ? 'Vérification...' : 'Valider le nouveau mot de passe'}
          </button>
        </form>

        {/* Conditions */}
        <p className="text-center text-xs text-gray-400 mt-4">
          Vérifiez votre email pour le code (section spam aussi)
        </p>
      </div>
    </div>
  );
}
