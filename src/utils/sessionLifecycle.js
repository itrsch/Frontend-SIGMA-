import { unauthorizedDetails } from './unauthorizedSession.js';

// One ID per document, deliberately not persisted across reloads or duplicated tabs.
export const documentTabId = globalThis.crypto.randomUUID?.() ??
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (digit) =>
    (Number(digit) ^ (globalThis.crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(digit) / 4)))).toString(16));

export function startSessionLifecycle({ token, send, isCurrent, onUnauthorized,
  windowTarget = window, documentTarget = document,
  schedule = setInterval, unschedule = clearInterval, tabId = documentTabId }) {
  let stopped = false;
  let leaving = false;
  let pending = false;
  let generation = 0;
  const heartbeat = async () => {
    if (stopped || leaving || pending || !isCurrent()) return;
    pending = true;
    const requestGeneration = generation;
    try {
      const response = await send('ping', { token, tabId });
      if (!stopped && isCurrent() && response.status === 401) {
        let data = {};
        try { data = await response.json(); } catch { /* A non-JSON 401 still ends the session. */ }
        // Parsing the body is asynchronous: the user may have logged in again meanwhile.
        if (!stopped && isCurrent()) {
          stopped = true;
          onUnauthorized(unauthorizedDetails(token, data));
        }
      }
    } catch {
      // Network failures do not end a locally valid session. Retry next heartbeat.
    } finally {
      pending = false;
      if (!stopped && !leaving && requestGeneration !== generation) void heartbeat();
    }
  };
  const resume = () => {
    leaving = false;
    generation += 1;
    void heartbeat();
  };
  const visibility = () => {
    if (documentTarget.visibilityState === 'visible') resume();
  };
  const leave = () => {
    if (stopped || leaving || !isCurrent()) return;
    leaving = true;
    // Never call manual logout, clear storage, or await a response here.
    void send('session/leave', { token, tabId, keepalive: true }).catch(() => {});
  };
  windowTarget.addEventListener('pagehide', leave);
  windowTarget.addEventListener('pageshow', resume);
  windowTarget.addEventListener('online', resume);
  documentTarget.addEventListener('visibilitychange', visibility);
  const interval = schedule(heartbeat, 30_000);
  void heartbeat();
  return () => {
    stopped = true;
    unschedule(interval);
    windowTarget.removeEventListener('pagehide', leave);
    windowTarget.removeEventListener('pageshow', resume);
    windowTarget.removeEventListener('online', resume);
    documentTarget.removeEventListener('visibilitychange', visibility);
    // React cleanup (including StrictMode) is not a browser closure.
  };
}
