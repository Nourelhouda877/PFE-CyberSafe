import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getUserFromToken } from '../utils/token';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Lors du submit, on appelle l'endpoint d'authentification
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Appel au backend Spring Boot : /auth/login
      const res = await api.post('/auth/login', { email, password });
      const token = res.data.accessToken;
      // Stockage du JWT
      localStorage.setItem('accessToken', token);
      setError(null);

      // Décoder le token pour déterminer la redirection
      const user = getUserFromToken();
      if (user) {
        if (user.profil === 'ENFANT') {
          navigate('/dashboard-enfant');
        } else if (user.role === 'PROFESSIONNEL' || user.role === 'ADMIN') {
          navigate('/dashboard-pro');
        } else {
          navigate('/');
        }
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const handleOAuth = (provider) => {
    // Redirige vers le backend pour démarrer le flux OAuth
    const base = api.defaults.baseURL || '';
    window.location.href = `${base}/oauth2/authorization/${provider}`;
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Connexion</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border" required />
        <input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border" required />
        <button type="submit" className="w-full p-2 bg-blue-600 text-white">Se connecter</button>
      </form>

      <div className="mt-4 flex gap-2">
        <button onClick={() => handleOAuth('google')} className="flex-1 p-2 border">Se connecter avec Google</button>
        <button onClick={() => handleOAuth('facebook')} className="flex-1 p-2 border">Se connecter avec Facebook</button>
      </div>
    </div>
  );
}
