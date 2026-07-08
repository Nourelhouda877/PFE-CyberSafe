// Utilities to decode JWT and extract user claims without extra dependencies.
// Note: This performs a simple base64 decode of the token payload.
export function parseJwt(token) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    // Handle possible unicode
    const json = decodeURIComponent(
      decoded
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );
    return JSON.parse(json);
  } catch (e) {
    console.error('Failed to parse JWT', e);
    return null;
  }
}

/** Returns true if the token is expired (or invalid). */
export function isTokenExpired(token) {
  if (!token) return true;
  const payload = parseJwt(token);
  if (!payload) return true;
  
  // Si pas de claim 'exp', on considère le token comme valide (cas des tokens sans expiration)
  if (payload.exp == null) {
    console.warn('⚠ Token sans claim exp - considéré comme valide');
    return false;
  }
  
  // exp est en secondes depuis epoch; Date.now() est en ms
  const expiryMs = payload.exp * 1000;
  return Date.now() >= expiryMs;
}

/** Clear token from localStorage. Call when token is expired or on logout. */
export function clearToken() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
}

// Convenience function: returns user object with claims id, email, role, profil, niveau.
// Returns null if no token, token invalid, or token expired (and clears token).
export function getUserFromToken() {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;
  if (isTokenExpired(token)) {
    clearToken();
    return null;
  }
  const payload = parseJwt(token);
  if (!payload) return null;
  return {
    id: payload.id ?? payload.userId ?? payload.sub ?? null,
    email: payload.email,
    role: payload.role,
    profil: payload.profil,
    niveau: payload.niveau,
    prenom: payload.prenom ?? null,
    nom: payload.nom ?? null,
    age: payload.age ?? null,
  };
}

export function getIdFromToken() {
  const t = getUserFromToken();
  return t ? t.id : null;
}
