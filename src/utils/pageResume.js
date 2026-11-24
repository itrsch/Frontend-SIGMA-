export function subscribePageResume(callback, {
  windowTarget = window, documentTarget = document, now = Date.now, minInterval = 5_000,
} = {}) {
  let lastRefresh = -Infinity;
  const refresh = () => {
    if (documentTarget.visibilityState !== 'visible' || now() - lastRefresh < minInterval) return;
    lastRefresh = now();
    callback();
  };
  windowTarget.addEventListener('focus', refresh);
  windowTarget.addEventListener('pageshow', refresh);
  documentTarget.addEventListener('visibilitychange', refresh);
  return () => {
    windowTarget.removeEventListener('focus', refresh);
    windowTarget.removeEventListener('pageshow', refresh);
    documentTarget.removeEventListener('visibilitychange', refresh);
  };
}
