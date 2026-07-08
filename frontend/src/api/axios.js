/// src/api/axios.js
// Instance Axios UNIQUE avec token JWT automatique
// Supporte ngrok : lit VITE_API_BASE_URL depuis .env (généré par start-dev.sh)

import axios from 'axios';
import { clearToken, isTokenExpired } from '../utils/token';

// ── Base URL : URL ngrok (HTTPS) en priorité, sinon localhost ────
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||   // URL ngrok injectée par start-dev.sh
  'http://localhost:8686';                // fallback local

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Ajoute le token JWT à chaque requête ─────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      if (isTokenExpired(token)) {
        clearToken();
        window.location.href = '/login';
        return Promise.reject(new Error('Token expiré'));
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    // ── En-tête ngrok : uniquement si on passe par ngrok ─────────
    // Évite l'erreur CORS sur localhost
    if (BASE_URL.includes('ngrok')) {
      config.headers['ngrok-skip-browser-warning'] = 'true';
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ── Gestion des erreurs globales ─────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      window.location.href = '/login';
    }
    if (error.response?.status === 403) {
      console.error('Accès refusé');
    }
    return Promise.reject(error);
  }
);

export const getBaseURL = () => BASE_URL;
export default api;