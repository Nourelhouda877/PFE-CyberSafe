import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getUserFromToken } from '../utils/token';

/**
 * PrivateRoute protecte des routes en fonction des claims du JWT.
 * Props:
 *  - allowedRoles: array of role strings (e.g. ['PROFESSIONNEL','ADMIN'])
 *  - allowedProfils: array of profil strings (e.g. ['ENFANT'])
 * Si aucune restriction fournie, la présence d'un token suffit.
 */
export default function PrivateRoute({ allowedRoles = null, allowedProfils = null }) {
  const user = getUserFromToken();

  // Pas d'utilisateur authentifié
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Vérification des profils si fournis
  if (allowedProfils && allowedProfils.length > 0) {
    if (!allowedProfils.includes(user.profil)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // Vérification des rôles si fournis
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // Tout est ok, on rend l'outlet (les enfants) de la route
  return <Outlet />;
}
