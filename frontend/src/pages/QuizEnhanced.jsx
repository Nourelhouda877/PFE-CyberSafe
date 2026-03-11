/**
 * Enhanced Quiz Component
 * Fully integrated with backend for quiz data and score submission
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useQuizzesByLevel, useQuizQuestions } from '../hooks/useData.js';
import { QuizService } from '../services/QuizService.js';
import { Niveau } from '../models/types.js';

const QUIZ_DURATION = 180; // 3 minutes

const Shield = ({ style }) => (
  <svg style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);

export default function QuizEnhanced() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [phase, setPhase] = useState('loading');
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState(new Map());
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);

  const niveau = (userProfile?.niveau || Niveau.DEBUTANT);
  const { quizzes, loading: quizzesLoading } = useQuizzesByLevel(
    niveau,
    userProfile?.profil === 'PROFESSIONNEL' ? 'PROFESSIONNEL' : 'ENFANT'
  );

  // Load quiz questions
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        if (quizzes.length === 0 && !quizzesLoading) {
          setError('Aucun quiz disponible pour votre niveau');
          setPhase('result');
          return;
        }

        if (quizzes.length > 0 && quizzes[0].id) {
          const quizQuestions = await QuizService.QuizService.getQuestionsByQuiz?.(quizzes[0].id) || [];
          setQuestions(quizQuestions);
          if (quizQuestions.length === 0) {
            setError('Aucune question trouvée pour ce quiz');
          }
          setPhase('quiz');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement du quiz');
        setPhase('result');
      } finally {
        setLoading(false);
      }
    };

    if (!quizzesLoading) {
      loadQuiz();
    }
  }, [quizzes, quizzesLoading]);

  // Timer
  useEffect(() => {
    if (phase !== 'quiz') return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          submitQuiz();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase]);

  const handleAnswer = useCallback((optionIndex) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    setAnswers((prev) => new Map(prev).set(current, optionIndex));
    setTimeout(() => {
      if (current < questions.length - 1) {
        setCurrent((c) => c + 1);
        setSelected(null);
      } else {
        submitQuiz();
      }
    }, 800);
  }, [current, questions.length, selected]);

  const submitQuiz = async () => {
    setSubmitLoading(true);
    setPhase('result');

    try {
      const score = calculateScore();

      // Submit score to backend
      if (userProfile?.profil === 'PROFESSIONNEL') {
        await QuizService.submitProfessionalQuiz({ score });
      } else {
        await QuizService.submitChildQuiz({ score });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la submission');
    } finally {
      setSubmitLoading(false);
    }
  };

  const calculateScore = () => {
    if (questions.length === 0) return 0;
    let correct = 0;
    answers.forEach((answerIdx, questionIdx) => {
      if (questions[questionIdx]?.correct === answerIdx) {
        correct++;
      }
    });
    return Math.round((correct / questions.length) * 100);
  };

  const score = calculateScore();
  const timeUsed = QUIZ_DURATION - timeLeft;
  const danger = timeLeft <= 20;
  const warning = timeLeft <= 45 && timeLeft > 20;

  const radius = 30;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - timeLeft / QUIZ_DURATION);

  const formatTime = (s) => {
    return `${Math.floor(s / 60)
      .toString()
      .padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  };

  const getLevelBadge = () => {
    if (score < 50) {
      return { label: 'Débutant 🌱', color: '#94a3b8' };
    } else if (score <= 80) {
      return { label: 'Intermédiaire 🚀', color: '#fbbf24' };
    } else {
      return { label: 'Expert 👑', color: '#34d399' };
    }
  };

  const levelBadge = getLevelBadge();

  // LOADING
  if (loading || quizzesLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #020817 0%, #0f172a 40%, #1e1b4b 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Outfit', sans-serif",
        color: '#e2e8f0',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 40,
            height: 40,
            border: '3px solid rgba(255, 255, 255, 0.2)',
            borderTop: '3px solid #3b82f6',
            borderRadius: '50%',
            margin: '0 auto 16px',
            animation: 'spin 0.8s linear infinite',
          }}/>
          <p style={{ fontSize: 16, fontWeight: 500 }}>Chargement du quiz...</p>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // QUIZ PHASE
  if (phase === 'quiz' && questions.length > 0) {
    const q = questions[current];
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #020817 0%, #0f172a 40%, #1e1b4b 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Outfit', sans-serif",
      }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
          
          .quiz-container {
            max-width: 700px;
            width: 100%;
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            padding: 40px;
            color: #e2e8f0;
          }

          .timer-warning { border-color: rgba(239, 68, 68, 0.5) !important; }
          .timer-warning .timer-text { color: #ef4444; }

          .question-text {
            font-size: 20px;
            font-weight: 600;
            color: #f1f5f9;
            margin-bottom: 28px;
            line-height: 1.4;
          }

          .options-grid {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .option-btn {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            padding: 16px 18px;
            color: #cbd5e1;
            font-family: 'Outfit', sans-serif;
            font-size: 14px;
            font-weight: 500;
            text-align: left;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: all 0.2s;
          }

          .option-btn:hover:not(:disabled) {
            background: rgba(59, 130, 246, 0.1);
            border-color: rgba(59, 130, 246, 0.4);
            transform: translateX(5px);
            color: #e2e8f0;
          }

          .option-btn.selected {
            background: rgba(34, 211, 238, 0.12) !important;
            border-color: #22d3ee !important;
            color: #22d3ee !important;
          }

          .option-btn.wrong {
            background: rgba(239, 68, 68, 0.1) !important;
            border-color: #ef4444 !important;
            color: #ef4444 !important;
          }
        `}</style>

        {/* Timer */}
        <div style={{
          position: 'absolute',
          top: 20,
          right: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: danger ? 'rgba(239, 68, 68, 0.1)' : warning ? 'rgba(251, 191, 36, 0.1)' : 'rgba(59, 130, 246, 0.1)',
          border: `1px solid ${danger ? 'rgba(239, 68, 68, 0.3)' : warning ? 'rgba(251, 191, 36, 0.3)' : 'rgba(59, 130, 246, 0.3)'}`,
          padding: '8px 16px',
          borderRadius: 12,
        }}>
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{
            color: danger ? '#ef4444' : warning ? '#fbbf24' : '#3b82f6',
          }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span style={{
            fontWeight: 600,
            color: danger ? '#ef4444' : warning ? '#fbbf24' : '#3b82f6',
          }}>
            {formatTime(timeLeft)}
          </span>
        </div>

        <div className="quiz-container">
          {/* Progress */}
          <div style={{ marginBottom: 28 }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8,
              fontSize: 13,
              color: '#94a3b8',
            }}>
              <span>Question {current + 1} sur {questions.length}</span>
              <span>{Math.round(((current + 1) / questions.length) * 100)}%</span>
            </div>
            <div style={{
              height: 6,
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 3,
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                width: `${((current + 1) / questions.length) * 100}%`,
                transition: 'width 0.3s ease',
              }}/>
            </div>
          </div>

          {/* Question */}
          <div className="question-text">{q?.text}</div>

          {/* Options */}
          <div className="options-grid">
            {q?.options?.map((option: string, idx: number) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={selected !== null}
                className={`option-btn ${selected === idx ? 'selected' : ''}`}
              >
                <span style={{
                  width: 20,
                  height: 20,
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  flexShrink: 0,
                }}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // RESULT PHASE
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #020817 0%, #0f172a 40%, #1e1b4b 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      fontFamily: "'Outfit', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        .result-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          padding: 40px;
          max-width: 500px;
          width: 100%;
          text-align: center;
          color: #e2e8f0;
        }

        .score-display {
          font-size: 64px;
          font-weight: 700;
          color: #f1f5f9;
          margin: 20px 0;
        }

        .result-btn {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .result-btn-primary {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
        }

        .result-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(59, 130, 246, 0.3);
        }
      `}</style>

      <div className="result-card">
        {error ? (
          <>
            <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Erreur</h2>
            <p style={{ color: '#cbd5e1', marginBottom: 24 }}>{error}</p>
            <button
              onClick={() => navigate('/profile')}
              className="result-btn result-btn-primary"
            >
              Retour au profil
            </button>
          </>
        ) : (
          <>
            <div style={{ fontSize: 48, marginBottom: 16 }}>
              {score < 50 ? '🌱' : score <= 80 ? '🚀' : '👑'}
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>
              Résultats du Quiz
            </h2>
            <div className="score-display">{score}%</div>
            <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 12 }}>
              Vous avez répondu correctement à {Math.round((score / 100) * questions.length)} sur {questions.length} questions
            </p>
            <p style={{
              fontSize: 18,
              fontWeight: 600,
              color: levelBadge.color,
              marginBottom: 24,
            }}>
              {levelBadge.label}
            </p>
            <button
              onClick={() => navigate('/profile')}
              className="result-btn result-btn-primary"
              disabled={submitLoading}
            >
              {submitLoading ? '⏳ Enregistrement...' : '✓ Continuer'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
