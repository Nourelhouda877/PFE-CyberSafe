/**
 * Quiz & Question API Service (JavaScript)
 * Handles quiz and question retrieval, submission, and scoring
 */

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:62242', // mettre le port exact de ton Spring Boot
});

export const QuizService = {
  /**
   * Get quizzes for a child at specified level
   * @param {string} niveau - 'DEBUTANT', 'INTERMEDIAIRE', or 'PRO'
   * @returns {Promise<Array>} Array of quizzes
   */
  async getChildQuizzes(niveau) {
    try {
      const response = await api.get(`/api/enfant/quiz/${niveau}`);
      return response.data;
    } catch (error) {
      console.error('Get child quizzes error:', error);
      throw error;
    }
  },

  /**
   * Get quizzes for a professional at specified level
   * @param {string} niveau - 'DEBUTANT', 'INTERMEDIAIRE', or 'PRO'
   * @returns {Promise<Array>} Array of quizzes
   */
  async getProfessionalQuizzes(niveau) {
    try {
      const response = await api.get(`/api/professional/quiz/${niveau}`);
      return response.data;
    } catch (error) {
      console.error('Get professional quizzes error:', error);
      throw error;
    }
  },

  /**
   * Submit quiz answers for children
   * @param {Object} request - Score data
   * @returns {Promise<Object>} API response
   */
  async submitChildQuiz(request) {
    try {
      const response = await api.post('/api/enfant/quiz/submit', request);
      return response.data;
    } catch (error) {
      console.error('Submit child quiz error:', error);
      throw error;
    }
  },

  /**
   * Submit quiz answers for professionals
   * @param {Object} request - Score data
   * @returns {Promise<Object>} API response
   */
  async submitProfessionalQuiz(request) {
    try {
      const response = await api.post('/api/professional/quiz/submit', request);
      return response.data;
    } catch (error) {
      console.error('Submit professional quiz error:', error);
      throw error;
    }
  },

  /**
   * Submit quiz score (generic)
   * @param {Object} request - Score data
   * @returns {Promise<Object>} API response
   */
  async submitQuizScore(request) {
    try {
      const response = await api.post('/api/quiz/submit', request);
      return response.data;
    } catch (error) {
      console.error('Submit quiz score error:', error);
      throw error;
    }
  },

  /**
   * Get quiz by ID
   * @param {number} id - Quiz ID
   * @returns {Promise<Object>} Quiz data with questions
   */
  async getQuiz(id) {
    try {
      const response = await api.get(`/api/quizzes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get quiz error:', error);
      throw error;
    }
  },

  /**
   * Get all quizzes
   * @returns {Promise<Array>} Array of all quizzes
   */
  async getAllQuizzes() {
    try {
      const response = await api.get('/api/quizzes');
      return response.data;
    } catch (error) {
      console.error('Get all quizzes error:', error);
      throw error;
    }
  },

  /**
   * Get questions for a quiz
   * @param {number} quizId - Quiz ID
   * @returns {Promise<Array>} Array of questions
   */
  async getQuestionsByQuiz(quizId) {
    try {
      const response = await api.get(`/api/questions/quiz/${quizId}`);
      return response.data;
    } catch (error) {
      console.error('Get questions by quiz error:', error);
      throw error;
    }
  },
};

export const QuestionService = {
  /**
   * Get question by ID
   * @param {number} id - Question ID
   * @returns {Promise<Object>} Question data
   */
  async getQuestion(id) {
    try {
      const response = await api.get(`/api/questions/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get question error:', error);
      throw error;
    }
  },

  /**
   * Get all questions
   * @returns {Promise<Array>} Array of all questions
   */
  async getAllQuestions() {
    try {
      const response = await api.get('/api/questions');
      return response.data;
    } catch (error) {
      console.error('Get all questions error:', error);
      throw error;
    }
  },

  /**
   * Get questions for a quiz
   * @param {number} quizId - Quiz ID
   * @returns {Promise<Array>} Array of questions
   */
  async getQuestionsByQuiz(quizId) {
    try {
      const response = await api.get(`/api/questions/quiz/${quizId}`);
      return response.data;
    } catch (error) {
      console.error('Get questions by quiz error:', error);
      throw error;
    }
  },

  /**
   * Create a question (admin only)
   * @param {Object} question - Question data
   * @returns {Promise<Object>} Created question
   */
  async createQuestion(question) {
    try {
      const response = await api.post('/api/questions', question);
      return response.data;
    } catch (error) {
      console.error('Create question error:', error);
      throw error;
    }
  },

  /**
   * Update a question (admin only)
   * @param {Object} question - Updated question data
   * @returns {Promise<Object>} Updated question
   */
  async updateQuestion(question) {
    try {
      const response = await api.put('/api/questions', question);
      return response.data;
    } catch (error) {
      console.error('Update question error:', error);
      throw error;
    }
  },

  /**
   * Delete a question (admin only)
   * @param {number} id - Question ID
   * @returns {Promise<void>}
   */
  async deleteQuestion(id) {
    try {
      await api.delete(`/api/questions/${id}`);
    } catch (error) {
      console.error('Delete question error:', error);
      throw error;
    }
  },
};

export const ScoreService = {
  /**
   * Get score by ID
   * @param {number} id - Score ID
   * @returns {Promise<Object>} Score data
   */
  async getScore(id) {
    try {
      const response = await api.get(`/api/scores/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get score error:', error);
      throw error;
    }
  },

  /**
   * Get all scores
   * @returns {Promise<Array>} Array of all scores
   */
  async getAllScores() {
    try {
      const response = await api.get('/api/scores');
      return response.data;
    } catch (error) {
      console.error('Get all scores error:', error);
      throw error;
    }
  },

  /**
   * Get scores for a user
   * @param {number} userId - User ID
   * @returns {Promise<Array>} Array of user's scores
   */
  async getScoresByUser(userId) {
    try {
      const response = await api.get(`/api/scores/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Get scores by user error:', error);
      throw error;
    }
  },

  /**
   * Create a score
   * @param {Object} score - Score data
   * @returns {Promise<Object>} Created score
   */
  async createScore(score) {
    try {
      const response = await api.post('/api/scores', score);
      return response.data;
    } catch (error) {
      console.error('Create score error:', error);
      throw error;
    }
  },

  /**
   * Delete a score (admin only)
   * @param {number} id - Score ID
   * @returns {Promise<void>}
   */
  async deleteScore(id) {
    try {
      await api.delete(`/api/scores/${id}`);
    } catch (error) {
      console.error('Delete score error:', error);
      throw error;
    }
  },
};

export default {
  QuizService,
  QuestionService,
  ScoreService,
};
