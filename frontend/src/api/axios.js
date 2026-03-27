// src/services/api.js
import axios from 'axios';
import { clearToken, isTokenExpired } from '../utils/token';

// ✅ Crée une instance Axios centralisée
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:62242', // fallback si .env absent
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== Interceptor pour ajouter le token à chaque requête =====
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');

    if (token) {
      if (isTokenExpired(token)) {
        clearToken();
        window.location.href = '/login';
        return Promise.reject(new Error('Token expired'));
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ===== Interceptor pour gérer les réponses =====
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 Unauthorized → déconnexion
    if (error.response?.status === 401) {
      clearToken();
      window.location.href = '/login';
    }

    // 403 Forbidden → message spécifique
    if (error.response?.status === 403) {
      alert('Accès refusé ! Vous n’avez pas les droits.');
    }

    // 404 Not Found → message ou log
    if (error.response?.status === 404) {
      console.error('Erreur 404 : endpoint introuvable', error.response.config.url);
    }

    return Promise.reject(error);
  }
);

// ===== Fonctions utilitaires pour simplifier les requêtes =====
export const get = (url, config = {}) => api.get(url, config);
export const post = (url, data, config = {}) => api.post(url, data, config);
export const put = (url, data, config = {}) => api.put(url, data, config);
export const del = (url, config = {}) => api.delete(url, config);

export default api;