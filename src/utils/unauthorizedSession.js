export function unauthorizedDetails(token, data = {}) {
  return { token, status: 401, code: data?.error_code || data?.code || '' };
}

export function notifyUnauthorized(details, getToken, callback) {
  if (!details.token || details.token !== getToken()) return false;
  callback?.(details);
  return true;
}

export function sessionEndMessage(code) {
  return code === 'ERR_SESSION_CLOSED'
    ? 'Sesi Anda telah ditutup. Silakan masuk kembali.'
    : 'Sesi Anda telah berakhir. Silakan masuk kembali.';
}
