export function normalizeSeverity(value) {
  const key = String(value || '').trim().toUpperCase();
  if (['KRITIS', 'CRITICAL', 'EMERGENCY', 'DANGER'].includes(key)) return 'CRITICAL';
  if (['PERINGATAN', 'WARNING', 'WARN', 'HIGH'].includes(key)) return 'WARNING';
  return 'INFO';
}

export function isFinishedAlarm(alarm) {
  return ['RESOLVED', 'SELESAI', 'DIAKUI', 'ACKNOWLEDGED', 'CLOSED'].includes(String(alarm.status || '').toUpperCase());
}

export function readAlarmIds(key, storage = globalThis.sessionStorage) {
  try {
    const ids = JSON.parse(storage.getItem(key) || '[]');
    return Array.isArray(ids) ? ids.map(String) : [];
  } catch { return []; }
}

export function rememberAlarmId(key, id, storage = globalThis.sessionStorage) {
  const ids = [...new Set([...readAlarmIds(key, storage), String(id)])].slice(-1000);
  try { storage.setItem(key, JSON.stringify(ids)); } catch { /* Lanjutkan meski penyimpanan browser tidak tersedia. */ }
}

export function alarmPresentationKeys(user) {
  const scope = String(user?.id || user?.nik || 'anonymous');
  return {
    dismissKey: `sigma_dismissed_alarm_ids:${scope}`,
    alertedKey: `sigma_alerted_alarm_ids:${scope}`,
  };
}

export function resetAlarmPresentation(user) {
  const { dismissKey, alertedKey } = alarmPresentationKeys(user);
  try { globalThis.localStorage.removeItem(dismissKey); } catch { /* Lanjutkan meski penyimpanan browser tidak tersedia. */ }
  try { globalThis.sessionStorage.removeItem(alertedKey); } catch { /* Lanjutkan meski penyimpanan browser tidak tersedia. */ }
}
