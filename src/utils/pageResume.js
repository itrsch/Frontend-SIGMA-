export function subscribePageResume(callback, {
  windowTarget = window, documentTarget = document, now = Date.now,
} = {}) {
  let lastRefresh = now();
  const refresh = () => {
    if (documentTarget.visibilityState !== 'visible' || now() - lastRefresh < 5_000) return;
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
