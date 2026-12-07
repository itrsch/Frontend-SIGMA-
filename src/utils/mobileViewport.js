const mobileQuery = '(max-width: 63.999rem)';

export const isMobileViewport = () => window.matchMedia(mobileQuery).matches;

export function subscribeToMobileViewport(callback) {
  const query = window.matchMedia(mobileQuery);
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', callback);
    return () => query.removeEventListener('change', callback);
  }

  query.addListener(callback);
  return () => query.removeListener(callback);
}
