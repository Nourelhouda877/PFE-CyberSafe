import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';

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

import { getUserFromToken } from './utils/token';
import { getLevelRoute } from './utils/levelRoute';

// Pages qui ne doivent PAS déclencher de redirection automatique
const NO_REDIRECT_PATHS = [
  '/DashboardEnfantDebutant',
  '/DashboardEnfantIntermediaire',
  '/DashboardEnfantExpert',
  '/DashboardAccess',
  '/DashboardProDebutant',
  '/DashboardProIntermediare',
  '/DashboardProExpert',
  '/EnfantQuiz',
  '/ProfessionalQuiz',
  '/profile',
  '/unauthorized',
];

function OAuthTokenHandler({ children }) {
  const navigate  = useNavigate();
  const location  = useLocation();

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
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + (newSearch ? '?' + newSearch : '')
      );
    }

    const user = getUserFromToken();
    if (!user) return; // non connecté → laisser les routes gérer

    // ── Toujours écraser userLevel depuis le token JWT (source = BDD) ──
    if (user.niveau) {
      const niveau = user.niveau.toLowerCase();
      localStorage.setItem('userLevel', niveau);
    }

    const savedLevel = localStorage.getItem('userLevel');

    if (savedLevel) {
      navigate(getLevelRoute(user.role));
    } else {
      if (user.role === 'PROFESSIONNEL') navigate('/ProfessionalQuiz');
      else if (user.role === 'ENFANT')   navigate('/EnfantQuiz');
      else                               navigate('/profile');
    }
  }, [navigate, location.pathname]);

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <OAuthTokenHandler>
        <Routes>
          <Route path="/"                element={<CyberSecurityHomepage />} />
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/signup"          element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />

          <Route element={<PrivateRoute allowedRoles={['PROFESSIONNEL']} />}>
            <Route path="/ProfessionalQuiz" element={<ProfessionalQuiz />} />
          </Route>
          <Route element={<PrivateRoute allowedRoles={['ENFANT']} />}>
            <Route path="/EnfantQuiz" element={<EnfantQuiz />} />
          </Route>

          <Route element={<PrivateRoute allowedRoles={['PROFESSIONNEL']} />}>
            <Route path="/DashboardProDebutant"     element={<DashboardProDebutant />} />
            <Route path="/DashboardProIntermediare" element={<DashboardProIntermediare />} />
            <Route path="/DashboardProExpert"       element={<DashboardProExpert />} />
          </Route>

          <Route element={<PrivateRoute allowedRoles={['ENFANT']} />}>
            <Route path="/DashboardAccess"              element={<DashboardAccessPage />} />
            <Route path="/DashboardEnfantDebutant"      element={<DashboardEnfantDebutant />} />
            <Route path="/DashboardEnfantIntermediaire" element={<DashboardEnfantIntermediaire />} />
            <Route path="/DashboardEnfantExpert"        element={<DashboardEnfantExpert />} />
          </Route>

          <Route element={<PrivateRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*"             element={<Unauthorized />} />
        </Routes>
      </OAuthTokenHandler>
    </BrowserRouter>
  );
}