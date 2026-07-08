// src/App.jsx
// Routing principal — version corrigée avec AuthProvider

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';  // ✅ AJOUT

import AdminDashboard from './pages/AdminDashboard';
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

import DashboardCoursOptionnel from './pages/DashboardCoursOptionnel';
import CyberBot from './components/CyberBot/CyberBot';
import { getUserFromToken } from './utils/token';
import { getLocalNiveau, LEVEL_ROUTES } from './services/LevelService';
import api from './api/axios';


// Pages qui ne doivent PAS déclencher de redirection automatique
const NO_REDIRECT_PATHS = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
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
  '/admin',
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

    // ── Redirection selon rôle + niveau ─────────────────────────────
    if (user.role === 'PROFESSIONNEL') {
      // Toujours vérifier la BDD — le JWT peut contenir un niveau obsolète
      // (ex: après blocage anti-triche, niveau=null en BDD mais DEBUTANT dans le JWT)
      api.get('/api/users/me')
        .then(res => {
          const dbLevel = res.data?.niveau?.toLowerCase() || null;
          if (!dbLevel) {
            // Niveau null en BDD = quiz de positionnement obligatoire
            localStorage.removeItem('userLevel');
            navigate('/ProfessionalQuiz');
          } else {
            localStorage.setItem('userLevel', dbLevel);
            if (dbLevel === 'expert') navigate('/DashboardProExpert');
            else if (dbLevel === 'intermediaire') navigate('/DashboardProIntermediare');
            else navigate('/DashboardProDebutant');
          }
        })
        .catch(() => {
          // Fallback localStorage uniquement
          const savedLevel = localStorage.getItem('userLevel');
          if (savedLevel && savedLevel !== 'null') {
            navigate(LEVEL_ROUTES[savedLevel.toUpperCase()] || '/ProfessionalQuiz');
          } else {
            navigate('/ProfessionalQuiz');
          }
        });
    } else if (user.role === 'ENFANT') {
      api.get('/api/users/me')
        .then(res => {
          const dbLevel = res.data?.niveau?.toLowerCase() || null;
          if (dbLevel) {
            localStorage.setItem('userLevel', dbLevel);
            if (dbLevel === 'expert') navigate('/DashboardEnfantExpert');
            else if (dbLevel === 'intermediaire') navigate('/DashboardEnfantIntermediaire');
            else navigate('/DashboardEnfantDebutant');
          } else {
            localStorage.removeItem('userLevel');
            navigate('/EnfantQuiz');
          }
        })
        .catch(() => {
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
    <AuthProvider>  {/* ✅ AJOUT : enveloppe tout avec AuthProvider */}
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}  // ✅ supprime les warnings React Router
      >
        <OAuthTokenHandler>
          <Routes>
            {/* ── Routes publiques ────────────────────────────── */}
            <Route path="/"                element={<CyberSecurityHomepage />} />
            <Route path="/login"           element={<LoginPage />} />
            <Route path="/signup"          element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPasswordForm />} />

            {/* ── Routes Admin ──────────────────────────────── */}
            <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
            </Route>

            {/* ── Routes Professionnel ──────────────────────── */}
            <Route element={<PrivateRoute allowedRoles={['PROFESSIONNEL']} />}>
              <Route path="/ProfessionalQuiz"        element={<ProfessionalQuiz />} />
              <Route path="/ProLevelSelect"           element={<ProLevelSelect />} />
              <Route path="/ProAccessNiveaux"         element={<ProAccessNiveaux />} />
              <Route path="/DashboardProDebutant"     element={<DashboardProDebutant />} />
              <Route path="/DashboardProIntermediare" element={<DashboardProIntermediare />} />
              <Route path="/DashboardProExpert"       element={<DashboardProExpert />} />
              <Route path="/CoursOptionnel"           element={<DashboardCoursOptionnel />} />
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
    </AuthProvider>  // ✅ FERMETURE AuthProvider
  );
}

// AuthenticatedCyberBot - renders CyberBot only for PROFESSIONNEL and ENFANT roles
// Hidden on quiz de positionnement pages (/EnfantQuiz, /ProfessionalQuiz)
const CYBERBOT_HIDDEN_PATHS = [
  '/EnfantQuiz',
  '/ProfessionalQuiz',
];

function AuthenticatedCyberBot() {
  const location = useLocation();

  const getAllowedUser = () => {
    const user = getUserFromToken();
    return user && (user.role === 'PROFESSIONNEL' || user.role === 'ENFANT') ? user : null;
  };

  const [allowedUser, setAllowedUser] = React.useState(() => getAllowedUser());

  React.useEffect(() => {
    const interval = setInterval(() => {
      setAllowedUser(getAllowedUser());
    }, 1000);

    const handleStorage = () => setAllowedUser(getAllowedUser());
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const isHiddenRoute = CYBERBOT_HIDDEN_PATHS.some(p =>
    location.pathname.toLowerCase().startsWith(p.toLowerCase())
  );

  if (!allowedUser || isHiddenRoute) return null;
  return <CyberBot />;
}


















































