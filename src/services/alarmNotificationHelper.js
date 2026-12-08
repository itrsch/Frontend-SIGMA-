
import { createAlarmSiren } from '../utils/alarmSiren';
import { formatAnalogSensorValue } from '../utils/sensorIdentity';
import { generateUUID } from '../utils/uuid';
import sirenAudioUrl from '../assets/sounds/alarm-siren.mp3';

let sirenAudio = null;
let pendingPlayback = null;
let playbackBlocked = false;
let titleFlashInterval = null;
let originalDocumentTitle = document.title || 'SIGMA - Sistem Monitoring Server';
const sirenOwner = generateUUID();
const leaseKey = 'sigma_siren_owner';
const ackKey = (id) => `sigma_assigned_alarm:${id}`;
const acknowledged = new Set();
const ticketAlarms = new Map();
export const TICKET_HANDLED_EVENT = 'sigma:ticket-handled';
export const ALARM_ACKNOWLEDGED_EVENT = 'sigma:alarm-acknowledged';

export function isAlarmAcknowledged(id) {
  if (acknowledged.has(String(id))) return true;
  try { return localStorage.getItem(ackKey(id)) !== null; } catch { return false; }
}

function acquireSiren() {
  if (playbackBlocked) return false;
  try {
    const lease = JSON.parse(localStorage.getItem(leaseKey) || 'null');
    if (lease && lease.expires > Date.now() && lease.owner !== sirenOwner) return false;
    localStorage.setItem(leaseKey, JSON.stringify({ owner: sirenOwner, expires: Date.now() + 3000 }));
  } catch { /* Sirene tetap bisa diputar ketika penyimpanan browser tidak tersedia. */ }
  return true;
}

function releaseSiren() {
  try {
    const lease = JSON.parse(localStorage.getItem(leaseKey) || 'null');
    if (lease?.owner === sirenOwner) localStorage.removeItem(leaseKey);
  } catch { /* Lanjutkan meski penyimpanan browser tidak tersedia. */ }
}

function playSirenAudio() {
  if (!sirenAudio) {
    sirenAudio = new Audio(sirenAudioUrl);
    sirenAudio.loop = true;
  }
  if (pendingPlayback || !sirenAudio.paused) return;
  const playback = sirenAudio.play();
  pendingPlayback = playback;
  playback.catch(() => {
    if (pendingPlayback !== playback) return;
    playbackBlocked = true;
    releaseSiren();
  }).finally(() => {
    if (pendingPlayback === playback) pendingPlayback = null;
  });
}

function pauseSirenAudio() {
  pendingPlayback = null;
  if (!sirenAudio) return;
  sirenAudio.pause();
  sirenAudio.currentTime = 0;
}

let alarmChannel = null;
try { alarmChannel = new BroadcastChannel('sigma_critical_alarms'); } catch { /* Gunakan peristiwa penyimpanan sebagai cadangan koordinasi antartab. */ }

const siren = createAlarmSiren({
  onChange: (id) => {
    if (!id) stopTabTitleFlashing();
  },
  acquire: acquireSiren,
  release: releaseSiren,
  isAcknowledged: isAlarmAcknowledged,
  exclusive: (run) => navigator.locks
    ? navigator.locks.request('sigma_siren_tick', { ifAvailable: true }, (lock) => { if (lock) run(); }).catch(() => {})
    : run(),
  play: playSirenAudio,
  pause: pauseSirenAudio,
});

function receiveAcknowledgement(id) {
  acknowledged.add(String(id));
  siren.acknowledge(id);
  window.dispatchEvent(new CustomEvent(ALARM_ACKNOWLEDGED_EVENT, { detail: { id: String(id) } }));
}

// Catat pengakuan lokal setelah backend menerima tindakan.
export function acknowledgeAlarmSiren(id) {
  try { localStorage.setItem(ackKey(id), String(Date.now())); } catch { /* Pengakuan tetap disiarkan ke tab lain jika penyimpanan gagal. */ }
  receiveAcknowledgement(id);
  alarmChannel?.postMessage({ type: 'ALARM_ACKNOWLEDGED', id: String(id) });
}

// Aksi tiket menghentikan sirene untuk seluruh alarm yang terkait dengan tiket tersebut.
export function acknowledgeAssignedTicket(ticketId, alarmId) {
  const idsToAck = new Set();
  const mapped = ticketId ? ticketAlarms.get(String(ticketId)) : null;
  if (mapped) {
    mapped.forEach((id) => idsToAck.add(id));
  }
  if (alarmId && alarmId !== '00000000-0000-0000-0000-000000000000') {
    idsToAck.add(String(alarmId));
  }
  idsToAck.forEach((id) => acknowledgeAlarmSiren(id));
  if (ticketId) ticketAlarms.delete(String(ticketId));
  window.dispatchEvent(new CustomEvent(TICKET_HANDLED_EVENT, { detail: { ticketId: String(ticketId) } }));
}

export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    if (Notification.permission === 'granted') {
      return 'granted';
    }
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn('[ALARM NOTIF] Error requesting permission:', err);
    return 'denied';
  }
}

