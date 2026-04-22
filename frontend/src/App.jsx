// src/App.jsx

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';

import ProAccessNiveaux from "./pages/ProAccessNiveaux";

import AdminPrivateRoute from './components/AdminPrivateRoute';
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
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';

import { getUserFromToken } from './utils/token';
import { LEVEL_ROUTES } from './services/LevelService';
import { getLevelRoute } from './utils/levelRoute';

// ── Pages où on NE redirige JAMAIS automatiquement ──────────────────
const PROTECTED_PATHS = [
  '/admin',
  '/DashboardEnfantDebutant',
  '/DashboardEnfantIntermediaire',
  '/DashboardEnfantExpert',
  '/DashboardAccess',
  '/DashboardProDebutant',
  '/DashboardProIntermediare',
  '/DashboardProExpert',
  '/ProAccessNiveaux',
  '/ProLevelSelect',
  '/EnfantQuiz',
  '/ProfessionalQuiz',
  '/profile',
  '/unauthorized',
  '/signup',
  '/forgot-password',
  '/login'  // évi
];

function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.toLowerCase();

    // ── Ne jamais rediriger si on est déjà sur une page protégée ──
    const isProtected = PROTECTED_PATHS.some(p => path.startsWith(p));
    if (isProtected) return;

    // ── Gérer le callback OAuth (token dans l'URL) ─────────────────
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('accessToken');

    if (oauthToken) {
      localStorage.setItem('accessToken', oauthToken);

      // reset niveau → force quiz
      localStorage.removeItem('userLevel');

      params.delete('accessToken');
      const newSearch = params.toString();

      window.history.replaceState({}, document.title, window.location.pathname + (newSearch ? '?' + newSearch : ''));
    }

    // ── Lire le user depuis le token ───────────────────────────────
    const user = getUserFromToken();
    // Pas connecté → laisser les routes gérer (LoginPage s'affiche)
    if (!user) return;

    // ── Connecté → rediriger vers le bon dashboard ─────────────────
    // Mettre à jour userLevel depuis le token JWT (source fiable = BDD)
    if (user.niveau) {
      localStorage.setItem('userLevel', user.niveau.toLowerCase());
    }

    if (user.role === 'ADMIN') {
      navigate('/admin/dashboard', { replace: true });
      return;
    }

    // ── PROFESSIONNEL ──
    if (user.role === 'PROFESSIONNEL') {

      if (!user.niveau) {
        // priorité au JWT → quiz obligatoire
        navigate('/ProfessionalQuiz', { replace: true });
      } else {
        const niveauUpper = user.niveau.toUpperCase();
        const route = LEVEL_ROUTES[niveauUpper] || '/DashboardProDebutant';
        navigate(route, { replace: true });
      }

    }

    // ── ENFANT ──
    else if (user.role === 'ENFANT') {

      if (!user.niveau) {
        navigate('/EnfantQuiz', { replace: true });
      } else {
        const niveauLower = user.niveau.toLowerCase();

        if (niveauLower === 'expert') {
          navigate('/DashboardEnfantExpert', { replace: true });
        } else if (niveauLower === 'intermediaire') {
          navigate('/DashboardEnfantIntermediaire', { replace: true });
        } else {
          navigate('/DashboardEnfantDebutant', { replace: true });
        }
      }

    }

    // ── fallback (MERGED from second version) ──
    else {
      const savedLevel = localStorage.getItem('userLevel');

      if (savedLevel) {
        navigate(getLevelRoute(user.role), { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    }

  }, [navigate, location.pathname]);

  return children;
}


export default function App() {
  return (
    <BrowserRouter>
      <OAuthTokenHandler>

        <Routes>

          {/* ── PUBLIC ── */}
          <Route path="/" element={<CyberSecurityHomepage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />

          {/* ── PROFESSIONNEL ── */}
          <Route element={<PrivateRoute allowedRoles={['PROFESSIONNEL']} />}>
            <Route path="/ProfessionalQuiz" element={<ProfessionalQuiz />} />
            <Route path="/ProAccessNiveaux" element={<ProAccessNiveaux />} />
            <Route path="/DashboardProDebutant" element={<DashboardProDebutant />} />
            <Route path="/DashboardProIntermediare" element={<DashboardProIntermediare />} />
            <Route path="/DashboardProExpert" element={<DashboardProExpert />} />
          </Route>

          {/* ── ENFANT ── */}
          <Route element={<PrivateRoute allowedRoles={['ENFANT']} />}>
            <Route path="/EnfantQuiz" element={<EnfantQuiz />} />
            <Route path="/DashboardAccess" element={<DashboardAccessPage />} />
            <Route path="/DashboardEnfantDebutant" element={<DashboardEnfantDebutant />} />
            <Route path="/DashboardEnfantIntermediaire" element={<DashboardEnfantIntermediaire />} />
            <Route path="/DashboardEnfantExpert" element={<DashboardEnfantExpert />} />
          </Route>

          {/* ── PROFILE ── */}
          <Route element={<PrivateRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>
          {/* ── ADMIN ── */}

          {/* ── ADMIN ROUTES ── */}

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route element={<AdminPrivateRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>

          {/* ── ERRORS ── */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<Unauthorized />} />

        </Routes>

      </OAuthTokenHandler>
    </BrowserRouter>
  );
}