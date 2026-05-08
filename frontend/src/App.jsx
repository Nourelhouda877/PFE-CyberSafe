// src/App.jsx
// Routing principal — version mise à jour avec ProLevelSelect et persistance niveau

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import ProAccessNiveaux from "./pages/ProAccessNiveaux";
import ProLevelSelect from "./pages/ProLevelSelect";

import LoginPage from './pages/LoginPage';
import SignUp from './components/SignUp';
import ForgotPasswordForm from './components/ForgotPasswordForm';

import DashboardProDebutant from './pages/DashboardProDebutant';
import DashboardProIntermediare from './pages/DashboardProIntermediare';
import DashboardProExpert from './pages/DashboardProExpert';

import DashboardAccessPage from './pages/DashboardAccessPage';
import DashboardEnfantDebutant from './pages/DashboardEnfantDebutant';
import DashboardEnfantIntermediaire from './pages/DashboardEnfantIntermediaire';
import DashboardEnfantExpert from './pages/DashboardEnfantExpert';

import EnfantQuiz from './pages/EnfantQuiz';
import ProfessionalQuiz from './pages/ProfessionalQuiz';
import Profile from './pages/Profile';
import Unauthorized from './pages/Unauthorized';
import PrivateRoute from './components/PrivateRoute';
import CyberSecurityHomepage from './pages/CyberSecurityHomepage';

import CyberBot from './components/CyberBot/CyberBot';
import { getUserFromToken } from './utils/token';
import { getLocalNiveau, LEVEL_ROUTES } from './services/LevelService';
import api from './api/axios';



// Pages qui ne doivent PAS déclencher de redirection automatique
const NO_REDIRECT_PATHS = [
  '/DashboardEnfantDebutant',
  '/DashboardEnfantIntermediaire',
  '/DashboardEnfantExpert',
  '/DashboardAccess',
  '/DashboardProDebutant',
  '/DashboardProIntermediare',
  '/DashboardProExpert',  '/ProAccessNiveaux',  '/ProLevelSelect',
  '/EnfantQuiz',
  '/ProfessionalQuiz',
  '/profile',
  '/unauthorized',
];

function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // ── Si on est déjà sur une page dashboard/quiz → ne pas rediriger ──
    const isProtectedPage = NO_REDIRECT_PATHS.some(p =>
      location.pathname.toLowerCase().startsWith(p.toLowerCase())
    );
    if (isProtectedPage) return;

    // ── Gérer le callback OAuth (token dans l'URL) ───────────────────
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('accessToken');
    if (oauthToken) {
      localStorage.setItem('accessToken', oauthToken);
      params.delete('accessToken');
      const newSearch = params.toString();
      window.history.replaceState({}, document.title, window.location.pathname + (newSearch ? '?' + newSearch : ''));
    }

    const user = getUserFromToken();
    if (!user) return;

    // ── NE PAS synchroniser le niveau depuis le JWT ──────────────────
    // IMPORTANT : Le JWT peut contenir un niveau obsolète (ex: "EXPERT"
    // défini lors du quiz de positionnement initial, alors que la vraie
    // progression de l'utilisateur est encore DEBUTANT).
    // Le niveau correct est écrit dans localStorage par LoginForm.jsx
    // après vérification depuis /api/users/me (BDD source de vérité).
    // Ici on se contente de lire ce qui est déjà dans localStorage.

    // ── Redirection selon rôle + niveau ─────────────────────────────
    if (user.role === 'PROFESSIONNEL') {
      const savedLevel = getLocalNiveau();
      if (savedLevel && savedLevel !== 'DEBUTANT') {
        navigate(LEVEL_ROUTES[savedLevel] || '/ProLevelSelect');
      } else if (savedLevel === 'DEBUTANT') {
        navigate('/DashboardProDebutant');
      } else {
        navigate('/ProfessionalQuiz');
      }
    } else if (user.role === 'ENFANT') {
      // ── For ENFANT: always validate level against DB before redirecting ──
      // This prevents accessing locked levels after reconnection.
      api.get('/api/users/me')
        .then(res => {
          const dbLevel = res.data?.niveau?.toLowerCase() || null;
          if (dbLevel) {
            // DB is the source of truth — sync and redirect
            localStorage.setItem('userLevel', dbLevel);
            if (dbLevel === 'expert') navigate('/DashboardEnfantExpert');
            else if (dbLevel === 'intermediaire') navigate('/DashboardEnfantIntermediaire');
            else navigate('/DashboardEnfantDebutant');
          } else {
            // No level in DB → quiz required
            localStorage.removeItem('userLevel');
            navigate('/EnfantQuiz');
          }
        })
        .catch(() => {
          // Fallback to localStorage if network error
          const savedLevel = localStorage.getItem('userLevel');
          if (savedLevel) {
            if (savedLevel === 'expert') navigate('/DashboardEnfantExpert');
            else if (savedLevel === 'intermediaire') navigate('/DashboardEnfantIntermediaire');
            else navigate('/DashboardEnfantDebutant');
          } else {
            navigate('/EnfantQuiz');
          }
        });
    } else {
      navigate('/profile');
    }
  }, [navigate, location.pathname]);

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <OAuthTokenHandler>
        <Routes>
          {/* ── Routes publiques ────────────────────────────── */}
          <Route path="/"                element={<CyberSecurityHomepage />} />
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/signup"          element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />

          {/* ── Routes Professionnel ──────────────────────── */}
          <Route element={<PrivateRoute allowedRoles={['PROFESSIONNEL']} />}>
            <Route path="/ProfessionalQuiz"       element={<ProfessionalQuiz />} />
            <Route path="/ProLevelSelect"          element={<ProLevelSelect />} />
            <Route path="/ProAccessNiveaux"        element={<ProAccessNiveaux />} />
            <Route path="/DashboardProDebutant"    element={<DashboardProDebutant />} />
            <Route path="/DashboardProIntermediare" element={<DashboardProIntermediare />} />
            <Route path="/DashboardProExpert"      element={<DashboardProExpert />} />
          </Route>

          {/* ── Routes Enfant ─────────────────────────────── */}
          <Route element={<PrivateRoute allowedRoles={['ENFANT']} />}>
            <Route path="/EnfantQuiz"                   element={<EnfantQuiz />} />
            <Route path="/DashboardAccess"              element={<DashboardAccessPage />} />
            <Route path="/DashboardEnfantDebutant"      element={<DashboardEnfantDebutant />} />
            <Route path="/DashboardEnfantIntermediaire" element={<DashboardEnfantIntermediaire />} />
            <Route path="/DashboardEnfantExpert"        element={<DashboardEnfantExpert />} />
          </Route>

          {/* ── Route Profile (tout rôle authentifié) ──────── */}
          <Route element={<PrivateRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*"             element={<Unauthorized />} />
        </Routes>

        {/* CyberBot flottant pour tous les utilisateurs connectés */}
        <AuthenticatedCyberBot />
      </OAuthTokenHandler>
    </BrowserRouter>
  );
}

// AuthenticatedCyberBot - renders CyberBot only when user is logged in
function AuthenticatedCyberBot() {
  const user = getUserFromToken();
  if (!user) return null;
  return <CyberBot />;
}
