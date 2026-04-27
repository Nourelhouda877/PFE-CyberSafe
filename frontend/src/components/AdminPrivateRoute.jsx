import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function AdminPrivateRoute() {
  const adminToken  = localStorage.getItem('adminToken');
  const accessToken = localStorage.getItem('accessToken');

  // Accepte adminToken (login admin dédié)
  if (adminToken) return <Outlet />;

  // Accepte accessToken si role = ADMIN
  if (accessToken) {
    try {
      const payload = JSON.parse(atob(accessToken.split('.')[1]));
      if (payload.role === 'ADMIN') return <Outlet />;
    } catch {}
  }

  return <Navigate to="/admin/login" replace />;
}