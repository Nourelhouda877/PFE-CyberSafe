import React, { useState } from 'react';
import api from '../api/axios';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message || 'Token envoyé (vérifiez la console si mail non configuré)');
    } catch (err) {
      setMessage('Erreur lors de l\'envoi');
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Mot de passe oublié</h2>
      {message && <div className="mb-2">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border" required />
        <button type="submit" className="w-full p-2 bg-yellow-600 text-white">Envoyer le lien</button>
      </form>
    </div>
  );
}
