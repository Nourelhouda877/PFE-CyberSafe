import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserFromToken } from '../utils/token';
import api from '../api/axios';
import { Check, X, Volume2 } from 'lucide-react';

export default function ProfessionalQuiz() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const questions = [
    // ===== Niveau 1 - Bases (1 point) =====
    {
      id: 1,
      level: 'Niveau 1 - Bases',
      points: 1,
      question: 'Que signifie HTTPS ?',
      type: 'multiple',
      options: [
        { text: 'Hyper Text Transfer Protocol Secure', correct: true },
        { text: 'High Transmission Protocol System', correct: false },
        { text: 'Host Transfer Secure', correct: false },
        { text: 'Hyper Tool Private System', correct: false },
      ],
    },
    {
      id: 2,
      level: 'Niveau 1 - Bases',
      points: 1,
      question: 'Un firewall sert à :',
      type: 'multiple',
      options: [
        { text: 'Accélérer internet', correct: false },
        { text: 'Bloquer les accès non autorisés', correct: true },
        { text: 'Nettoyer les virus', correct: false },
        { text: 'Sauvegarder les données', correct: false },
      ],
    },
    {
      id: 3,
      level: 'Niveau 1 - Bases',
      points: 1,
      question: 'Le phishing est :',
      type: 'multiple',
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
      level: 'Niveau 2 - Intermédiaire',
      points: 2,
      question: 'Différence entre authentification et autorisation ?',
      type: 'multiple',
      options: [
        { text: 'Pas de différence', correct: false },
        { text: 'Authentification = identité, Autorisation = droits d\'accès', correct: true },
        { text: 'Authentification = droits, Autorisation = identité', correct: false },
        { text: 'Les deux sont identiques en cybersécurité', correct: false },
      ],
    },
    {
      id: 5,
      level: 'Niveau 2 - Intermédiaire',
      points: 2,
      question: 'Quel est le rôle d\'un JWT ?',
      type: 'multiple',
      options: [
        { text: 'Crypter les données sensibles', correct: false },
        { text: 'Gérer l\'authentification via un token sécurisé', correct: true },
        { text: 'Protéger les serveurs', correct: false },
        { text: 'Détecter les virus', correct: false },
      ],
    },
    {
      id: 6,
      level: 'Niveau 2 - Intermédiaire',
      points: 2,
      question: 'Une attaque XSS permet :',
      type: 'multiple',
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
      level: 'Niveau 3 - Avancé',
      points: 3,
      question: 'Que signifie OWASP ?',
      type: 'text',
      correctAnswer: 'Open Web Application Security Project',
      hint: 'Deux mots majeurs: O et W',
    },
    {
      id: 8,
      level: 'Niveau 3 - Avancé',
      points: 3,
      question: 'Expliquez brièvement la différence entre chiffrement symétrique et asymétrique',
      type: 'text',
      correctAnswer: 'Symétrique = même clé, Asymétrique = clé publique + clé privée',
      hint: 'Penser aux nombres de clés utilisées',
    },
    {
      id: 9,
      level: 'Niveau 3 - Avancé',
      points: 3,
      question: 'Comment sécuriser une API REST ? (listez au moins 3 méthodes)',
      type: 'text',
      correctAnswer: 'HTTPS, JWT, validation des entrées, rate limiting, CORS sécurisé',
      hint: 'HTTPS, JWT, validation, rate limiting, CORS',
    },
  ];

  useEffect(() => {
    const userData = getUserFromToken();
    if (!userData) {
      navigate('/login');
      return;
    }
    if (userData.role !== 'PROFESSIONNEL') {
      navigate('/dashboard');
      return;
    }
    setUser(userData);
  }, [navigate]);

  const handleAnswer = (optionIndex) => {
    if (questions[currentQuestion].type === 'multiple') {
      const isCorrect = questions[currentQuestion].options[optionIndex].correct;
      setSelectedAnswers({
        ...selectedAnswers,
        [currentQuestion]: isCorrect,
      });

      if (isCorrect) {
        setScore(score + questions[currentQuestion].points);
      }

      setTimeout(() => {
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion(currentQuestion + 1);
        } else {
          setShowResults(true);
        }
      }, 500);
    }
  };

  const handleTextAnswer = (answer) => {
    const correctAnswer = questions[currentQuestion].correctAnswer.toLowerCase().trim();
    const userAnswer = answer.toLowerCase().trim();
    const isCorrect = userAnswer.includes(correctAnswer) || correctAnswer.includes(userAnswer);

    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion]: isCorrect,
    });

    if (isCorrect) {
      setScore(score + questions[currentQuestion].points);
    }

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        setShowResults(true);
      }
    }, 500);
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
    return <div className="flex items-center justify-center h-screen">Chargement...</div>;
  }

  const finalScore = score;
  const maxScore = questions.reduce((acc, q) => acc + q.points, 0);
  const percentage = Math.round((finalScore / maxScore) * 100);
  const finalNiveau = getNiveauFromScore(finalScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-4">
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
              <span className="text-sm font-bold text-purple-600">
                {questions[currentQuestion].level}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-600">
              <span>Points: {score}/{maxScore}</span>
              <span className="font-bold">+{questions[currentQuestion].points} pts</span>
            </div>
          </div>

          {/* Question */}
          <div className="bg-white rounded-lg p-8 shadow-lg">
            <div className="flex items-start justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 pr-4">
                {questions[currentQuestion].question}
              </h2>
              <Volume2 className="text-purple-600 flex-shrink-0" size={24} />
            </div>

            {/* Multiple Choice Options */}
            {questions[currentQuestion].type === 'multiple' && (
              <div className="space-y-3">
                {questions[currentQuestion].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    className="w-full p-4 text-left border-2 border-gray-300 rounded-lg hover:border-purple-600 hover:bg-purple-50 transition-all font-medium text-gray-700 hover:text-purple-700"
                  >
                    <span className="inline-block w-6 h-6 rounded-full border-2 border-gray-300 mr-3"></span>
                    {option.text}
                  </button>
                ))}
              </div>
            )}

            {/* Text Answer */}
            {questions[currentQuestion].type === 'text' && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>💡 Indice:</strong> {questions[currentQuestion].hint}
                  </p>
                </div>
                <input
                  id="textAnswer"
                  type="text"
                  placeholder="Entrez votre réponse..."
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-purple-600"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleTextAnswer(e.target.value);
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = document.getElementById('textAnswer');
                    handleTextAnswer(input.value);
                  }}
                  className="w-full p-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg transition-all"
                >
                  Valider la réponse
                </button>
              </div>
            )}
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
              <div className="inline-flex items-center justify-center w-48 h-48 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg">
                <div className="w-44 h-44 rounded-full bg-white flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
                    {finalScore}/{maxScore}
                  </span>
                  <span className="text-gray-600 font-semibold mt-2">{percentage}%</span>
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
              <h3 className="font-bold text-lg text-gray-800 mb-4">Résumé de vos réponses :</h3>
              <div className="space-y-2">
                {questions.map((q, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-200 rounded">
                    <span className="text-sm text-gray-700">
                      Question {idx + 1}: {q.question.substring(0, 40)}...
                    </span>
                    {selectedAnswers[idx] ? (
                      <Check className="text-green-500" size={20} />
                    ) : (
                      <X className="text-red-500" size={20} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={handleFinish}
              disabled={loading}
              className="w-full p-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-lg font-bold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Enregistrement en cours...' : 'Continuer vers le tableau de bord'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
