// These checks reject stale local data; only the backend verifies the signature.
export function readSession(token, user, now = Date.now()) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(payload));
    if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= now) return null;
    if (claims.nbf != null && (!Number.isFinite(claims.nbf) || claims.nbf * 1000 > now)) return null;
    if (!user || typeof claims.nik !== 'string' || !claims.nik ||
        typeof claims.role !== 'string' || !claims.role || user.nik !== claims.nik) return null;
    return { token, user: { ...user, role: claims.role }, expiresAt: claims.exp * 1000 };
  } catch {
    return null;
  }
}
