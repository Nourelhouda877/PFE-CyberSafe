import React from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

export default function LoginPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div>
        <LoginForm />
        <div className="mt-4 text-center">
          <span className="text-sm text-gray-600">Pas encore inscrit ? </span>
          <button onClick={() => navigate('/signup')} className="ml-2 text-sm font-semibold text-green-600 hover:underline">S'inscrire</button>
        </div>
      </div>
    </div>
  );
}
