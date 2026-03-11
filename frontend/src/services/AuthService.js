/**
 * Authentication API Service (JavaScript)
 * Handles login, registration, password reset, and token management
 */

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:62242', // mettre le port exact de ton Spring Boot
});

export const AuthService = {
  /**
   * Login with email and password
   * @param {Object} request - Login credentials { email, password }
   * @returns {Promise} JWT access token and user info
   */
  async login(request) {
    try {
      const response = await api.post('/auth/login', request);
      if (response.data?.accessToken) {
        localStorage.setItem('accessToken', response.data.accessToken);
      }
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  /**
   * Register a new user
   * @param {Object} request - Registration data
   * @returns {Promise} JWT access token and user info
   */
  async register(request) {
    try {
      const response = await api.post('/auth/register', request);
      if (response.data?.accessToken) {
        localStorage.setItem('accessToken', response.data.accessToken);
      }
      return response.data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },

  /**
   * Request password reset
   * @param {string} email - User email address
   * @returns {Promise} API response
   */
  async requestPasswordReset(email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      console.error('Password reset request error:', error);
      throw error;
    }
  },

  /**
   * Verify reset code and set new password
   * @param {Object} request - Email, code, and new password
   * @returns {Promise} API response
   */
  async verifyResetCode(request) {
    try {
      const response = await api.post('/auth/verify-reset-code', request);
      return response.data;
    } catch (error) {
      console.error('Verify reset code error:', error);
      throw error;
    }
  },

  /**
   * Reset password with token
   * @param {string} token - Password reset token
   * @param {Object} request - New password and confirmation
   * @returns {Promise} API response
   */
  async resetPassword(token, request) {
    try {
      const response = await api.post(
        `/auth/reset-password?token=${token}`,
        request
      );
      return response.data;
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  },

  /**
   * Logout - clear local storage token
   */
  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    // Optionally notify backend
    api.post('/auth/logout').catch(() => {
      // Server might not have logout endpoint
    });
  },

  /**
   * Get token from localStorage
   * @returns {string|null} Token or null
   */
  getToken() {
    return localStorage.getItem('accessToken');
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} True if authenticated
   */
  isAuthenticated() {
    return !!this.getToken();
  },
};

export default AuthService;
