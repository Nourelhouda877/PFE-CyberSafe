import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileIcon from '../components/ProfileIcon';
import { getUserFromToken } from '../utils/token';

/**
 * QuizPage
 * - Lit le rôle depuis le token JWT et charge un petit quiz d'exemple adapté.
 * - Affiche une icône de profil en haut à droite qui redirige vers la page profil.
 * - Conçu avec Tailwind pour un look simple et professionnel.
 */
export default function QuizPage() {
  const navigate = useNavigate();
  const user = getUserFromToken();
  const role = user?.role ?? 'enfant';

  // Exemple de questions par rôle (très simple)
  const questionsPool = {
    professionnel: [
      {
        id: 1,
        text: "Quelle est la meilleure pratique pour protéger les mots de passe ?",
        options: ['Stocker en clair', 'Hasher + salt', 'Envoyer par email', 'Utiliser le nom d\'utilisateur'],
        answerIndex: 1,
      },
      {
        id: 2,
        text: "Qu\'est-ce que le phishing ?",
        options: ['Attaque physique', 'Usurpation d\'identité par message', 'Type de firewall', 'Sauvegarde'],
        answerIndex: 1,
      },
    ],
    enfant: [
      {
        id: 1,
        text: "Que faire si un inconnu demande ton mot de passe ?",
        options: ['Le donner', 'Ignorer et prévenir un adulte', 'Cliquer sur un lien', 'Partager sur chat'],
        answerIndex: 1,
      },
      {
        id: 2,
        text: "Quel est un mot de passe sûr ?",
        options: ['1234', 'nom+date', 'motDePasseLong&Chaotique', 'password'],
        answerIndex: 2,
      },
    ],
  };

  const questions = questionsPool[role] || questionsPool.enfant;
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleAnswer = (i) => {
    const q = questions[index];
    if (i === q.answerIndex) setScore((s) => s + 1);
    if (index + 1 >= questions.length) {
      setCompleted(true);
    } else {
      setIndex((n) => n + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white p-6">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Quiz {role === 'professionnel' ? 'Professionnel' : 'Enfant'}</h1>
            <p className="text-sm text-gray-300">Mets tes connaissances à l'épreuve — question {index + 1}/{questions.length}</p>
          </div>
          <div className="flex items-center gap-3">
            <ProfileIcon />
          </div>
        </header>

        <main className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6">
          {!completed ? (
            <section>
              <h2 className="text-lg font-semibold mb-3">{questions[index].text}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {questions[index].options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAnswer(i)}
                    className="text-left p-3 rounded-lg bg-white/6 hover:bg-white/10 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="text-center">
              <h2 className="text-2xl font-bold mb-2">Quiz terminé</h2>
              <p className="text-gray-300 mb-4">Score: {score} / {questions.length}</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => { setIndex(0); setScore(0); setCompleted(false); }} className="px-4 py-2 bg-blue-600 rounded-lg">Recommencer</button>
                <button onClick={() => navigate('/profile')} className="px-4 py-2 bg-white/5 rounded-lg">Voir le profil</button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
