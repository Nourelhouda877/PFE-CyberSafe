/**
 * User API Service (JavaScript)
 * Handles user profile, preferences, and account management
 */

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:62242', // mettre le port exact de ton Spring Boot
});

export const UserService = {
  /**
   * Get current authenticated user's profile
   * @returns {Promise<Object>} User profile data
   */
  async getCurrentUser() {
    try {
      const response = await api.get('/api/users/me');
      return response.data;
    } catch (error) {
      console.error('Get current user error:', error);
      throw error;
    }
  },

  /**
   * Get user profile by ID
   * @param {number} id - User ID
   * @returns {Promise<Object>} User profile data
   */
  async getUserProfile(id) {
    try {
      const response = await api.get(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get user profile error:', error);
      throw error;
    }
  },

  /**
   * Update current user's profile
   * @param {number} id - User ID
   * @param {Object} request - Updated profile fields { nom, prenom, email }
   * @returns {Promise<Object>} Updated user data
   */
  async updateProfile(id, request) {
    try {
      const response = await api.put(`/api/users/${id}`, request);
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  /**
   * Update user level/niveau
   * @param {Object} request - { niveau: 'DEBUTANT'|'INTERMEDIAIRE'|'PRO' }
   * @returns {Promise<Object>} API response
   */
  async updateLevel(request) {
    try {
      const response = await api.post('/api/users/level', request);
      return response.data;
    } catch (error) {
      console.error('Update level error:', error);
      throw error;
    }
  },

  /**
   * Get all users (admin only)
   * @returns {Promise<Array>} Array of users
   */
  async getAllUsers() {
    try {
      const response = await api.get('/api/users');
      return response.data;
    } catch (error) {
      console.error('Get all users error:', error);
      throw error;
    }
  },

  /**
   * Get users by profil and niveau
   * @param {string} profil - 'ENFANT' or 'PROFESSIONNEL'
   * @param {string} niveau - 'DEBUTANT', 'INTERMEDIAIRE', or 'PRO'
   * @returns {Promise<Array>} Array of filtered users
   */
  async getUsersByProfilAndNiveau(profil, niveau) {
    try {
      const response = await api.get(
        `/api/users/profil/${profil}/niveau/${niveau}`
      );
      return response.data;
    } catch (error) {
      console.error('Get users by profil and niveau error:', error);
      throw error;
    }
  },

  /**
   * Create a new user (admin only)
   * @param {Object} user - User data
   * @returns {Promise<Object>} Created user
   */
  async createUser(user) {
    try {
      const response = await api.post('/api/users', user);
      return response.data;
    } catch (error) {
      console.error('Create user error:', error);
      throw error;
    }
  },

  /**
   * Update user (admin only)
   * @param {Object} user - Updated user data
   * @returns {Promise<Object>} Updated user
   */
  async updateUser(user) {
    try {
      const response = await api.put('/api/users', user);
      return response.data;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  /**
   * Delete user (admin only)
   * @param {number} id - User ID
   * @returns {Promise<void>}
   */
  async deleteUser(id) {
    try {
      await api.delete(`/api/users/${id}`);
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },
};

export default UserService;
