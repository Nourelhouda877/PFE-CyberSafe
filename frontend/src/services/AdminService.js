/**
 * AdminService - Admin CRUD operations for managing content
 * Used by Admin Dashboard to create, update, and delete sessions, courses, quizzes, and questions
 */
import axios from './axios';

// ────────────────────────────────────────────────────────────────
// SESSION MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createSession = async (sessionData) => {
  try {
    const response = await axios.post('/api/admin/sessions', sessionData);
    return response.data;
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
};

export const updateSession = async (sessionId, sessionData) => {
  try {
    const response = await axios.put(`/api/admin/sessions/${sessionId}`, sessionData);
    return response.data;
  } catch (error) {
    console.error('Error updating session:', error);
    throw error;
  }
};

export const deleteSession = async (sessionId) => {
  try {
    await axios.delete(`/api/admin/sessions/${sessionId}`);
  } catch (error) {
    console.error('Error deleting session:', error);
    throw error;
  }
};

export const getAllSessionsForAdmin = async () => {
  try {
    const response = await axios.get('/api/admin/sessions');
    return response.data;
  } catch (error) {
    console.error('Error fetching sessions:', error);
    throw error;
  }
};

export const getSessionForAdmin = async (sessionId) => {
  try {
    const response = await axios.get(`/api/admin/sessions/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching session:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// COURSE MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createCourse = async (courseData) => {
  try {
    const response = await axios.post('/api/admin/courses', courseData);
    return response.data;
  } catch (error) {
    console.error('Error creating course:', error);
    throw error;
  }
};

export const updateCourse = async (courseId, courseData) => {
  try {
    const response = await axios.put(`/api/admin/courses/${courseId}`, courseData);
    return response.data;
  } catch (error) {
    console.error('Error updating course:', error);
    throw error;
  }
};

export const deleteCourse = async (courseId) => {
  try {
    await axios.delete(`/api/admin/courses/${courseId}`);
  } catch (error) {
    console.error('Error deleting course:', error);
    throw error;
  }
};

export const getAllCoursesForAdmin = async () => {
  try {
    const response = await axios.get('/api/admin/courses');
    return response.data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    throw error;
  }
};

export const getCourseForAdmin = async (courseId) => {
  try {
    const response = await axios.get(`/api/admin/courses/${courseId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching course:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// QUIZ MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createQuiz = async (quizData) => {
  try {
    const response = await axios.post('/api/admin/quizzes', quizData);
    return response.data;
  } catch (error) {
    console.error('Error creating quiz:', error);
    throw error;
  }
};

export const updateQuiz = async (quizId, quizData) => {
  try {
    const response = await axios.put(`/api/admin/quizzes/${quizId}`, quizData);
    return response.data;
  } catch (error) {
    console.error('Error updating quiz:', error);
    throw error;
  }
};

export const deleteQuiz = async (quizId) => {
  try {
    await axios.delete(`/api/admin/quizzes/${quizId}`);
  } catch (error) {
    console.error('Error deleting quiz:', error);
    throw error;
  }
};

export const getAllQuizzesForAdmin = async () => {
  try {
    const response = await axios.get('/api/admin/quizzes');
    return response.data;
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    throw error;
  }
};

export const getQuizForAdmin = async (quizId) => {
  try {
    const response = await axios.get(`/api/admin/quizzes/${quizId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching quiz:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// QUESTION MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createQuestion = async (questionData) => {
  try {
    const response = await axios.post('/api/admin/questions', questionData);
    return response.data;
  } catch (error) {
    console.error('Error creating question:', error);
    throw error;
  }
};

export const updateQuestion = async (questionId, questionData) => {
  try {
    const response = await axios.put(`/api/admin/questions/${questionId}`, questionData);
    return response.data;
  } catch (error) {
    console.error('Error updating question:', error);
    throw error;
  }
};

export const deleteQuestion = async (questionId) => {
  try {
    await axios.delete(`/api/admin/questions/${questionId}`);
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
};

export const getAllQuestionsForAdmin = async () => {
  try {
    const response = await axios.get('/api/admin/questions');
    return response.data;
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
};

export const getQuestionForAdmin = async (questionId) => {
  try {
    const response = await axios.get(`/api/admin/questions/${questionId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching question:', error);
    throw error;
  }
};

// ────────────────────────────────────────────────────────────────
// OPTION MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createOption = async (optionData) => {
  try {
    const response = await axios.post('/api/admin/options', optionData);
    return response.data;
  } catch (error) {
    console.error('Error creating option:', error);
    throw error;
  }
};

export const updateOption = async (optionId, optionData) => {
  try {
    const response = await axios.put(`/api/admin/options/${optionId}`, optionData);
    return response.data;
  } catch (error) {
    console.error('Error updating option:', error);
    throw error;
  }
};

export const deleteOption = async (optionId) => {
  try {
    await axios.delete(`/api/admin/options/${optionId}`);
  } catch (error) {
    console.error('Error deleting option:', error);
    throw error;
  }
};

export const getAllOptionsForAdmin = async () => {
  try {
    const response = await axios.get('/api/admin/options');
    return response.data;
  } catch (error) {
    console.error('Error fetching options:', error);
    throw error;
  }
};

export const getOptionForAdmin = async (optionId) => {
  try {
    const response = await axios.get(`/api/admin/options/${optionId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching option:', error);
    throw error;
  }
};

export default {
  // Sessions
  createSession, updateSession, deleteSession, getAllSessionsForAdmin, getSessionForAdmin,
  // Courses
  createCourse, updateCourse, deleteCourse, getAllCoursesForAdmin, getCourseForAdmin,
  // Quizzes
  createQuiz, updateQuiz, deleteQuiz, getAllQuizzesForAdmin, getQuizForAdmin,
  // Questions
  createQuestion, updateQuestion, deleteQuestion, getAllQuestionsForAdmin, getQuestionForAdmin,
  // Options
  createOption, updateOption, deleteOption, getAllOptionsForAdmin, getOptionForAdmin,
};
