import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserFromToken } from '../utils/token';
import api from '../api/axios';

export default function QuizProfessionnel() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [answered, setAnswered] = useState(false);

  const questions = [
    // ===== Niveau 1 - Bases (1 point) =====
    {
      id: 1,
      points: 1,
      question: 'Que signifie HTTPS ?',
      options: [
        { text: 'Hyper Text Transfer Protocol Secure', correct: true },
        { text: 'High Transmission Protocol System', correct: false },
        { text: 'Host Transfer Secure', correct: false },
        { text: 'Hyper Tool Private System', correct: false },
      ],
    },
    {
      id: 2,
      points: 1,
      question: 'Un firewall sert à :',
      options: [
        { text: 'Accélérer internet', correct: false },
        { text: 'Bloquer les accès non autorisés', correct: true },
        { text: 'Nettoyer les virus', correct: false },
        { text: 'Sauvegarder les données', correct: false },
      ],
    },
    {
      id: 3,
      points: 1,
      question: 'Le phishing est :',
      options: [
        { text: 'Une attaque réseau', correct: false },
        { text: 'Une tentative de vol d\'informations par faux email/site', correct: true },
        { text: 'Un antivirus', correct: false },
        { text: 'Un type de cryptage', correct: false },
      ],
    },
    // ===== Niveau 2 - Intermédiaire (2 points) =====
    {
      id: 4,
      points: 2,
      question: 'Différence entre authentification et autorisation ?',
      options: [
        { text: 'Pas de différence', correct: false },
        { text: 'Authentification = identité, Autorisation = droits d\'accès', correct: true },
        { text: 'Authentification = droits, Autorisation = identité', correct: false },
        { text: 'Les deux sont identiques en cybersécurité', correct: false },
      ],
    },
    {
      id: 5,
      points: 2,
      question: 'Quel est le rôle d\'un JWT ?',
      options: [
        { text: 'Crypter les données sensibles', correct: false },
        { text: 'Gérer l\'authentification via un token sécurisé', correct: true },
        { text: 'Protéger les serveurs', correct: false },
        { text: 'Détecter les virus', correct: false },
      ],
    },
    {
      id: 6,
      points: 2,
      question: 'Une attaque XSS permet :',
      options: [
        { text: 'D\'injecter du JavaScript malveillant dans une page web', correct: true },
        { text: 'De voler une base de données', correct: false },
        { text: 'De modifier l\'adresse IP', correct: false },
        { text: 'De ralentir le réseau', correct: false },
      ],
    },
    // ===== Niveau 3 - Avancé (3 points) =====
    {
      id: 7,
      points: 3,
      question: 'Que signifie OWASP ?',
      options: [
        { text: 'Open Web Application Security Project', correct: true },
        { text: 'Online Web Access Security Program', correct: false },
        { text: 'Open Wireless Application System Protocol', correct: false },
        { text: 'Organizational Web Archive Security Partnership', correct: false },
      ],
    },
    {
      id: 8,
      points: 3,
      question: 'Différence entre chiffrement symétrique et asymétrique ?',
      options: [
        { text: 'Symétrique = même clé, Asymétrique = clé publique + clé privée', correct: true },
        { text: 'Symétrique = lent, Asymétrique = rapide', correct: false },
        { text: 'Pas de différence, ce sont synonymes', correct: false },
        { text: 'Symétrique = pour emails, Asymétrique = pour passwords', correct: false },
      ],
    },
    {
      id: 9,
      points: 3,
      question: 'Comment sécuriser une API REST ?',
      options: [
        { text: 'HTTPS, JWT, validation des entrées, rate limiting, CORS sécurisé', correct: true },
        { text: 'Juste utiliser HTTPS', correct: false },
        { text: 'Ajouter un mot de passe en haut du code', correct: false },
        { text: 'Faire confiance au firewall uniquement', correct: false },
      ],
    },
  ];

  useEffect(() => {
    const userData = getUserFromToken();
    if (!userData) {
      navigate('/login');
      return;
    }
    if (userData.role !== 'PROFESSIONNEL') {
      navigate('/dashboard-enfant');
      return;
    }
    setUser(userData);
  }, [navigate]);

  const handleAnswer = (optionIndex) => {
    const isCorrect = questions[currentQuestion].options[optionIndex].correct;
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion]: isCorrect,
    });

    if (isCorrect) {
      setScore(score + questions[currentQuestion].points);
    }

    setAnswered(true);
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setAnswered(false);
      } else {
        setShowResults(true);
      }
    }, 800);
  };

  const getNiveauFromScore = (finalScore) => {
    if (finalScore <= 5) return 'DEBUTANT';
    if (finalScore <= 12) return 'INTERMEDIAIRE';
    return 'PRO';
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const niveau = getNiveauFromScore(score);
      await api.post('/api/users/level', { niveau });
      setTimeout(() => {
        navigate('/dashboard-pro');
      }, 1000);
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du niveau:', error);
      alert('Une erreur s\'est produite. Veuillez réessayer.');
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="flex items-center justify-center h-screen bg-purple-600 text-white">Chargement...</div>;
  }

  const finalScore = score;
  const maxScore = questions.reduce((acc, q) => acc + q.points, 0);
  const finalNiveau = getNiveauFromScore(finalScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-500 p-4">
      {!showResults ? (
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Quiz Cybersécurité</h1>
            <p className="text-purple-100">Déterminez votre niveau d'expertise</p>
          </div>

          {/* Progress Bar */}
          <div className="bg-white rounded-lg p-6 mb-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-bold text-gray-700">
                Question {currentQuestion + 1}/{questions.length}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-600 to-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-600">
              <span>Points: {score}/{maxScore}</span>
              <span className="font-bold">+{questions[currentQuestion].points} pts</span>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-lg p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {questions[currentQuestion].question}
            </h2>

            {/* Options */}
            <div className="space-y-3">
              {questions[currentQuestion].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={answered}
                  className={`w-full p-4 text-left border-2 rounded-lg font-medium transition-all ${
                    answered
                      ? selectedAnswers[currentQuestion] && option.correct
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : !selectedAnswers[currentQuestion] && !option.correct
                          ? 'border-gray-300'
                          : option.correct
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-300 hover:border-purple-600 hover:bg-purple-50 text-gray-700 hover:text-purple-700 cursor-pointer'
                  }`}
                >
                  <span className="inline-block w-6 h-6 rounded-full border-2 mr-3 align-middle">
                    {answered && option.correct && <span className="ml-1">✓</span>}
                  </span>
                  {option.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // Results Screen
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">Quiz Terminé! 🎉</h1>
          </div>

          <div className="bg-white rounded-lg p-12 shadow-2xl text-center">
            {/* Score Circle */}
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-48 h-48 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 shadow-lg">
                <div className="w-44 h-44 rounded-full bg-white flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">
                    {finalScore}/{maxScore}
                  </span>
                  <span className="text-gray-600 font-semibold mt-2">
                    {Math.round((finalScore / maxScore) * 100)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Level Badge */}
            <div className="mb-8">
              <p className="text-gray-600 text-lg mb-3">Votre Niveau :</p>
              <div
                className={`inline-block px-8 py-4 rounded-full text-2xl font-bold text-white ${
                  finalNiveau === 'DEBUTANT'
                    ? 'bg-yellow-500'
                    : finalNiveau === 'INTERMEDIAIRE'
                      ? 'bg-blue-500'
                      : 'bg-red-500'
                }`}
              >
                {finalNiveau === 'DEBUTANT'
                  ? '🌟 Débutant'
                  : finalNiveau === 'INTERMEDIAIRE'
                    ? '⚡ Intermédiaire'
                    : '🔥 Expert'}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-gray-100 rounded-lg p-6 mb-8 text-left">
              <h3 className="font-bold text-lg text-gray-800 mb-4">Résumé :</h3>
              <div className="space-y-2">
                {questions.map((q, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-200 rounded">
                    <span className="text-sm text-gray-700">
                      Q{idx + 1}: {q.question.substring(0, 35)}...
                    </span>
                    <span className="text-lg">
                      {selectedAnswers[idx] ? '✅' : '❌'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={handleFinish}
              disabled={loading}
              className="w-full p-4 bg-gradient-to-r from-purple-600 to-blue-500 text-white text-lg font-bold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : 'Continuer vers le dashboard'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
