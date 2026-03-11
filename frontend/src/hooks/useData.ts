/**
 * Custom React Hooks for Data Fetching and State Management
 * These hooks simplify API interaction and provide consistent error/loading handling
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { UserProfileResponse, Niveau, Profil, Quiz, Question, Session } from '../models/types';
import UserService from '../services/UserService';
import { QuizService, QuestionService, ScoreService } from '../services/QuizService';
import { SessionService, CoursService } from '../services/LearningService';

/**
 * Generic hook for fetching data
 * Handles loading, error, and data states
 */
export function useFetch<T>(
  fetchFn: () => Promise<T>,
  dependencies: any[] = []
): {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
 */
export function useCurrentUser(): {
  user: UserProfileResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  return useFetch(
    () => UserService.getCurrentUser(),
    []
  ) as any;
}

/**
 * Hook for fetching user profile by ID
 */
export function useUserProfile(userId: number): {
  profile: UserProfileResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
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
 */
export function useQuizzesByLevel(
  niveau: Niveau,
  userRole: 'ENFANT' | 'PROFESSIONNEL'
): {
  quizzes: Quiz[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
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
 */
export function useQuizQuestions(quizId: number): {
  questions: Question[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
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
 */
export function useSessionsByProfilAndNiveau(
  profil: Profil,
  niveau: Niveau
): {
  sessions: Session[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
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
 */
export function useProfessionalDashboard(niveau: Niveau): {
  sessions: Session[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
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
 */
export function useAllCourses(): {
  courses: any[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const result = useFetch(
    () => CoursService.getAllCours(),
    []
  );
  return {
    courses: result.data || [],
    loading: result.loading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Hook for fetching courses by session
 */
export function useCoursesBySession(sessionId: number): {
  courses: any[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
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
 * Handles loading and error states for form submissions
 */
export function useAsync<T, E = string>(
  asyncFunction: () => Promise<T>,
  immediate = true
): {
  status: 'idle' | 'pending' | 'success' | 'error';
  data: T | null;
  error: E | null;
  execute: () => Promise<T>;
} {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<E | null>(null);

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
      setError(error as E);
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
