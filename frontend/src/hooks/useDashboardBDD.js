// src/hooks/useDashboardBDD.js
// ✅ CORRIGÉ :
//   - persistQuiz() accepte quizId et le passe à saveScore() → scores.quiz_id non NULL
//   - saveAnswers() reçoit questionId quand disponible → user_answers.question_id non NULL
//   - onCourseMiniQuizComplete() passe questionId depuis le CourseQuiz BDD
//   - onFinalQuizComplete() accepte label pour anti-duplication du quiz final

import { useCallback } from 'react';
import { getIdFromToken } from '../utils/token';
import { saveScore, saveAnswers } from '../services/QuizService';
import { enrollSession } from '../services/ProgressionService';
import api from '../api/axios';

// ── Résolution de l'userId depuis le token JWT ─────────────────────────────
function resolveUserId(externalId) {
  const raw = externalId != null ? externalId : getIdFromToken();
  if (raw == null) return null;
  // getIdFromToken peut retourner un objet { id } ou directement un nombre
  const candidate = typeof raw === 'object' ? raw?.id : raw;
  const n = Number(candidate);
  return Number.isFinite(n) ? n : candidate;
}

// ── Tronque une meta-string trop longue ────────────────────────────────────
function trimMeta(s, max = 200) {
  const t = (s || '').toString();
  return t.length > max ? `${t.slice(0, max - 3)}...` : t;
}

/**
 * Hook centralisant l'enregistrement BDD pour tous les dashboards.
 *
 * Chaque action utilisateur importante est persistée :
 *   - consultation d'un cours                → user_answers (CONSULTATION)
 *   - mini-quiz après un cours BDD           → user_answers avec questionId ✅
 *   - quiz de session ou final               → scores (avec quizId) + user_answers ✅
 *   - inscription à une session              → user_sessions (via enroll)
 *   - quiz final                             → scores avec label (anti-duplication) ✅
 *
 * @param {{ profil?: string, niveau?: string }} [_opts] — contexte documentaire uniquement.
 */
