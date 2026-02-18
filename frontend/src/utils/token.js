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

// Convenience function requested: returns user object with claims email, role, profil, niveau
export function getUserFromToken() {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;
  const payload = parseJwt(token);
  if (!payload) return null;
  return {
    email: payload.email,
    role: payload.role,
    profil: payload.profil,
    niveau: payload.niveau,
  };
}
