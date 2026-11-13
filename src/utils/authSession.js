// These checks reject stale local data; only the backend verifies the signature.
// Termasuk toleransi clock skew (leeway) agar token tidak tertolak saat jam klien dan server berbeda beberapa detik/menit.
export function readSession(token, user, now = Date.now(), leewayMs = 300000) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    let payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (payload.length % 4)) % 4;
    payload += '='.repeat(padLength);

    const binaryStr = atob(payload);
    const bytes = Uint8Array.from(binaryStr, (c) => c.charCodeAt(0));
    const decodedPayload = new TextDecoder().decode(bytes);
    const claims = JSON.parse(decodedPayload);

    // Validasi kedaluwarsa token (strict 24 jam)
    if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= now) return null;

    // Validasi nbf (Not Before) dengan toleransi selisih jam antar-komputer (clock skew leeway)
    if (claims.nbf != null && (!Number.isFinite(claims.nbf) || (claims.nbf * 1000 - leewayMs) > now)) return null;

    if (!user || typeof claims.nik !== 'string' || !claims.nik ||
        typeof claims.role !== 'string' || !claims.role) return null;

    const userNik = String(user.nik || '').trim().toLowerCase();
    const claimsNik = String(claims.nik || '').trim().toLowerCase();
    if (userNik !== claimsNik) return null;

    return { token, user: { ...user, role: claims.role }, expiresAt: claims.exp * 1000 };
  } catch {
    return null;
  }
}
