import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import UserService from '../services/UserService.js';
import { validateProfileForm, getFieldError } from '../utils/validation.js';
import { getIdFromToken } from '../utils/token';
import AICompilerPrompt from '../components/AICompilerPrompt';

const LABELS = {
  nom: 'Nom',
  prenom: 'Prénom',
  email: 'Email',
  role: 'Role',
  profil: 'Profil',
  niveau: 'Niveau',
  quizCompleted: 'Quiz complétés',
  score: 'Score',
  progression: 'Progression',
  currentLevelReached: 'Niveau actuel',
};

// 1️⃣ Row doit être défini **en dehors** de Profile
function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-white/10 last:border-0">
      <span className="text-gray-400 text-sm">{label}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const userId = getIdFromToken();
  const { userProfile } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ nom: '', prenom: '', email: '' });
  const [validationErrors, setValidationErrors] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      setError('Non authentifié');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const profileData = await UserService.getUserProfile(userId);
      setProfile(profileData);
      setEditForm({
        nom: profileData.nom ?? '',
        prenom: profileData.prenom ?? '',
        email: profileData.email ?? '',
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erreur lors du chargement du profil';
      setError(errorMsg);
      console.error('Profile loading error:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleEditClick = () => {
    setEditing(true);
    setSaveError(null);
    setSuccessMessage(null);
    setValidationErrors([]);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    if (profile) {
      setEditForm({
        nom: profile.nom ?? '',
        prenom: profile.prenom ?? '',
        email: profile.email ?? '',
      });
    }
    setValidationErrors([]);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!userId) return;

    const validation = validateProfileForm(editForm);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      return;
    }

    setSaveLoading(true);
    setSaveError(null);
    setSuccessMessage(null);
    setValidationErrors([]);

    try {
      await UserService.updateProfile(userId, editForm);
      setSuccessMessage('Profil mis à jour avec succès.');
      setEditing(false);
      await fetchProfile();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erreur lors de la mise à jour';
      setSaveError(errorMsg);
      console.error('Profile update error:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mb-4" />
          <p>Chargement du profil...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white flex items-center justify-center p-6">
        <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-6 max-w-md text-center">
          <p className="text-red-300 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-xl font-bold text-white">
              {((profile?.prenom ?? userProfile?.prenom) || (profile?.nom ?? userProfile?.nom))
                ? (((profile?.prenom ?? userProfile?.prenom)?.[0] || (profile?.nom ?? userProfile?.nom)?.[0])?.toUpperCase())
                : (userProfile?.email?.[0] || '?').toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{profile?.prenom || userProfile?.prenom || profile?.nom || userProfile?.email || 'Utilisateur'}</h1>
              <p className="text-sm text-gray-300">{profile?.email || userProfile?.email || ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-100">{(profile?.role || userProfile?.role || '—').toString()}</span>
            {!editing ? (
              <button type="button" onClick={handleEditClick} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium">
                Modifier le profil
              </button>
            ) : (
              <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-sm font-medium">
                Annuler
              </button>
            )}
          </div>
        </div>

        {successMessage && <div className="mb-4 p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-sm">{successMessage}</div>}
        {saveError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-sm">{saveError}</div>}

        {editing ? (
          <form onSubmit={handleSave} className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 space-y-4">
            {validationErrors.length > 0 && (
              <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-sm">
                {validationErrors.map((err, idx) => (<div key={idx}>{err.message}</div>))}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{LABELS.nom}</label>
              <input type="text" value={editForm.nom} onChange={(e) => setEditForm((f) => ({ ...f, nom: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{LABELS.prenom}</label>
              <input type="text" value={editForm.prenom} onChange={(e) => setEditForm((f) => ({ ...f, prenom: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">{LABELS.email}</label>
              <input type="email" value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
            </div>
            <button type="submit" disabled={saveLoading} className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg font-medium">{saveLoading ? 'Enregistrement...' : 'Enregistrer'}</button>
          </form>
        ) : (
          <>
            <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 space-y-3">
              <Row label={LABELS.nom} value={profile.nom ?? '—'} />
              <Row label={LABELS.prenom} value={profile.prenom ?? '—'} />
              <Row label={LABELS.email} value={profile.email ?? '—'} />
              <Row label={LABELS.role} value={profile.role ?? '—'} />
              <Row label={LABELS.profil} value={profile.profil ?? '—'} />
              <Row label={LABELS.niveau} value={profile.niveau ?? '—'} />
              <Row label={LABELS.quizCompleted} value={profile.quizCompleted != null ? String(profile.quizCompleted) : '—'} />
              <Row label={LABELS.score} value={profile.score != null ? profile.score.toFixed(1) : '—'} />
              <Row label={LABELS.progression} value={profile.progression != null ? String(profile.progression) : '—'} />
              <Row label={LABELS.currentLevelReached} value={profile.currentLevelReached ?? '—'} />
            </div>
            <AICompilerPrompt />
          </>
        )}
      </div>
    </div>
  );
}