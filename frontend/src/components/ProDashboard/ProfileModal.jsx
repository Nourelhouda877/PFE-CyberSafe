// src/components/ProDashboard/ProfileModal.jsx
import { useState, useEffect } from 'react';
import { Ic } from './shared';
import { updateUserProfile } from '../../services/LevelService';
import api from '../../api/axios';

export default function ProfileModal({ user, userId, onSave, onClose }) {
  const [form, setForm] = useState({
    prenom: user.prenom || '',
    nom: user.nom || '',
    email: user.email || '',
    profession: user.profession || '',
    age: user.age || '',
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Charger les données fraîches depuis l'API à l'ouverture
  useEffect(() => {
    api.get('/api/users/me')
      .then(res => {
        const d = res.data;
        setForm({
          prenom: d.prenom || user.prenom || '',
          nom: d.nom || user.nom || '',
          email: d.email || user.email || '',
          profession: d.profession || user.profession || '',
          age: d.age !== undefined && d.age !== null ? d.age : (user.age || ''),
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.nom.trim() || !form.email.trim()) {
      setError('Nom et email sont requis.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updateUserProfile(userId, {
        prenom: form.prenom.trim(),
        nom: form.nom.trim(),
        email: form.email.trim(),
        profession: form.profession.trim(),
        age: form.age !== '' ? parseInt(form.age, 10) : null,
      });
      setSuccess(true);
      setTimeout(() => { onSave(updated || form); }, 900);
    } catch (err) {
      setError(err?.response?.data?.message || 'Erreur lors de la sauvegarde. Réessayez.');
    } finally {
      setSaving(false);
    }
  };

  const initials = form.prenom
    ? form.prenom.slice(0, 1).toUpperCase() + (form.nom ? form.nom.slice(0, 1).toUpperCase() : '')
    : form.nom
      ? form.nom.slice(0, 2).toUpperCase()
      : form.email?.slice(0, 2).toUpperCase() || 'SC';

  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="as" style={{
        width: '100%', maxWidth: 520, background: 'var(--surface)',
        border: '1px solid var(--border2)', borderRadius: 'var(--r-lg)',
        overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,.6)',
      }}>
        {/* Header */}
        <div style={{
          padding: '22px 28px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(255,255,255,.018)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {Ic.user('var(--accent)', 16)}
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Mon profil</div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>Modifier vos informations</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--surface3)', color: 'var(--text3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {Ic.xmark()}
          </button>
        </div>

        {/* Avatar */}
        <div style={{ padding: '24px 28px 0', textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%', margin: '0 auto 10px',
            background: 'linear-gradient(135deg,var(--accent),var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26, fontWeight: 700, color: '#060810',
          }}>
            {initials}
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
            {[form.prenom, form.nom].filter(Boolean).join(' ') || 'Professionnel'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{form.email}</div>
        </div>

        {/* Form */}
        <div style={{ padding: '20px 28px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text3)', fontSize: 13 }}>
              Chargement des données…
            </div>
          ) : (
            <>
              {/* Prénom + Nom côte à côte */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label className="inp-label">Prénom</label>
                  <input className="inp" value={form.prenom} onChange={e => set('prenom', e.target.value)} placeholder="Votre prénom" />
                </div>
                <div>
                  <label className="inp-label">Nom *</label>
                  <input className="inp" value={form.nom} onChange={e => set('nom', e.target.value)} placeholder="Votre nom" />
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label className="inp-label">Email *</label>
                <input className="inp" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="votre@email.com" />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label className="inp-label">Profession</label>
                <input className="inp" value={form.profession} onChange={e => set('profession', e.target.value)} placeholder="Ex: Développeur, Analyste SOC..." />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label className="inp-label">Âge</label>
                <input
                  className="inp"
                  type="number"
                  min="1"
                  max="120"
                  value={form.age}
                  onChange={e => set('age', e.target.value)}
                  placeholder="Votre âge"
                />
              </div>
            </>
          )}

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 8, marginBottom: 12, background: 'rgba(248,113,113,.08)', border: '1px solid rgba(248,113,113,.2)', fontSize: 12, color: '#f87171' }}>
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div style={{ padding: '10px 14px', borderRadius: 8, marginBottom: 12, background: 'rgba(52,211,153,.08)', border: '1px solid rgba(52,211,153,.22)', fontSize: 12, color: '#34d399' }}>
              ✓ Profil mis à jour avec succès !
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave} disabled={saving || success || loading}>
              {saving ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="loading-spin" style={{ width: 14, height: 14 }} />
                  Enregistrement…
                </span>
              ) : success ? (
                <>{Ic.check('#060810', 14)} Sauvegardé !</>
              ) : (
                <>{Ic.save()} Enregistrer</>
              )}
            </button>
            <button className="btn btn-ghost" onClick={onClose} disabled={saving}>Annuler</button>
          </div>
        </div>

        <div style={{ padding: '10px 28px 14px', borderTop: '1px solid var(--border)', fontSize: 10, color: 'var(--text3)', textAlign: 'center' }}>
          Les modifications sont enregistrées en base de données
        </div>
      </div>
    </div>
  );
}
