import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

// Example quiz page for professionals. Minimal logic: 3 questions, calculate score and submit.
export default function QuizProfessionnel() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({ q1: '', q2: '', q3: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (q, val) => setAnswers(prev => ({ ...prev, [q]: val }));

  const computeScore = () => {
    // Simple scoring: professional correct answers
    let s = 0;
    if (answers.q1 === 'c') s += 35;
    if (answers.q2 === 'a') s += 35;
    if (answers.q3 === 'b') s += 35;
    return s > 100 ? 100 : s;
  };

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const score = computeScore();
      await api.post('/api/quiz/submit', { score });
      navigate('/dashboard-pro');
    } catch (err) {
      setError(err?.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-bold mb-4">Quiz - Professionnel</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}

        <div className="space-y-4">
          <div>
            <p className="font-semibold">1) Quelle est la meilleure pratique pour la gestion des mots de passe ?</p>
            <div className="mt-2 space-x-3">
              <button onClick={() => handleChange('q1','a')} className={`px-3 py-2 border rounded ${answers.q1==='a'?'bg-blue-100':''}`}>a) Réutiliser les mots de passe</button>
              <button onClick={() => handleChange('q1','b')} className={`px-3 py-2 border rounded ${answers.q1==='b'?'bg-blue-100':''}`}>b) Stocker en clair</button>
              <button onClick={() => handleChange('q1','c')} className={`px-3 py-2 border rounded ${answers.q1==='c'?'bg-blue-100':''}`}>c) Utiliser un gestionnaire de mots de passe</button>
            </div>
          </div>

          <div>
            <p className="font-semibold">2) Que recommande-t-on pour les accès administrateurs ?</p>
            <div className="mt-2 space-x-3">
              <button onClick={() => handleChange('q2','a')} className={`px-3 py-2 border rounded ${answers.q2==='a'?'bg-blue-100':''}`}>a) MFA obligatoire</button>
              <button onClick={() => handleChange('q2','b')} className={`px-3 py-2 border rounded ${answers.q2==='b'?'bg-blue-100':''}`}>b) Partage de comptes</button>
              <button onClick={() => handleChange('q2','c')} className={`px-3 py-2 border rounded ${answers.q2==='c'?'bg-blue-100':''}`}>c) Aucune restriction</button>
            </div>
          </div>

          <div>
            <p className="font-semibold">3) Que faire en cas de suspicion d'intrusion ?</p>
            <div className="mt-2 space-x-3">
              <button onClick={() => handleChange('q3','a')} className={`px-3 py-2 border rounded ${answers.q3==='a'?'bg-blue-100':''}`}>a) Ignorer</button>
              <button onClick={() => handleChange('q3','b')} className={`px-3 py-2 border rounded ${answers.q3==='b'?'bg-blue-100':''}`}>b) Isoler le système et alerter</button>
              <button onClick={() => handleChange('q3','c')} className={`px-3 py-2 border rounded ${answers.q3==='c'?'bg-blue-100':''}`}>c) Redémarrer sans analyse</button>
            </div>
          </div>

          <div className="mt-6">
            <button onClick={submit} disabled={submitting} className="px-6 py-3 bg-green-600 text-white rounded">{submitting? 'Envoi...' : 'Terminer le quiz'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
