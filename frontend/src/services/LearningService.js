// src/services/LearningService.js
// CORRIGÉ : utilise l'axios centralisé avec token JWT

import api from '../api/axios';

export const CoursService = {
  async getCours(id) {
    const res = await api.get(`/api/cours/${id}`);
    return res.data;
  },
  async getAllCours() {
    const res = await api.get('/api/cours');
    return res.data;
  },
  async getCoursBySession(sessionId) {
    const res = await api.get(`/api/cours/session/${sessionId}`);
    return res.data;
  },
  async createCours(cours) {
    const res = await api.post('/api/cours', cours);
    return res.data;
  },
  async updateCours(cours) {
    const res = await api.put('/api/cours', cours);
    return res.data;
  },
  async deleteCours(id) {
    await api.delete(`/api/cours/${id}`);
  },
};

export const SessionService = {
  async getSession(id) {
    const res = await api.get(`/api/sessions/${id}`);
    return res.data;
  },
  async getAllSessions() {
    const res = await api.get('/api/sessions');
    return res.data;
  },
  async getSessionsByProfilAndNiveau(profil, niveau) {
    const res = await api.get(`/api/sessions?profil=${profil}&niveau=${niveau}`);
    return res.data;
  },
  async getProfessionalDashboardSessions(niveau) {
    const res = await api.get(`/api/professional/dashboard/${niveau}`);
    return res.data;
  },
  async createSession(session) {
    const res = await api.post('/api/sessions', session);
    return res.data;
  },
  async updateSession(session) {
    const res = await api.put('/api/sessions', session);
    return res.data;
  },
  async deleteSession(id) {
    await api.delete(`/api/sessions/${id}`);
  },
};

export default { CoursService, SessionService };
