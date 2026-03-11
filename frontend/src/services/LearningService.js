/**
 * Course & Session API Service (JavaScript)
 * Handles course and session data retrieval and management
 */

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:62242', // mettre le port exact de ton Spring Boot
});

export const CoursService = {
  /**
   * Get course by ID
   * @param {number} id - Course ID
   * @returns {Promise<Object>} Course data
   */
  async getCours(id) {
    try {
      const response = await api.get(`/api/cours/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get cours error:', error);
      throw error;
    }
  },

  /**
   * Get all courses
   * @returns {Promise<Array>} Array of all courses
   */
  async getAllCours() {
    try {
      const response = await api.get('/api/cours');
      return response.data;
    } catch (error) {
      console.error('Get all cours error:', error);
      throw error;
    }
  },

  /**
   * Get courses for a session
   * @param {number} sessionId - Session ID
   * @returns {Promise<Array>} Array of courses in the session
   */
  async getCoursBySession(sessionId) {
    try {
      const response = await api.get(`/api/cours/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Get cours by session error:', error);
      throw error;
    }
  },

  /**
   * Create a course (admin only)
   * @param {Object} cours - Course data
   * @returns {Promise<Object>} Created course
   */
  async createCours(cours) {
    try {
      const response = await api.post('/api/cours', cours);
      return response.data;
    } catch (error) {
      console.error('Create cours error:', error);
      throw error;
    }
  },

  /**
   * Update a course (admin only)
   * @param {Object} cours - Updated course data
   * @returns {Promise<Object>} Updated course
   */
  async updateCours(cours) {
    try {
      const response = await api.put('/api/cours', cours);
      return response.data;
    } catch (error) {
      console.error('Update cours error:', error);
      throw error;
    }
  },

  /**
   * Delete a course (admin only)
   * @param {number} id - Course ID
   * @returns {Promise<void>}
   */
  async deleteCours(id) {
    try {
      await api.delete(`/api/cours/${id}`);
    } catch (error) {
      console.error('Delete cours error:', error);
      throw error;
    }
  },
};

export const SessionService = {
  /**
   * Get session by ID
   * @param {number} id - Session ID
   * @returns {Promise<Object>} Session data
   */
  async getSession(id) {
    try {
      const response = await api.get(`/api/sessions/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get session error:', error);
      throw error;
    }
  },

  /**
   * Get all sessions
   * @returns {Promise<Array>} Array of all sessions
   */
  async getAllSessions() {
    try {
      const response = await api.get('/api/sessions');
      return response.data;
    } catch (error) {
      console.error('Get all sessions error:', error);
      throw error;
    }
  },

  /**
   * Get sessions by profil and niveau
   * @param {string} profil - 'ENFANT' or 'PROFESSIONNEL'
   * @param {string} niveau - 'DEBUTANT', 'INTERMEDIAIRE', or 'PRO'
   * @returns {Promise<Array>} Array of filtered sessions
   */
  async getSessionsByProfilAndNiveau(profil, niveau) {
    try {
      const response = await api.get(
        `/api/sessions/profil/${profil}/niveau/${niveau}`
      );
      return response.data;
    } catch (error) {
      console.error('Get sessions by profil and niveau error:', error);
      throw error;
    }
  },

  /**
   * Get professional dashboard sessions by level
   * @param {string} niveau - 'DEBUTANT', 'INTERMEDIAIRE', or 'PRO'
   * @returns {Promise<Array>} Array of sessions for the level
   */
  async getProfessionalDashboardSessions(niveau) {
    try {
      const response = await api.get(`/api/professional/dashboard/${niveau}`);
      return response.data;
    } catch (error) {
      console.error('Get professional dashboard sessions error:', error);
      throw error;
    }
  },

  /**
   * Create a session (admin only)
   * @param {Object} session - Session data
   * @returns {Promise<Object>} Created session
   */
  async createSession(session) {
    try {
      const response = await api.post('/api/sessions', session);
      return response.data;
    } catch (error) {
      console.error('Create session error:', error);
      throw error;
    }
  },

  /**
   * Update a session (admin only)
   * @param {Object} session - Updated session data
   * @returns {Promise<Object>} Updated session
   */
  async updateSession(session) {
    try {
      const response = await api.put('/api/sessions', session);
      return response.data;
    } catch (error) {
      console.error('Update session error:', error);
      throw error;
    }
  },

  /**
   * Delete a session (admin only)
   * @param {number} id - Session ID
   * @returns {Promise<void>}
   */
  async deleteSession(id) {
    try {
      await api.delete(`/api/sessions/${id}`);
    } catch (error) {
      console.error('Delete session error:', error);
      throw error;
    }
  },
};

export default {
  CoursService,
  SessionService,
};
