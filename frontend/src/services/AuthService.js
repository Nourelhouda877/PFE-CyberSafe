// src/services/AuthService.js
// CORRIGÉ : utilise l'axios centralisé avec token JWT

import api from '../api/axios';

const AuthService = {
  async login(request) {
    const response = await api.post('/auth/login', request);
    if (response.data?.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  },

  async register(request) {
    const response = await api.post('/auth/register', request);
    if (response.data?.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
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
  },

  getToken() {
    return localStorage.getItem('accessToken');
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};

export default AuthService;
