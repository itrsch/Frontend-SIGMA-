import { lazy } from 'react';

const RELOAD_STORAGE_PREFIX = 'sigma_chunk_reload:';
const RETRY_DELAY_MS = 250;

const CHUNK_ERROR_PATTERNS = [
  /error loading dynamically imported module/i,
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /loading chunk [\d]+ failed/i,
  /chunkloaderror/i,
];

export function isChunkLoadError(error) {
  if (!error) return false;
  const text = `${error?.name || ''} ${error?.message || ''}`.trim();
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(text));
}

function getStorageKey(key) {
  return `${RELOAD_STORAGE_PREFIX}${key}`;
}

function hasReloadedOnce(key) {
  try {
    return window.sessionStorage.getItem(getStorageKey(key)) === '1';
  } catch {
    return false;
  }
}

function markReloadedOnce(key) {
  try {
    window.sessionStorage.setItem(getStorageKey(key), '1');
  } catch {
    // Abaikan jika sessionStorage tidak tersedia (misalnya mode privasi ketat).
  }
}

function clearReloadMark(key) {
  try {
    window.sessionStorage.removeItem(getStorageKey(key));
  } catch {
    // Abaikan jika sessionStorage tidak tersedia.
  }
}

export function clearAllChunkReloadMarks() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const k = window.sessionStorage.key(i);
      if (k && k.startsWith(RELOAD_STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.sessionStorage.removeItem(k));
  } catch {
    // Abaikan jika sessionStorage tidak tersedia.
  }
}

function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function triggerSingleReload(key) {
  if (hasReloadedOnce(key)) {
    return false;
  }
  markReloadedOnce(key);
  window.location.reload();
  return true;
}

/**
 * Bungkus React.lazy dengan 1x retry singkat untuk gangguan jaringan sesaat
 * dan maksimal 1x reload halaman bila hash chunk berubah setelah deploy baru.
 */
export function lazyWithRetry(importer, key) {
  return lazy(async () => {
    try {
      const mod = await importer();
      clearReloadMark(key);
      return mod;
    } catch (firstError) {
      if (!isChunkLoadError(firstError)) {
        throw firstError;
      }

      // Coba ulang sekali untuk mengantisipasi gangguan jaringan sesaat.
      await delay(RETRY_DELAY_MS);
      try {
        const mod = await importer();
        clearReloadMark(key);
        return mod;
      } catch (secondError) {
        if (isChunkLoadError(secondError) && triggerSingleReload(key)) {
          // Tahan Suspense sementara browser memuat ulang halaman agar ErrorBoundary tidak sempat berkedip.
          return new Promise(() => {});
        }
        throw secondError;
      }
    }
  });
}

/**
 * Tangani event vite:preloadError agar kegagalan preload chunk tidak memunculkan error mentah.
 */
export function installVitePreloadErrorHandler() {
  if (typeof window === 'undefined') return;
  window.addEventListener('vite:preloadError', (event) => {
    if (triggerSingleReload('vite-preload')) {
      event.preventDefault();
    }
  });
}
