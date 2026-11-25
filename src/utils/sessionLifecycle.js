import { unauthorizedDetails } from './unauthorizedSession.js';

// Gunakan satu ID per dokumen. Pemuatan ulang dan duplikasi tab membuat ID baru.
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
        try { data = await response.json(); } catch { /* Respons 401 tetap mengakhiri sesi meski isinya bukan JSON. */ }
        // Periksa kembali sesi setelah membaca respons karena pengguna bisa saja sudah masuk ulang.
        if (!stopped && isCurrent()) {
          stopped = true;
          onUnauthorized(unauthorizedDetails(token, data));
        }
      }
    } catch {
      // Pertahankan sesi saat jaringan gagal dan coba lagi pada heartbeat berikutnya.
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
    // Saat halaman ditutup, kirim sinyal keluar tab tanpa menghapus sesi bersama atau menunggu respons.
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
    // Pembersihan efek React tidak menandakan tab ditutup.
  };
}
