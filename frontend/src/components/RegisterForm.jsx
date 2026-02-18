import React, { useState } from 'react';
import api from '../api/axios';

export default function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ENFANT');
  const [profil, setProfil] = useState('ENFANT');
  const [niveau, setNiveau] = useState('DEBUTANT');
  const [profession, setProfession] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { email, password, role, profil, niveau, profession };
      const res = await api.post('/auth/register', payload);
      localStorage.setItem('accessToken', res.data.accessToken);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Inscription</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border" required />
        <input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border" required />

        <select value={role} onChange={e => setRole(e.target.value)} className="w-full p-2 border">
          <option value="ENFANT">ENFANT</option>
          <option value="PROFESSIONNEL">PROFESSIONNEL</option>
          <option value="ADMIN">ADMIN</option>
        </select>

        <select value={profil} onChange={e => setProfil(e.target.value)} className="w-full p-2 border">
          <option value="ENFANT">ENFANT</option>
          <option value="PROFESSIONNEL">PROFESSIONNEL</option>
        </select>

        <select value={niveau} onChange={e => setNiveau(e.target.value)} className="w-full p-2 border">
          <option value="DEBUTANT">DEBUTANT</option>
          <option value="INTERMEDIAIRE">INTERMEDIAIRE</option>
          <option value="PRO">PRO</option>
        </select>

        <input type="text" placeholder="Profession (optionnel)" value={profession} onChange={e => setProfession(e.target.value)} className="w-full p-2 border" />

        <button type="submit" className="w-full p-2 bg-green-600 text-white">S'inscrire</button>
      </form>
    </div>
  );
}
