/**
 * Enhanced Login Form Component
 * Fully integrated with backend API and proper error handling
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { validateLoginForm, getFieldError } from '../utils/validation.js';

const Shield = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);

export default function LoginForm() {
  const navigate = useNavigate();
  const { login, isLoading, error: authError, clearError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [touched, setTouched] = useState(new Set());

  // Clear errors when user starts typing
  useEffect(() => {
    if (authError) {
      clearError();
    }
  }, [email, password]);

  const handleBlur = (field) => {
    setTouched((prev) => new Set(prev).add(field));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validation = validateLoginForm(email, password);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      return;
    }

    setValidationErrors([]);

    try {
      const request = { email, password };
      await login(request);

      // Redirect based on role
      const token = localStorage.getItem('accessToken');
      if (token) {
        navigate('/profile');
      }
    } catch (err) {
      // Error is handled by context
      console.error('Login failed:', err);
    }
  };

  const emailError = getFieldError(validationErrors, 'email');
  const passwordError = getFieldError(validationErrors, 'password');

  return (
    <div className="w-full max-w-md">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        
        .orbitron {
          font-family: 'Orbitron', sans-serif;
        }
        
        .glass-morphism {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .form-input {
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 14px;
          transition: all 0.3s ease;
        }
        
        .form-input:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(59, 130, 246, 0.5);
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
        }
        
        .form-input.error {
          border-color: rgba(239, 68, 68, 0.5);
          background: rgba(239, 68, 68, 0.05);
        }
        
        .error-message {
          color: #ef4444;
          font-size: 12px;
          margin-top: 6px;
        }
        
        .success-message {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #22c55e;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
          margin-bottom: 16px;
        }
        
        .submit-btn {
          width: 100%;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          color: white;
          border: none;
          padding: 12px 16px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(59, 130, 246, 0.3);
        }
        
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .loading-spinner {
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-top: 2px solid #3b82f6;
          border-radius: 50%;
          width: 16px;
          height: 16px;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <div className="glass-morphism" style={{ borderRadius: 16, padding: 32 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 28 }}>
          <div style={{
            width: 44, height: 44,
            background: 'linear-gradient(135deg, #3b82f6, #22d3ee)',
            borderRadius: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Shield style={{ width: 24, height: 24, color: 'white' }}/>
          </div>
          <span className="orbitron" style={{
            fontSize: 20,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #3b82f6, #22d3ee)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            SafeCyber
          </span>
        </div>

        <h2 className="orbitron" style={{
          fontSize: 24,
          fontWeight: 700,
          color: '#f1f5f9',
          marginBottom: 8,
          textAlign: 'center',
        }}>
          Connexion
        </h2>

        <p style={{
          fontSize: 14,
          color: '#cbd5e1',
          marginBottom: 28,
          textAlign: 'center',
        }}>
          Accédez à votre compte SafeCyber Academy
        </p>

        {/* Success Message */}
        {/* {successMessage && (
          <div className="success-message">{successMessage}</div>
        )} */}

        {/* Error Message from Auth Context */}
        {authError && (
          <div className="error-message" style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#ef4444',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '14px',
          }}>
            {authError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Email */}
          <div>
            <label style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              color: '#94a3b8',
              marginBottom: 8,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="votre.email@exemple.com"
              className={`form-input ${touched.has('email') && emailError ? 'error' : ''}`}
              disabled={isLoading}
            />
            {touched.has('email') && emailError && (
              <div className="error-message">{emailError}</div>
            )}
          </div>

          {/* Password */}
          <div>
            <label style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              color: '#94a3b8',
              marginBottom: 8,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="••••••••"
              className={`form-input ${touched.has('password') && passwordError ? 'error' : ''}`}
              disabled={isLoading}
            />
            {touched.has('password') && passwordError && (
              <div className="error-message">{passwordError}</div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="submit-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {isLoading ? (
              <>
                <div className="loading-spinner"/>
                Connexion en cours...
              </>
            ) : (
              'Se connecter'
            )}
          </button>

          {/* Forgot Password Link */}
          <a
            href="/forgot-password"
            style={{
              fontSize: 13,
              color: '#64b5f6',
              textAlign: 'center',
              textDecoration: 'none',
              marginTop: 8,
            }}
          >
            Mot de passe oublié?
          </a>
        </form>

        {/* Sign Up Link */}
        <div style={{
          marginTop: 20,
          paddingTop: 20,
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          textAlign: 'center',
          fontSize: 14,
          color: '#cbd5e1',
        }}>
          Pas encore inscrit?{' '}
          <a href="/signup" style={{ color: '#64b5f6', textDecoration: 'none', fontWeight: 600 }}>
            S'inscrire
          </a>
        </div>
      </div>
    </div>
  );
}