export function getNotificationPermissionStatus() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export function showDesktopAlarmNotification({ title, message, sensorName, value, unit, ticketNumber }) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    const notifTitle = sensorName || title || 'Sensor Ruang Server';
    const unitLower = String(unit || '').trim().toLowerCase();
    const nameLower = String(sensorName || title || '').toLowerCase();
    const isAnalog =
      unitLower === '°c' ||
      unitLower === 'c' ||
      unitLower === '%' ||
      (unitLower !== 'boolean' && (nameLower.includes('suhu') || nameLower.includes('kelembap') || nameLower.includes('kelembab')));
    const displayValue = isAnalog ? formatAnalogSensorValue(value, String(value)) : value;
    const details = message || (value != null
      ? `Nilai sensor mencapai ${displayValue}${unit ? ` ${unit}` : ''}.`
      : 'Ambang batas kritis terlampaui.');
    const bodyText = [
      'Status: Kritis',
      details,
      ticketNumber ? `Tiket Helpdesk ${ticketNumber}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const notification = new Notification(notifTitle, {
      body: bodyText,
      icon: '/favicon.png',
      tag: `sigma-alarm-${sensorName || 'critical'}`, // Gunakan tag yang sama agar alarm sensor yang sama tidak menumpuk di desktop.
      renotify: true,
      requireInteraction: true,  
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
      // Membuka notifikasi hanya mengarahkan pengguna. Pengakuan alarm tetap memerlukan tindakan terpisah.
    };
  } catch (err) {
    console.warn('[ALARM NOTIF] Gagal menampilkan notifikasi desktop:', err);
  }
}

export function playIndustrialAlarmSiren(alarmId, ticketId) {
  if (alarmId && ticketId) {
    const key = String(ticketId);
    const existing = ticketAlarms.get(key) || new Set();
    existing.add(String(alarmId));
    ticketAlarms.set(key, existing);
  }
  siren.setAlarm(alarmId);
}

// Hentikan sirene di tab ini tanpa membisukan alarm yang tertunda di tab lain.
export function stopIndustrialAlarmSiren() {
  siren.stop();
}

export function startTabTitleFlashing(alertMessage = '🚨 [KRITIS] Ruang Server!') {
  if (typeof document === 'undefined') return;
  if (titleFlashInterval) return;

  if (document.title && !document.title.includes('KRITIS')) {
    originalDocumentTitle = document.title;
  }

  let toggle = false;
  titleFlashInterval = setInterval(() => {
    document.title = toggle ? alertMessage : '⚠️ PERIKSA SISTEM SEGERA!';
    toggle = !toggle;
  }, 1000);
}

export function stopTabTitleFlashing() {
  if (titleFlashInterval) {
    clearInterval(titleFlashInterval);
    titleFlashInterval = null;
  }
  if (typeof document !== 'undefined') {
    document.title = originalDocumentTitle || 'SIGMA - Sistem Monitoring Server';
  }
}

// Bersihkan listener dan timer termasuk saat Vite memuat ulang modul.
if (typeof window !== 'undefined') {
  const focus = () => stopTabTitleFlashing();
  const visibility = () => { if (!document.hidden) stopTabTitleFlashing(); };
  const retryAudio = () => {
    playbackBlocked = false;
    void siren.retry();
  };
  const storage = (event) => {
    if (event.key?.startsWith('sigma_assigned_alarm:') && event.newValue) {
      receiveAcknowledgement(event.key.slice('sigma_assigned_alarm:'.length));
    }
    if (event.key === leaseKey && event.newValue) {
      try {
        if (JSON.parse(event.newValue).owner !== sirenOwner &&
          localStorage.getItem(leaseKey) === event.newValue) pauseSirenAudio();
      } catch { /* Abaikan kepemilikan sirene yang tidak bisa dibaca. */ }
    }
  };
  window.addEventListener('focus', focus);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pointerdown', retryAudio, { passive: true });
  window.addEventListener('keydown', retryAudio);
  window.addEventListener('pagehide', siren.stop);
  window.addEventListener('storage', storage);
  if (alarmChannel) {
    alarmChannel.onmessage = ({ data }) => {
      if (data?.type === 'ALARM_ACKNOWLEDGED' && data.id) receiveAcknowledgement(data.id);
    };
  }
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      siren.stop();
      stopTabTitleFlashing();
      alarmChannel?.close();
      window.removeEventListener('focus', focus);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pointerdown', retryAudio);
      window.removeEventListener('keydown', retryAudio);
      window.removeEventListener('pagehide', siren.stop);
      window.removeEventListener('storage', storage);
    });
  }
}

export function triggerCriticalAlarmEffects(alarm) {
  showDesktopAlarmNotification({
    title: alarm.title || alarm.sensor_name,
    message: alarm.message || alarm.description,
    sensorName: alarm.sensor_name,
    value: alarm.value ?? alarm.sensor_value,
    unit: alarm.unit,
    ticketNumber: alarm.ticket_number,
  });

  playIndustrialAlarmSiren(alarm.id, alarm.ticket_id);

  if (typeof document !== 'undefined' && document.hidden) {
    const label = alarm.sensor_name ? `🚨 [KRITIS] ${alarm.sensor_name}!` : '🚨 [KRITIS] Ruang Server!';
    startTabTitleFlashing(label);
  }
}
