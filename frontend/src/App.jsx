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
import DashboardCoursOptionnel from './pages/DashboardCoursOptionnel';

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
  '/CoursOptionnel',
];

function OAuthTokenHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [oauthProcessing, setOauthProcessing] = React.useState(false);
  const [oauthError, setOauthError] = React.useState(null);

  useEffect(() => {

    // ── Ne pas rediriger si déjà sur page protégée ──
    const isProtectedPage = NO_REDIRECT_PATHS.some(p =>
      location.pathname.toLowerCase().startsWith(p.toLowerCase())
    );
    if (isProtectedPage) return;

    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('accessToken');
    const oauthError = params.get('error');

    // ── Gestion des erreurs OAuth renvoyées par le backend ──
    if (oauthError) {
      params.delete('error');
      const newSearch = params.toString();
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + (newSearch ? '?' + newSearch : '')
      );

      // Nettoyer sessionStorage OAuth pending
      sessionStorage.removeItem('oauth_pending_mode');
      sessionStorage.removeItem('oauth_pending_role');
      sessionStorage.removeItem('oauth_pending_age');
      sessionStorage.removeItem('oauth_pending_profession');

      if (oauthError === 'not_registered') {
        navigate('/signup?error=not_registered');
      } else if (oauthError === 'already_exists') {
        // ✅ CORRECTION : le backend renvoyait vers /register (inexistant), maintenant /signup
        navigate('/signup?error=already_exists');
      } else if (oauthError === 'role_required') {
        navigate('/signup?error=role_required');
      }
      return;
    }

    // ── Gestion OAuth token dans URL ──
    if (oauthToken) {
      setOauthProcessing(true);

      localStorage.setItem('accessToken', oauthToken);

      // ✅ CORRECTION : Nettoyer sessionStorage OAuth pending après succès
      sessionStorage.removeItem('oauth_pending_mode');
      sessionStorage.removeItem('oauth_pending_role');
      sessionStorage.removeItem('oauth_pending_age');
      sessionStorage.removeItem('oauth_pending_profession');

      // reset niveau → force quiz si niveau absent du JWT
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
    if (!user) {
      setOauthProcessing(false);
      return;
    }

    // ── ADMIN priorité ──
    if (user.role === 'ADMIN') {
      navigate('/admin/dashboard');
      setOauthProcessing(false);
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

    setOauthProcessing(false);

  }, [navigate, location.pathname]);

  // ✅ CORRECTION : Afficher un écran de chargement pendant le traitement OAuth
  // pour éviter tout flash de contenu ou redirection prématurée
  if (oauthProcessing) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#0f172a', color: '#fff', flexDirection: 'column', gap: '16px'
      }}>
        <div style={{
          width: '48px', height: '48px', border: '3px solid #3b82f6',
          borderTopColor: 'transparent', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ fontSize: '14px', color: '#94a3b8' }}>Finalisation de l'inscription...</p>
      </div>
    );
  }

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
            <Route path="/CoursOptionnel" element={<DashboardCoursOptionnel />} />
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