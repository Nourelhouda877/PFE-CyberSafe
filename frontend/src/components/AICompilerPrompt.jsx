import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserFromToken } from '../utils/token';

/**
 * AICompilerPrompt
 * Affiche un message de bienvenue adapté au rôle de l'utilisateur
 * et propose un bouton pour démarrer le premier quiz.
 *
 * Le rôle est lu depuis le JWT stocké en localStorage via `getUserFromToken()`.
 */
export default function AICompilerPrompt() {
  const navigate = useNavigate();

  // Récupère les informations de l'utilisateur à partir du token.
  const user = getUserFromToken();
  const role = user?.role ?? null;

  // Texte d'accueil selon le rôle
  const title = role === 'professionnel' ? 'Bienvenue, professionnel !' : 'Bienvenue, jeune apprenant !';
  const subtitle =
    role === 'professionnel'
      ? "Teste vos connaissances professionnelles en cybersécurité."
      : "Amuse-toi et apprends les bases de la cybersécurité !";

  // Navigation vers le premier quiz selon le rôle
  const handleStart = () => {
    if (role === 'professionnel') {
      navigate('/quiz/professionnel/1');
    } else if (role === 'enfant') {
      navigate('/quiz/enfant/1');
    } else {
      // Si rôle inconnu, rediriger vers une page générique ou afficher une alerte.
      // Ici on redirige vers /quiz/enfant/1 par défaut.
      navigate('/quiz/enfant/1');
    }
  };

  return (
    <div className="mt-6 bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="text-sm text-gray-300 mt-2">{subtitle}</p>

      <div className="mt-4 flex items-center space-x-3">
        <button
          type="button"
          onClick={handleStart}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium"
        >
          Commencer Quiz
        </button>

        <span className="text-xs text-gray-400">Rôle détecté: {role ?? 'inconnu'}</span>
      </div>
    </div>
  );
}
