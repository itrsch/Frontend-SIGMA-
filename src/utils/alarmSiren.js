const SIREN_LEASE_RENEWAL_MS = 500;

// Adapter browser mengatur pengakuan alarm dan tab yang boleh memutar sirene.
export function createAlarmSiren({ play, pause, acquire, release, isAcknowledged,
  exclusive = (run) => run(), schedule = setInterval, unschedule = clearInterval, onChange = () => {} }) {
  let alarmId = null;
  let interval = null;
  const stop = () => {
    const wasActive = alarmId !== null;
    alarmId = null;
    if (interval !== null) unschedule(interval);
    interval = null;
    pause();
    release();
    if (wasActive) onChange(null);
  };
  const tick = () => {
    const expected = alarmId;
    if (!expected) return;
    if (isAcknowledged(expected)) { stop(); return; }
    return exclusive(() => {
      if (alarmId !== expected || isAcknowledged(expected)) return;
      if (acquire()) play();
      else pause();
    });
  };
  return {
    setAlarm(id) {
      if (!id) { stop(); return; }
      if (isAcknowledged(String(id))) {
        if (alarmId === String(id)) stop();
        return;
      }
      const changed = alarmId !== String(id);
      alarmId = String(id);
      if (changed) onChange(alarmId);
      if (interval === null) {
        void tick();
        interval = schedule(tick, SIREN_LEASE_RENEWAL_MS);
      }
    },
    acknowledge(id) { if (alarmId === String(id)) stop(); },
    retry: tick,
    stop,
  };
}
