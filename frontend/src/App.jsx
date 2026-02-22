import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import SignUp from './components/SignUp';
import ForgotPasswordForm from './components/ForgotPasswordForm';

import DashboardEnfant from './pages/DashboardEnfant';
import DashboardPro from './pages/DashboardPro';
import Profile from './pages/Profile';
import Unauthorized from './pages/Unauthorized';
import PrivateRoute from './components/PrivateRoute';
import CyberSecurityHomepage from './pages/CyberSecurityHomepage';
import QuizEnfant from './pages/QuizEnfant';
import QuizProfessionnel from './pages/QuizProfessionnel';

import { getUserFromToken } from './utils/token';

function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    // Vérifie si token déjà stocké
    const storedToken = localStorage.getItem('accessToken');
    const user = getUserFromToken();

    if (user) {
      // Si token valide → redirection directe vers profil
      navigate('/profile');
    }

    // Si token dans URL (OAuth login)
    const params = new URLSearchParams(window.location.search);
    const token = params.get('accessToken');
    if (token) {
      localStorage.setItem('accessToken', token);

      // Nettoyer l'URL
      params.delete('accessToken');
      const newSearch = params.toString();
      const newUrl = window.location.pathname + (newSearch ? '?' + newSearch : '');
      window.history.replaceState({}, document.title, newUrl);

      // Redirection vers profil
      const userFromToken = getUserFromToken();
      if (userFromToken) {
        navigate('/profile');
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

          <Route path="/" element={<CyberSecurityHomepage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />

          <Route path="/quiz-enfant" element={<QuizEnfant />} />
          <Route path="/quiz-pro" element={<QuizProfessionnel />} />

          <Route element={<PrivateRoute allowedProfils={["ENFANT"]} />}>
            <Route path="/dashboard-enfant" element={<DashboardEnfant />} />
          </Route>

          <Route element={<PrivateRoute allowedRoles={["PROFESSIONNEL", "ADMIN"]} />}>
            <Route path="/dashboard-pro" element={<DashboardPro />} />
          </Route>

          <Route element={<PrivateRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="/unauthorized" element={<Unauthorized />} />

        </Routes>
      </OAuthTokenHandler>
    </BrowserRouter>
  );
}