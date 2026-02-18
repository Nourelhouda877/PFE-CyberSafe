import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

// Example quiz page for children. Minimal logic: 3 questions, calculate score and submit.
export default function QuizEnfant() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({ q1: '', q2: '', q3: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (q, val) => setAnswers(prev => ({ ...prev, [q]: val }));

  const computeScore = () => {
    // Simple scoring: correct answers are a,b,a
    let s = 0;
    if (answers.q1 === 'a') s += 40;
    if (answers.q2 === 'b') s += 30;
    if (answers.q3 === 'a') s += 40;
    return s; // max 110 but we can cap to 100
  };

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      let score = computeScore();
      if (score > 100) score = 100;
      await api.post('/api/quiz/submit', { score });
      // after updating niveau, redirect to child dashboard
      navigate('/dashboard-enfant');
    } catch (err) {
      setError(err?.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-bold mb-4">Quiz - Enfant</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}

        <div className="space-y-4">
          <div>
            <p className="font-semibold">1) Que faut-il faire avant de partager une photo ?</p>
            <div className="mt-2 space-x-3">
              <button onClick={() => handleChange('q1','a')} className={`px-3 py-2 border rounded ${answers.q1==='a'?'bg-blue-100':''}`}>a) Demander l'autorisation</button>
              <button onClick={() => handleChange('q1','b')} className={`px-3 py-2 border rounded ${answers.q1==='b'?'bg-blue-100':''}`}>b) Poster tout de suite</button>
              <button onClick={() => handleChange('q1','c')} className={`px-3 py-2 border rounded ${answers.q1==='c'?'bg-blue-100':''}`}>c) Attendre une semaine</button>
            </div>
          </div>

          <div>
            <p className="font-semibold">2) Que faire si un inconnu envoie un message étrange ?</p>
            <div className="mt-2 space-x-3">
              <button onClick={() => handleChange('q2','a')} className={`px-3 py-2 border rounded ${answers.q2==='a'?'bg-blue-100':''}`}>a) Répondre immédiatement</button>
              <button onClick={() => handleChange('q2','b')} className={`px-3 py-2 border rounded ${answers.q2==='b'?'bg-blue-100':''}`}>b) En parler à un adulte de confiance</button>
              <button onClick={() => handleChange('q2','c')} className={`px-3 py-2 border rounded ${answers.q2==='c'?'bg-blue-100':''}`}>c) Supprimer le message sans prévenir</button>
            </div>
          </div>

          <div>
            <p className="font-semibold">3) Est-ce que tu dois partager ton mot de passe ?</p>
            <div className="mt-2 space-x-3">
              <button onClick={() => handleChange('q3','a')} className={`px-3 py-2 border rounded ${answers.q3==='a'?'bg-blue-100':''}`}>a) Non</button>
              <button onClick={() => handleChange('q3','b')} className={`px-3 py-2 border rounded ${answers.q3==='b'?'bg-blue-100':''}`}>b) Oui avec amis</button>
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
