/**
 * Custom React Hooks for Data Fetching and State Management (JavaScript)
 * Simplifies API interaction with consistent error/loading handling
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import UserService from '../services/UserService';
import { QuizService, QuestionService, ScoreService } from '../services/QuizService';
import { SessionService, CoursService } from '../services/LearningService';

/**
 * Generic hook for fetching data
 * @param {Function} fetchFn - Async function to fetch data
 * @param {Array} dependencies - Dependencies array
 * @returns {Object} { data, loading, error, refetch }
 */
export function useFetch(fetchFn, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!isMountedRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      if (isMountedRef.current) {
        setData(result);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [...dependencies]);

  useEffect(() => {
    fetchData();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchData]);

  const refetch = useCallback(async () => {
    isMountedRef.current = true;
    await fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}

/**
 * Hook for fetching current user profile
 * @returns {Object} { user, loading, error, refetch }
 */
export function useCurrentUser() {
  const result = useFetch(() => UserService.getCurrentUser(), []);
  return {
    user: result.data,
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching user profile by ID
 * @param {number} userId - User ID
 * @returns {Object} { profile, loading, error, refetch }
 */
export function useUserProfile(userId) {
  const result = useFetch(
    () => UserService.getUserProfile(userId),
    [userId]
  );
  return {
    profile: result.data,
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching quizzes by level
 * @param {string} niveau - DEBUTANT, INTERMEDIAIRE, or PRO
 * @param {string} userRole - ENFANT or PROFESSIONNEL
 * @returns {Object} { quizzes, loading, error, refetch }
 */
export function useQuizzesByLevel(niveau, userRole) {
  const fetchFn = useCallback(
    () =>
      userRole === 'ENFANT'
        ? QuizService.getChildQuizzes(niveau)
        : QuizService.getProfessionalQuizzes(niveau),
    [niveau, userRole]
  );

  const result = useFetch(fetchFn, [niveau, userRole]);
  return {
    quizzes: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching questions for a quiz
 * @param {number} quizId - Quiz ID
 * @returns {Object} { questions, loading, error, refetch }
 */
export function useQuizQuestions(quizId) {
  const result = useFetch(
    () => QuestionService.getQuestionsByQuiz(quizId),
    [quizId]
  );
  return {
    questions: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching sessions by profil and niveau
 * @param {string} profil - ENFANT or PROFESSIONNEL
 * @param {string} niveau - DEBUTANT, INTERMEDIAIRE, or PRO
 * @returns {Object} { sessions, loading, error, refetch }
 */
export function useSessionsByProfilAndNiveau(profil, niveau) {
  const result = useFetch(
    () => SessionService.getSessionsByProfilAndNiveau(profil, niveau),
    [profil, niveau]
  );
  return {
    sessions: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching professional dashboard sessions
 * @param {string} niveau - DEBUTANT, INTERMEDIAIRE, or PRO
 * @returns {Object} { sessions, loading, error, refetch }
 */
export function useProfessionalDashboard(niveau) {
  const result = useFetch(
    () => SessionService.getProfessionalDashboardSessions(niveau),
    [niveau]
  );
  return {
    sessions: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching all courses
 * @returns {Object} { courses, loading, error, refetch }
 */
export function useAllCourses() {
  const result = useFetch(() => CoursService.getAllCours(), []);
  return {
    courses: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching courses by session
 * @param {number} sessionId - Session ID
 * @returns {Object} { courses, loading, error, refetch }
 */
export function useCoursesBySession(sessionId) {
  const result = useFetch(
    () => CoursService.getCoursBySession(sessionId),
    [sessionId]
  );
  return {
    courses: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for async form submission
 * @param {Function} asyncFunction - Async function to execute
 * @param {boolean} immediate - Execute immediately
 * @returns {Object} { status, data, error, execute }
 */
export function useAsync(asyncFunction, immediate = true) {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setStatus('pending');
    setData(null);
    setError(null);
    try {
      const response = await asyncFunction();
      setData(response);
      setStatus('success');
      return response;
    } catch (error) {
      setError(error);
      setStatus('error');
      throw error;
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (!immediate) return;
    execute();
  }, [execute, immediate]);

  return { status, data, error, execute };
}

export default {
  useFetch,
  useCurrentUser,
  useUserProfile,
  useQuizzesByLevel,
  useQuizQuestions,
  useSessionsByProfilAndNiveau,
  useProfessionalDashboard,
  useAllCourses,
  useCoursesBySession,
  useAsync,
};
