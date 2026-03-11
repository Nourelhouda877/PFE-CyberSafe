/**
 * Enhanced Registration Form Component
 * Fully integrated with backend API and validation
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { validateRegisterForm, getFieldError } from '../utils/validation.js';
import { Role, Profil, Niveau } from '../models/types.js';

export default function RegisterFormEnhanced() {
  const navigate = useNavigate();
  const { register, isLoading, error: authError, clearError } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nom: '',
    prenom: '',
    age: undefined,
    role: Role.ENFANT,
    profil: Profil.ENFANT,
    niveau: Niveau.DEBUTANT,
    profession: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [touched, setTouched] = useState(new Set());

  const handleBlur = (field) => {
    setTouched((prev) => new Set(prev).add(field));
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (authError) clearError();
  };

  const handleRoleChange = (role) => {
    setFormData((prev) => ({
      ...prev,
      role,
      profil: role === Role.ADMIN ? Profil.PROFESSIONNEL : (role === Role.ENFANT ? Profil.ENFANT : Profil.PROFESSIONNEL),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validation = validateRegisterForm({
      ...formData,
      confirmPassword,
    });

    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      return;
    }

    setValidationErrors([]);

    try {
      await register(formData);
      navigate('/profile');
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const getFieldErrorMessage = (field) => getFieldError(validationErrors, field);

  return (
    <div className="w-full max-w-2xl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        .register-container {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 36px;
          color: #e2e8f0;
          font-family: 'Outfit', sans-serif;
        }

        .register-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .register-title {
          font-size: 28px;
          font-weight: 700;
          color: #f1f5f9;
          margin-bottom: 8px;
        }

        .register-subtitle {
          font-size: 14px;
          color: #cbd5e1;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-label {
          font-size: 12px;
          font-weight: 600;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }

        .form-input, .form-select {
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
          padding: 12px 14px;
          border-radius: 8px;
          font-family: 'Outfit', sans-serif;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .form-input::placeholder, .form-select {
          color: #64748b;
        }

        .form-input:focus, .form-select:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(59, 130, 246, 0.5);
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
        }

        .form-input.error, .form-select.error {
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
          padding: 12px 14px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .form-section-title {
          font-size: 12px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin: 20px 0 12px 0;
          padding-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .role-selector {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
        }

        .role-btn {
          flex: 1;
          padding: 10px 12px;
          border: 2px solid rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.05);
          color: #cbd5e1;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .role-btn:hover {
          border-color: rgba(59, 130, 246, 0.3);
          background: rgba(59, 130, 246, 0.1);
        }

        .role-btn.active {
          background: rgba(59, 130, 246, 0.2);
          border-color: rgba(59, 130, 246, 0.5);
          color: #3b82f6;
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
          margin-top: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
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

        .login-link {
          text-align: center;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          font-size: 14px;
          color: #cbd5e1;
        }

        .login-link a {
          color: #64b5f6;
          text-decoration: none;
          font-weight: 600;
        }

        .login-link a:hover {
          text-decoration: underline;
        }
      `}</style>

      <div className="register-container">
        {/* Header */}
        <div className="register-header">
          <h2 className="register-title">Créer un compte</h2>
          <p className="register-subtitle">
            Rejoignez SafeCyber Academy et commencez à apprendre
          </p>
        </div>

        {/* Error Messages */}
        {authError && (
          <div className="error-message" style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#ef4444',
            padding: '12px 14px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '14px',
          }}>
            {authError}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit}>
          {/* Personal Information */}
          <div className="form-section-title">Informations personnelles</div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Prénom</label>
              <input
                type="text"
                value={formData.prenom || ''}
                onChange={(e) => handleFieldChange('prenom', e.target.value)}
                onBlur={() => handleBlur('prenom')}
                placeholder="Jean"
                className="form-input"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nom</label>
              <input
                type="text"
                value={formData.nom || ''}
                onChange={(e) => handleFieldChange('nom', e.target.value)}
                onBlur={() => handleBlur('nom')}
                placeholder="Dupont"
                className="form-input"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Âge</label>
              <input
                type="number"
                value={formData.age || ''}
                onChange={(e) => handleFieldChange('age', e.target.value ? parseInt(e.target.value) : undefined)}
                onBlur={() => handleBlur('age')}
                placeholder="25"
                className="form-input"
                disabled={isLoading}
              />
              {touched.has('age') && getFieldErrorMessage('age') && (
                <div className="error-message">{getFieldErrorMessage('age')}</div>
              )}
            </div>
          </div>

          {/* Account Information */}
          <div className="form-section-title">Informations de compte</div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="votre.email@exemple.com"
              className={`form-input ${touched.has('email') && getFieldErrorMessage('email') ? 'error' : ''}`}
              disabled={isLoading}
            />
            {touched.has('email') && getFieldErrorMessage('email') && (
              <div className="error-message">{getFieldErrorMessage('email')}</div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Mot de passe</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => handleFieldChange('password', e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="••••••••"
              className={`form-input ${touched.has('password') && getFieldErrorMessage('password') ? 'error' : ''}`}
              disabled={isLoading}
            />
            {touched.has('password') && getFieldErrorMessage('password') && (
              <div className="error-message">{getFieldErrorMessage('password')}</div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Confirmez le mot de passe</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              placeholder="••••••••"
              className={`form-input ${touched.has('confirmPassword') && getFieldErrorMessage('confirmPassword') ? 'error' : ''}`}
              disabled={isLoading}
            />
            {touched.has('confirmPassword') && getFieldErrorMessage('confirmPassword') && (
              <div className="error-message">{getFieldErrorMessage('confirmPassword')}</div>
            )}
          </div>

          {/* User Type */}
          <div className="form-section-title">Type d'utilisateur</div>
          <div className="role-selector">
            <button
              type="button"
              className={`role-btn ${formData.role === Role.ENFANT ? 'active' : ''}`}
              onClick={() => handleRoleChange(Role.ENFANT)}
              disabled={isLoading}
            >
              👶 Enfant
            </button>
            <button
              type="button"
              className={`role-btn ${formData.role === Role.PROFESSIONNEL ? 'active' : ''}`}
              onClick={() => handleRoleChange(Role.PROFESSIONNEL)}
              disabled={isLoading}
            >
              💼 Professionnel
            </button>
          </div>

          {/* Professional Additional Info */}
          {formData.role === Role.PROFESSIONNEL && (
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Profession</label>
              <input
                type="text"
                value={formData.profession || ''}
                onChange={(e) => handleFieldChange('profession', e.target.value)}
                placeholder="p.ex. Développeur, Administrateur réseau"
                className="form-input"
                disabled={isLoading}
              />
            </div>
          )}

          {/* Level Selection */}
          <div className="form-section-title">Niveau initial</div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Votre niveau</label>
            <select
              value={formData.niveau}
              onChange={(e) => handleFieldChange('niveau', e.target.value)}
              className="form-select"
              disabled={isLoading}
            >
              <option value={Niveau.DEBUTANT}>Débutant</option>
              <option value={Niveau.INTERMEDIAIRE}>Intermédiaire</option>
              <option value={Niveau.PRO}>Expert</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="submit-btn"
          >
            {isLoading ? (
              <>
                <div className="loading-spinner"/>
                Inscription en cours...
              </>
            ) : (
              '✓ S\'inscrire'
            )}
          </button>
        </form>

        {/* Login Link */}
        <div className="login-link">
          Vous avez déjà un compte?{' '}
          <a href="/login">Se connecter</a>
        </div>
      </div>
    </div>
  );
}
