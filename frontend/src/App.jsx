import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import SignUp from './components/SignUp';
import ForgotPasswordForm from './components/ForgotPasswordForm';

import DashboardEnfant from './pages/EnfantQuiz';
import DashboardProDebutant from './pages/DashboardProDebutant';
import DashboardProIntermediare from './pages/DashboardProIntermediare';
import DashboardProExpert from './pages/DashboardProExpert';
import EnfantQuiz from './pages/EnfantQuiz';
import Profile from './pages/Profile';
import Unauthorized from './pages/Unauthorized';
import PrivateRoute from './components/PrivateRoute';
import CyberSecurityHomepage from './pages/CyberSecurityHomepage';
import ProfessionalQuiz from './pages/ProfessionalQuiz';

import { getUserFromToken } from './utils/token';

function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const user = getUserFromToken();

    if (user) {
      // Redirection initiale selon rôle
      if (user.role === 'PROFESSIONNEL') navigate('/ProfessionalQuiz');
      else if (user.role === 'ENFANT') navigate('/EnfantQuiz');
      else navigate('/profile');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const token = params.get('accessToken');
    if (token) {
      localStorage.setItem('accessToken', token);

      // Nettoyer l'URL
      params.delete('accessToken');
      const newSearch = params.toString();
      const newUrl = window.location.pathname + (newSearch ? '?' + newSearch : '');
      window.history.replaceState({}, document.title, newUrl);

      const userFromToken = getUserFromToken();
      if (userFromToken) {
        if (userFromToken.role === 'PROFESSIONNEL') navigate('/ProfessionalQuiz');
        else if (userFromToken.role === 'ENFANT') navigate('/EnfantQuiz');
        else navigate('/profile');
      } else {
        navigate('/login');
      }
    }
  }, [navigate]);

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <OAuthTokenHandler>
        <Routes>
          {/* Page d'accueil */}
          <Route path="/" element={<CyberSecurityHomepage />} />

          {/* Authentification */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />

          {/* Routes PRO protégées */}
          <Route element={<PrivateRoute allowedRoles={['PROFESSIONNEL']} />}>
            <Route path="/ProfessionalQuiz" element={<ProfessionalQuiz />} />
            <Route path="/DashboardProDebutant" element={<DashboardProDebutant />} />
            <Route path="/DashboardProIntermediare" element={<DashboardProIntermediare />} />
            <Route path="/DashboardProExpert" element={<DashboardProExpert />} />
          </Route>

          <Route element={<PrivateRoute allowedRoles={['ENFANT']} />}>
          <Route path="/EnfantQuiz" element={<EnfantQuiz />} />
          </Route>

          {/* Profil */}
          <Route element={<PrivateRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Non autorisé */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Redirection si route inexistante */}
          <Route path="*" element={<Unauthorized />} />
        </Routes>
      </OAuthTokenHandler>
    </BrowserRouter>
  );
}