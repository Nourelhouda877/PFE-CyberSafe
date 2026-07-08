// src/services/UserService.js
// CORRIGÉ : utilise l'axios centralisé avec token JWT (au lieu d'axios.create sans token)

import api from '../api/axios';

const UserService = {
  async getCurrentUser() {
    const res = await api.get('/api/users/me');
    return res.data;
  },

  async getUserProfile(id) {
    const res = await api.get(`/api/users/${id}`);
    return res.data;
  },

  async updateProfile(id, request) {
    const res = await api.put(`/api/users/${id}`, request);
    return res.data;
  },

  async updateLevel(request) {
    const res = await api.post('/api/users/level', request);
    return res.data;
  },

  /**
   * Ajoute des XP au total cumulé de l'utilisateur (appelé à la fin de chaque niveau).
   * @param {number} xp - Nombre d'XP à ajouter
   * @param {string} niveau - Label du niveau complété (ex: "DEBUTANT")
   */
  async addXp(xp, niveau = '') {
    const res = await api.post('/api/users/xp', { xp, niveau });
    return res.data; // { nbXp, added, niveau }
  },

  async getAllUsers() {
    const res = await api.get('/api/users');
    return res.data;
  },

  async getUsersByProfilAndNiveau(profil, niveau) {
    const res = await api.get(`/api/users/profil/${profil}/niveau/${niveau}`);
    return res.data;
  },

  async createUser(user) {
    const res = await api.post('/api/users', user);
    return res.data;
  },

  async updateUser(user) {
    const res = await api.put('/api/users', user);
    return res.data;
  },

  async deleteUser(id) {
    await api.delete(`/api/users/${id}`);
  },
};

export default UserService;
