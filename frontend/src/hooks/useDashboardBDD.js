import { useCallback } from 'react';
import { getIdFromToken } from '../utils/token';
import { saveScore, saveAnswers } from '../services/QuizService';
import { enrollSession } from '../services/ProgressionService';

function resolveUserId(externalId) {
  const fromHook = externalId != null ? externalId : getIdFromToken()?.id;
  if (fromHook == null) return null;
  const n = Number(fromHook);
  return Number.isFinite(n) ? n : fromHook;
}

function trimMeta(s, max = 500) {
  const t = (s || '').toString();
  return t.length > max ? `${t.slice(0, max - 3)}...` : t;
}

/**
 * Centralise l'enregistrement BDD (sessions, scores, user_answers) pour les dashboards.
 * @param {{ profil?: string, niveau?: string }} [_opts] — documente le contexte (chargement des IDs de sessions reste dans chaque page via /api/sessions?profil&niveau).
 */
export function useDashboardBDD(_opts = {}) {
  const enrollInSession = useCallback(async (backendSessionId) => {
    if (backendSessionId == null) return;
    try {
      await enrollSession({ sessionId: backendSessionId });
    } catch (_) {
      /* déjà géré dans le service */
    }
  }, []);

  /** Consultation d'un cours : une ligne user_answers (closest existing endpoint). */
  const onCoursConsulted = useCallback(async ({ courseTitle, sessionTitle }) => {
    const userId = resolveUserId();
    if (!userId) return;
    await saveAnswers({
      userId,
      answers: [
        {
          selectedOption: `CONSULTATION|${courseTitle || ''}`,
          isCorrect: true,
          competenceType: trimMeta(`${courseTitle || 'cours'}|session:${sessionTitle || ''}`),
        },
      ],
    });
  }, []);

  /** Mini-quiz après un cours (1 question). */
  const onCourseMiniQuizComplete = useCallback(async ({ sessionTitle, courseTitle, quiz, selected }) => {
    const userId = resolveUserId();
    if (!userId || !quiz) return;
    const chosen = selected !== undefined && selected !== null ? quiz.opts[selected] : 'Non répondu';
    const ok = selected === quiz.a;
    const meta = trimMeta(
      `mini|${courseTitle || ''}|S:${sessionTitle || ''}|Q:${quiz.q}|opts:${(quiz.opts || []).join('¦')}|ok:${quiz.opts?.[quiz.a]}`
    );
    await saveAnswers({
      userId,
      answers: [{ selectedOption: chosen, isCorrect: ok, competenceType: meta }],
    });
  }, []);

  /** Quiz de session ou final : score + une ligne par question (contenu encodé dans competenceType). */
  const persistQuiz = useCallback(async ({ sessionTitle, questions, answersObj, score, total }) => {
    const userId = resolveUserId();
    if (!userId || !questions?.length) return;
    const pct = Math.round((score / total) * 100);
    await saveScore({ userId, scoreValue: pct });
    const answers = questions.map((q, i) => {
      const sel = answersObj[i];
      const chosen = sel !== undefined ? q.opts[sel] : 'Non répondu';
      const correct = q.opts[q.a];
      const ok = sel === q.a;
      const meta = trimMeta(
        `S:${sessionTitle || ''}|Q:${q.q}|opts:${(q.opts || []).join('¦')}|correct:${correct}`
      );
      return { selectedOption: chosen, isCorrect: ok, competenceType: meta };
    });
    await saveAnswers({ userId, answers });
  }, []);

  const onSessionComplete = useCallback(
    async (payload) => {
      await persistQuiz(payload);
    },
    [persistQuiz]
  );

  const onFinalQuizComplete = useCallback(
    async (payload) => {
      await persistQuiz(payload);
    },
    [persistQuiz]
  );

  return {
    enrollInSession,
    onCoursConsulted,
    onCourseMiniQuizComplete,
    onSessionComplete,
    onFinalQuizComplete,
  };
}

export default useDashboardBDD;
