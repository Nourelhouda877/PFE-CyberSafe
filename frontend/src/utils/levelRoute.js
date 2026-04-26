// ── Helper : lire le niveau sauvegardé ───────────────────────────────────────
// Après le quiz on stocke le niveau dans localStorage :
//   localStorage.setItem('userLevel', 'debutant' | 'intermediaire' | 'expert')
export function getLevelRoute(role) {
    // Admin → direct dashboard
    if (role === 'ADMIN') return '/admin/dashboard';

    const level = localStorage.getItem('userLevel') || 'debutant';

    if (role === 'PROFESSIONNEL') {
    if (level === 'expert')        return '/DashboardProExpert';
    if (level === 'intermediaire') return '/DashboardProIntermediare';
    return '/DashboardProDebutant';
    }

    if (role === 'ENFANT') {
    if (level === 'expert')        return '/DashboardEnfantExpert';
    if (level === 'intermediaire') return '/DashboardEnfantIntermediaire';
    return '/DashboardEnfantDebutant';
    }

    return '/profile';
}

export function detectLevel(score, total) {
  const pct = (score / total) * 100;
    if (pct >= 75) return 'expert';
    if (pct >= 45) return 'intermediaire';
    return 'debutant';
}