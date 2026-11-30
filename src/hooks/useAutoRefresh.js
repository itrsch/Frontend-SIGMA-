import { useEffect, useEffectEvent } from 'react';
import { subscribePageResume } from '../utils/pageResume';

export function useAutoRefresh(callback, interval, enabled = true, refreshKey) {
  const refresh = useEffectEvent(callback);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    let pending = false;
    let timer;
    const run = async () => {
      if (pending || controller.signal.aborted || document.visibilityState !== 'visible') return;
      clearTimeout(timer);
      pending = true;
      try {
        await refresh(controller.signal);
      } finally {
        pending = false;
        if (!controller.signal.aborted) timer = setTimeout(run, interval);
      }
    };

    const unsubscribe = subscribePageResume(run, { minInterval: 0 });
    void run();
    return () => {
      controller.abort();
      clearTimeout(timer);
      unsubscribe();
    };
  }, [enabled, interval, refreshKey]);
}
