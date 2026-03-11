/**
 * Enhanced Profile Page
 * Fully integrated with API for fetching and updating user profile
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCurrentUser } from '../hooks/useData.js';
import UserService from '../services/UserService.js';
import { validateProfileForm, getFieldError } from '../utils/validation.js';

export default function ProfileEnhanced() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { user: userProfile, loading, error, refetch } = useCurrentUser();

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    nom: '',
    prenom: '',
    email: '',
  });
  const [validationErrors, setValidationErrors] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [touched, setTouched] = useState(new Set());

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Update form when profile loads
  useEffect(() => {
    if (userProfile) {
      setEditForm({
        nom: userProfile.nom || '',
        prenom: userProfile.prenom || '',
        email: userProfile.email || '',
      });
    }
  }, [userProfile]);

  const handleEditClick = () => {
    setEditing(true);
    setSaveError(null);
    setSuccessMessage(null);
    setValidationErrors([]);
    setTouched(new Set());
  };

  const handleCancelEdit = () => {
    setEditing(false);
    if (userProfile) {
      setEditForm({
        nom: userProfile.nom || '',
        prenom: userProfile.prenom || '',
        email: userProfile.email || '',
      });
    }
    setValidationErrors([]);
  };

  const handleFieldChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    // Validate
    const validation = validateProfileForm(editForm);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      return;
    }

    setValidationErrors([]);
    setSaveLoading(true);
    setSaveError(null);
    setSuccessMessage(null);

    try {
      if (!user?.id) throw new Error('User ID not found');

      await UserService.updateProfile(user.id, editForm);
      setSuccessMessage('Profil mis à jour avec succès');
      setEditing(false);
      await refetch();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Erreur lors de la mise à jour'
      );
    } finally {
      setSaveLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        color: '#e2e8f0',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 40,
            height: 40,
            border: '3px solid rgba(255, 255, 255, 0.2)',
            borderTop: '3px solid #3b82f6',
            borderRadius: '50%',
            margin: '0 auto 16px',
            animation: 'spin 0.8s linear infinite',
          }}/>
          <p style={{ fontSize: 16, fontWeight: 500 }}>Chargement du profil...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
      color: '#e2e8f0',
      padding: '40px 20px',
      fontFamily: "'Outfit', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

        .profile-container {
          max-width: 600px;
          margin: 0 auto;
        }

        .profile-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 40px;
        }

        .profile-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .profile-avatar {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 36px;
          margin: 0 auto 16px;
        }

        .profile-title {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .profile-role {
          font-size: 14px;
          color: '#cbd5e1;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .profile-section {
          margin-bottom: 32px;
        }

        .section-label {
          font-size: 12px;
          font-weight: 600;
          color: '#94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 16px;
          display: block;
        }

        .profile-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 16px;
        }

        .profile-item {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 16px;
        }

        .item-label {
          font-size: 12px;
          color: #94a3b8;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .item-value {
          font-size: 15px;
          font-weight: 600;
          color: #f1f5f9;
          word-break: break-all;
        }

        .form-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.3s;
        }

        .form-input:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(59, 130, 246, 0.5);
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.2);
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
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 13px;
        }

        .btn-group {
          display: flex;
          gap: 12px;
          margin-top: 24px;
        }

        .btn {
          flex: 1;
          padding: 12px 16px;
          border-radius: 8px;
          border: none;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-primary {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(59, 130, 246, 0.3);
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        .btn-danger {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .btn-danger:hover {
          background: rgba(239, 68, 68, 0.3);
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .loading-spinner {
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-top: 2px solid #3b82f6;
          border-radius: 50%;
          width: 14px;
          height: 14px;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <div className="profile-container">
        {/* Header */}
        <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>Mon Profil</h1>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              color: '#e2e8f0',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ← Retour
          </button>
        </div>

        {/* Profile Card */}
        <div className="profile-card">
          {/* Success Message */}
          {successMessage && <div className="success-message">{successMessage}</div>}

          {/* Error Message */}
          {error && (
            <div className="error-message" style={{
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '16px',
            }}>
              {error}
            </div>
          )}

          {/* Save Error */}
          {saveError && (
            <div className="error-message" style={{
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '16px',
            }}>
              {saveError}
            </div>
          )}

          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar">👤</div>
            <h2 className="profile-title">
              {userProfile?.prenom && userProfile?.nom
                ? `${userProfile.prenom} ${userProfile.nom}`
                : 'Profil Utilisateur'}
            </h2>
            <p className="profile-role">
              {userProfile?.role} • {userProfile?.niveau}
            </p>
          </div>

          {/* Profile Info */}
          {!editing && userProfile && (
            <>
              <div className="profile-section">
                <span className="section-label">Informations Personnelles</span>
                <div className="profile-grid">
                  {userProfile.prenom && (
                    <div className="profile-item">
                      <div className="item-label">Prénom</div>
                      <div className="item-value">{userProfile.prenom}</div>
                    </div>
                  )}
                  {userProfile.nom && (
                    <div className="profile-item">
                      <div className="item-label">Nom</div>
                      <div className="item-value">{userProfile.nom}</div>
                    </div>
                  )}
                  <div className="profile-item">
                    <div className="item-label">Email</div>
                    <div className="item-value">{userProfile.email}</div>
                  </div>
                </div>
              </div>

              <div className="profile-section">
                <span className="section-label">Progression</span>
                <div className="profile-grid">
                  <div className="profile-item">
                    <div className="item-label">Niveau</div>
                    <div className="item-value">{userProfile.niveau}</div>
                  </div>
                  <div className="profile-item">
                    <div className="item-label">Quiz Complétés</div>
                    <div className="item-value">{userProfile.quizCompleted}</div>
                  </div>
                  {userProfile.score && (
                    <div className="profile-item">
                      <div className="item-label">Score Moyen</div>
                      <div className="item-value">{userProfile.score.toFixed(2)}%</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="btn-group">
                <button
                  onClick={handleEditClick}
                  className="btn btn-primary"
                >
                  ✏️ Modifier Profil
                </button>
                <button
                  onClick={handleLogout}
                  className="btn btn-danger"
                >
                  🚪 Déconnexion
                </button>
              </div>
            </>
          )}

          {/* Edit Form */}
          {editing && (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="section-label">Prénom</label>
                <input
                  type="text"
                  value={editForm.prenom || ''}
                  onChange={(e) => handleFieldChange('prenom', e.target.value)}
                  placeholder="Votre prénom"
                  className="form-input"
                  disabled={saveLoading}
                />
              </div>

              <div>
                <label className="section-label">Nom</label>
                <input
                  type="text"
                  value={editForm.nom || ''}
                  onChange={(e) => handleFieldChange('nom', e.target.value)}
                  placeholder="Votre nom"
                  className="form-input"
                  disabled={saveLoading}
                />
              </div>

              <div>
                <label className="section-label">Email</label>
                <input
                  type="email"
                  value={editForm.email || ''}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="votre.email@exemple.com"
                  className="form-input"
                  disabled={saveLoading}
                />
                {getFieldError(validationErrors, 'email') && (
                  <div className="error-message">{getFieldError(validationErrors, 'email')}</div>
                )}
              </div>

              <div className="btn-group">
                <button type="submit" className="btn btn-primary" disabled={saveLoading}>
                  {saveLoading ? (
                    <>
                      <span style={{ marginRight: 8 }}>⏳</span> Enregistrement...
                    </>
                  ) : (
                    '✓ Enregistrer'
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn btn-secondary"
                  disabled={saveLoading}
                >
                  ✕ Annuler
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
