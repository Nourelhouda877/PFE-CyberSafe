// src/services/AuthService.js
// CORRIGÉ : gestion complète des champs niveau/profil/role après login et register

import api from '../api/axios';

const AuthService = {
  async login(request) {
    const response = await api.post('/auth/login', request);
    if (response.data?.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
      // Stocker les informations utilisateur récupérées du backend
      if (response.data.userProfil) {
        localStorage.setItem('userProfil', response.data.userProfil);
      }
      if (response.data.userRole) {
        localStorage.setItem('userRole', response.data.userRole);
      }
      // ⚠️ Ne PAS stocker userLevel ici : OAuthTokenHandler lit le niveau depuis le JWT.
      // Si niveau null → quiz ; si niveau présent → dashboard.
      // Stocker localement éviterait le quiz pour les nouveaux utilisateurs.
    }
    return response.data;
  },

  async register(request) {
    const response = await api.post('/auth/register', request);
    if (response.data?.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
      // Supprimer userLevel pour forcer le passage par le quiz
      localStorage.removeItem('userLevel');
      if (response.data.userProfil) {
        localStorage.setItem('userProfil', response.data.userProfil);
      }
      if (response.data.userRole) {
        localStorage.setItem('userRole', response.data.userRole);
      }
    }
    return response.data;
  },

  async requestPasswordReset(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  async verifyResetCode(request) {
    const response = await api.post('/auth/verify-reset-code', request);
    return response.data;
  },

  async resetPassword(token, request) {
    const response = await api.post(`/auth/reset-password?token=${token}`, request);
    return response.data;
  },

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userLevel');
    localStorage.removeItem('userProfil');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userPrenom');
    localStorage.removeItem('userNom');
  },

  getToken() {
    return localStorage.getItem('accessToken');
  },

  getUserLevel() {
    return localStorage.getItem('userLevel');
  },

  getUserProfil() {
    return localStorage.getItem('userProfil');
  },

  getUserRole() {
    return localStorage.getItem('userRole');
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};

export default AuthService;
