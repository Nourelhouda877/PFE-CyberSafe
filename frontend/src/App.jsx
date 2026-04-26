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


// Pages qui ne doivent PAS déclencher de redirection automatique
const NO_REDIRECT_PATHS = [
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
];

function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {

    // ── Ne pas rediriger si déjà sur page protégée ──
    const isProtectedPage = NO_REDIRECT_PATHS.some(p =>
      location.pathname.toLowerCase().startsWith(p.toLowerCase())
    );
    if (isProtectedPage) return;

    // ── Gestion OAuth token dans URL ──
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('accessToken');

    if (oauthToken) {
      localStorage.setItem('accessToken', oauthToken);

      // reset niveau → force quiz
      localStorage.removeItem('userLevel');

      params.delete('accessToken');
      const newSearch = params.toString();

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + (newSearch ? '?' + newSearch : '')
      );
    }

    const user = getUserFromToken();
    if (!user) return;

    // ── ADMIN priorité ──
    if (user.role === 'ADMIN') {
      navigate('/admin/dashboard');
      return;
    }

    // ── PROFESSIONNEL ──
    if (user.role === 'PROFESSIONNEL') {

      if (!user.niveau) {
        navigate('/ProfessionalQuiz');
      } else {
        const niveauUpper = user.niveau.toUpperCase();
        const route = LEVEL_ROUTES[niveauUpper] || '/DashboardProDebutant';
        navigate(route);
      }

    }

    // ── ENFANT ──
    else if (user.role === 'ENFANT') {

      if (!user.niveau) {
        navigate('/EnfantQuiz');
      } else {
        const niveauLower = user.niveau.toLowerCase();

        if (niveauLower === 'expert') {
          navigate('/DashboardEnfantExpert');
        } else if (niveauLower === 'intermediaire') {
          navigate('/DashboardEnfantIntermediaire');
        } else {
          navigate('/DashboardEnfantDebutant');
        }
      }

    }

    // ── fallback ──
    else {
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