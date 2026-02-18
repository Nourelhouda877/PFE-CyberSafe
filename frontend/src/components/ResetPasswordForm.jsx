import React, { useState } from 'react';
import api from '../api/axios';

export default function ResetPasswordForm() {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/auth/reset-password?token=${encodeURIComponent(token)}`, { newPassword });
      setMessage(res.data.message || 'Mot de passe réinitialisé');
    } catch (err) {
      setMessage('Erreur lors de la réinitialisation');
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Réinitialiser le mot de passe</h2>
      {message && <div className="mb-2">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="text" placeholder="Token" value={token} onChange={e => setToken(e.target.value)} className="w-full p-2 border" required />
        <input type="password" placeholder="Nouveau mot de passe" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full p-2 border" required />
        <button type="submit" className="w-full p-2 bg-indigo-600 text-white">Valider</button>
      </form>
    </div>
  );
}