export function useDashboardBDD(_opts = {}) {

  // ── Inscription à une session ──────────────────────────────────────────
  const enrollInSession = useCallback(async (backendSessionId) => {
    if (backendSessionId == null) return;
    try {
      await enrollSession({ sessionId: backendSessionId });
    } catch (_) {
      // Géré silencieusement : enroll est optionnel et non bloquant
    }
  }, []);

  // ── Consultation d'un cours ────────────────────────────────────────────
  // Enregistre une ligne user_answers pour tracer la consultation
  const onCoursConsulted = useCallback(async ({ courseTitle, sessionTitle }) => {
    const userId = resolveUserId();
    if (!userId) return;
    try {
      await saveAnswers({
        userId,
        answers: [
          {
            selectedOption: `CONSULTATION|${courseTitle || ''}`.slice(0, 200),
            isCorrect: true,
            competenceType: trimMeta(`${courseTitle || 'cours'}|session:${sessionTitle || ''}`),
            // questionId intentionnellement absent : pas de question BDD pour une consultation
          },
        ],
      });
    } catch (err) {
      console.warn('useDashboardBDD.onCoursConsulted:', err.message);
    }
  }, []);

  // ── Mini-quiz après un cours BDD ──────────────────────────────────────
  // ✅ CORRIGÉ : passe questionId et selectedOptionId depuis le payload CourseQuiz
  //
  // payload attendu :
  //   { sessionTitle, courseTitle, questionId, selectedOptionId, isCorrect, competenceTag }
  //
  // Utilisation dans DashboardProDebutant :
  //   onDone={async (payload) => {
  //     if (payload?.questionId) {
  //       await onCourseMiniQuizComplete({ ...payload, sessionTitle: activeSession.title, courseTitle: activeCourse.title });
  //     }
  //   }}
  const onCourseMiniQuizComplete = useCallback(async ({
    sessionTitle,
    courseTitle,
    questionId,          // ✅ ID BDD de la question
    selectedOptionId,    // ✅ ID BDD de l'option sélectionnée (peut être null)
    selectedOptionText,  // Texte de l'option (fallback)
    isCorrect,
    competenceTag,
    // --- Ancien format local (rétrocompatibilité) ---
    quiz,
    selected,
  }) => {
    const userId = resolveUserId();
    if (!userId) return;

    try {
      // Mode BDD : questionId fourni directement
      if (questionId !== undefined && questionId !== null) {
        await saveAnswers({
          userId,
          answers: [{
            questionId,                                            // ✅ user_answers.question_id non NULL
            selectedOption: (selectedOptionText || String(selectedOptionId ?? "")).slice(0, 200),
            isCorrect: isCorrect ?? false,
            competenceType: competenceTag || trimMeta(`mini|${courseTitle || ''}|S:${sessionTitle || ''}`),
          }],
        });
        return;
      }

      // Mode local (fallback : quiz objet { q, opts, a }) — aucun ID BDD disponible
      if (quiz) {
        const chosen = selected !== undefined && selected !== null ? quiz.opts[selected] : 'Non répondu';
        const ok = selected === quiz.a;
        const meta = trimMeta(
          `mini|${courseTitle || ''}|S:${sessionTitle || ''}|Q:${quiz.q}|opts:${(quiz.opts || []).join('¦')}|ok:${quiz.opts?.[quiz.a]}`
        );
        await saveAnswers({
          userId,
          answers: [{ selectedOption: (chosen || "").slice(0, 200), isCorrect: ok, competenceType: meta }],
        });
      }
    } catch (err) {
      console.warn('useDashboardBDD.onCourseMiniQuizComplete:', err.message);
    }
  }, []);

  // ── Persistance d'un quiz (session ou final) ──────────────────────────
  // ✅ CORRIGÉ : quizId est maintenant propagé dans saveScore()
  //
  // payload attendu :
  //   {
  //     sessionTitle: string,
  //     quizId?: number,          ← ID BDD du quiz → scores.quiz_id
  //     questions: Array<{
  //       id?: number,            ← ID BDD de la question → user_answers.question_id
  //       q?: string,             ← texte question (format local)
  //       questionText?: string,  ← texte question (format BDD)
  //       opts?: string[],        ← options (format local)
  //       options?: Array<{ optionText, isCorrect }>,  ← options (format BDD)
  //       a?: number,             ← index bonne réponse (format local)
  //       competenceTag?: string,
  //     }>,
  //     answersObj: { [questionIndex]: optionIndex },
  //     score: number,
  //     total: number,
  //     label?: string,           ← pour anti-duplication quiz final
  //   }
  const persistQuiz = useCallback(async ({
    sessionTitle,
    quizId,        // ✅ nouveau paramètre
    questions,
    answersObj,
    score,
    total,
    label,         // ✅ nouveau paramètre pour anti-duplication
  }) => {
    const userId = resolveUserId();
    if (!userId || !questions?.length) return;

    const pct = total > 0 ? Math.round((score / total) * 100) : 0;

    try {
      // ✅ Score sauvegardé avec quizId → scores.quiz_id non NULL
      await saveScore({
        userId,
        quizId: quizId || undefined,
        scoreValue: pct,
        datePassage: new Date().toISOString(),
        label: label || undefined,
      });
    } catch (err) {
      console.warn('useDashboardBDD.persistQuiz (saveScore):', err.message);
    }

    // ✅ Une UserAnswer par question, avec questionId quand disponible
    const answers = questions.map((q, i) => {
      const sel = answersObj[i];

      // Détecter le format : BDD (options array) ou local (opts array)
      const isBDD = Array.isArray(q.options) && q.options.length > 0;

      let chosen = 'Non répondu';
      let ok = false;
      let qId = q.id || null;    // ✅ ID BDD de la question

      if (isBDD) {
        const opts = q.options;
        if (sel !== undefined && sel !== null && opts[sel]) {
          chosen = opts[sel].optionText || String(sel);
        }
        const correctIdx = opts.findIndex(o => o.isCorrect === true);
        ok = sel === correctIdx;
      } else {
        // Format local { q, opts, a }
        if (sel !== undefined && q.opts?.[sel] !== undefined) {
          chosen = q.opts[sel];
        }
        ok = sel === q.a;
      }

      const questionText = q.questionText || q.q || '';
      const opts = isBDD ? (q.options || []).map(o => o.optionText) : (q.opts || []);
      const correctText = isBDD
        ? (q.options?.find(o => o.isCorrect)?.optionText || '')
        : (q.opts?.[q.a] || '');

      const meta = trimMeta(
        `S:${sessionTitle || ''}|Q:${questionText}|opts:${opts.join('¦')}|correct:${correctText}`
      );

      return {
        questionId: qId || undefined,   // ✅ undefined si pas d'ID BDD → omis du payload
        selectedOption: (chosen || "").slice(0, 500), // TEXT column - safe
        isCorrect: ok,
        competenceType: q.competenceTag || meta,
      };
    });

    try {
      await saveAnswers({ userId, answers });
    } catch (err) {
      console.warn('useDashboardBDD.persistQuiz (saveAnswers):', err.message);
    }
  }, []);

  // ── Quiz de session terminé ────────────────────────────────────────────
  const onSessionComplete = useCallback(
    async (payload) => {
      await persistQuiz(payload);
    },
    [persistQuiz]
  );

  // ── Quiz final terminé ─────────────────────────────────────────────────
  // ✅ CORRIGÉ : passe le label pour permettre l'anti-duplication côté backend
  //   (ScoreService.createScoreIfNotExists vérifie existsByUserIdAndLabelContaining)
  const onFinalQuizComplete = useCallback(
    async (payload) => {
      // S'assurer qu'un label identifiant est présent pour l'anti-duplication
      const enriched = {
        ...payload,
        label: payload.label || `Quiz Final Niveau ${payload.niveauLabel || 'Débutant'}`,
      };
      await persistQuiz(enriched);
    },
    [persistQuiz]
  );

  // ── Sauvegarde directe d'une UserAnswer (mini-quiz inline BDD) ────────
  // Utilisé par DashboardProDebutant.saveUserAnswer() avec questionId
  const saveUserAnswerDirect = useCallback(async ({
    questionId,
    selectedOptionId,
    selectedOptionText,
    isCorrect,
    competenceTag,
  }) => {
    if (!questionId) return; // Pas d'ID BDD → on n'enregistre pas (pas utile sans liaison)
    const userId = resolveUserId();
    if (!userId) return;
    try {
      await api.post('/api/user-answers', {
        user: { id: userId },
        question: { id: questionId },
        selectedOption: (selectedOptionText || String(selectedOptionId ?? "")).slice(0, 200),
        isCorrect: isCorrect ?? false,
        competenceType: competenceTag || '',
        dateAnswered: new Date().toISOString().replace('Z', ''),
      });
    } catch (err) {
      console.warn('useDashboardBDD.saveUserAnswerDirect:', err.message);
    }
  }, []);

  return {
    enrollInSession,
    onCoursConsulted,
    onCourseMiniQuizComplete,
    onSessionComplete,
    onFinalQuizComplete,
    saveUserAnswerDirect,
  };
}

export default useDashboardBDD;
