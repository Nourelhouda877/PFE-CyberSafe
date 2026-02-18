import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignUp from './components/SignUp';
import DashboardEnfant from './pages/DashboardEnfant';
import DashboardPro from './pages/DashboardPro';
import Unauthorized from './pages/Unauthorized';
import PrivateRoute from './components/PrivateRoute';
import CyberSecurityHomepage from './pages/CyberSecurityHomepage';
import QuizEnfant from './pages/QuizEnfant';
import QuizProfessionnel from './pages/QuizProfessionnel';
import { getUserFromToken } from './utils/token';

// Helper component to process OAuth redirect token on initial load
function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('accessToken');
    if (token) {
      localStorage.setItem('accessToken', token);
      // remove token from URL
      params.delete('accessToken');
      const newSearch = params.toString();
      const newUrl = window.location.pathname + (newSearch ? '?' + newSearch : '');
      window.history.replaceState({}, document.title, newUrl);

      const user = getUserFromToken();
      if (user) {
        if (user.profil === 'ENFANT') navigate('/quiz-enfant');
        else if (user.role === 'PROFESSIONNEL' || user.role === 'ADMIN') navigate('/quiz-pro');
        else navigate('/');
      } else {
        navigate('/');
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
        {/* Page d'accueil principale */}
        <Route path="/" element={<CyberSecurityHomepage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/quiz-enfant" element={<QuizEnfant />} />
        <Route path="/quiz-pro" element={<QuizProfessionnel />} />

        {/* Routes protégées */}
        <Route element={<PrivateRoute allowedProfils={["ENFANT"]} />}>
          <Route path="/dashboard-enfant" element={<DashboardEnfant />} />
        </Route>

        <Route element={<PrivateRoute allowedRoles={["PROFESSIONNEL", "ADMIN"]} />}>
          <Route path="/dashboard-pro" element={<DashboardPro />} />
        </Route>

        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
      </OAuthTokenHandler>
    </BrowserRouter>
  );
}
