/**
 * LearningService - Fetch dynamic content from backend APIs
 * Replaces static PARCOURS data with dynamic API calls
 */
import axios from './axios';

// ────────────────────────────────────────────────────────────────
// SESSIONS API
// ────────────────────────────────────────────────────────────────

/**
 * Get all sessions for a specific profil and niveau
 * @param {string} profil - PROFESSIONNEL|ENFANT
 * @param {string} niveau - DEBUTANT|INTERMEDIAIRE|EXPERT
 * @returns {Promise<Array>} - Array of sessions with all properties
 */
export const getSessionsByProfilAndNiveau = async (profil, niveau) => {
  try {
    const response = await axios.get('/api/sessions', {
      params: { profil, niveau }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching sessions:', error);
    throw error;
  }
};

/**
 * Get a single session with all its courses
 * @param {number} sessionId
 * @returns {Promise<Object>} - Session with courses list
 */
export const getSessionById = async (sessionId) => {
  try {
    const response = await axios.get(`/api/sessions/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching session:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// COURSES API
// ────────────────────────────────────────────────────────────────

/**
 * Get all courses for a session
 * @param {number} sessionId
 * @returns {Promise<Array>} - Array of courses with all properties
 */
export const getCoursesBySessionId = async (sessionId) => {
  try {
    const response = await axios.get('/api/courses', {
      params: { sessionId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    throw error;
  }
};

/**
 * Get a single course with its quiz
 * @param {number} courseId
 * @returns {Promise<Object>} - Course with quiz and questions
 */
export const getCourseById = async (courseId) => {
  try {
    const response = await axios.get(`/api/courses/${courseId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching course:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// QUIZZES API
// ────────────────────────────────────────────────────────────────

/**
 * Get quizzes for a session (NORMAL quiz after courses)
 * @param {number} sessionId
 * @returns {Promise<Array>} - Array of quizzes
 */
export const getQuizzesBySessionId = async (sessionId) => {
  try {
    const response = await axios.get('/api/quizzes', {
      params: { sessionId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    throw error;
  }
};

/**
 * Get a single quiz with its questions
 * @param {number} quizId
 * @returns {Promise<Object>} - Quiz with questions and options
 */
export const getQuizById = async (quizId) => {
  try {
    const response = await axios.get(`/api/quizzes/${quizId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching quiz:', error);
    throw error;
  }
};

/**
 * Get quizzes for a specific course
 * @param {number} courseId
 * @returns {Promise<Array>} - Array of quizzes for course
 */
export const getQuizzesByCourseId = async (courseId) => {
  try {
    const response = await axios.get('/api/quizzes', {
      params: { coursId: courseId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching course quizzes:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// QUESTIONS API
// ────────────────────────────────────────────────────────────────

/**
 * Get questions for a quiz
 * @param {number} quizId
 * @returns {Promise<Array>} - Array of questions with options
 */
export const getQuestionsByQuizId = async (quizId) => {
  try {
    const response = await axios.get('/api/questions/dto', {
      params: { quizId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
};

/**
 * Get a single question with its options
 * @param {number} questionId
 * @returns {Promise<Object>} - Question with options
 */
export const getQuestionById = async (questionId) => {
  try {
    const response = await axios.get(`/api/questions/dto/${questionId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching question:', error);
    throw error;
  }
};

export default {
  getSessionsByProfilAndNiveau,
  getSessionById,
  getCoursesBySessionId,
  getCourseById,
  getQuizzesBySessionId,
  getQuizById,
  getQuizzesByCourseId,
  getQuestionsByQuizId,
  getQuestionById,
};
