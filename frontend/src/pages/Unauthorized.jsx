import React from 'react';

export default function Unauthorized() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-red-600">Accès refusé</h1>
      <p>Vous n'avez pas les droits nécessaires pour voir cette page.</p>
    </div>
  );
}
