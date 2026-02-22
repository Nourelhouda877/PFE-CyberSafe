import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * ProfileIcon
 * Petite icône cliquable affichée en haut à droite qui redirige vers /profile
 * Utilise un SVG simple (comme HeroIcons UserCircle) pour éviter les dépendances.
 */
export default function ProfileIcon({ size = 36, className = '' }) {
  const navigate = useNavigate();

  return (
    <button
      aria-label="Ouvrir le profil"
      onClick={() => navigate('/profile')}
      className={`flex items-center justify-center rounded-full hover:bg-white/5 p-1 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className="w-full h-full text-white"
      >
        <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5a7.5 7.5 0 0115 0" />
      </svg>
    </button>
  );
}
