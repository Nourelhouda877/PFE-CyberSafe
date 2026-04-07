// src/api/axios.js
// Instance Axios UNIQUE avec token JWT automatique
// Tous les services DOIVENT utiliser ce fichier

import axios from 'axios';
import { clearToken, isTokenExpired } from '../utils/token';

const api = axios.create({
  baseURL: 'http://localhost:62242',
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

export default api;
