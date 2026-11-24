/**
 * @file alarmNotificationHelper.js
 * @description Helper terpadu untuk penanganan alarm kritis lintas tab peramban:
 * 1. Web Notifications API (Notifikasi Desktop Windows OS)
 * 2. Audio sirene berulang dari berkas MP3
 * 3. Tab Title Flashing (Kedip Judul Tab saat tab di latar belakang / tidak aktif)
 * 4. BroadcastChannel (Koordinasi antar-tab agar tidak menduplikasi suara & notifikasi)
 */

import { createAlarmSiren } from '../utils/alarmSiren';
import sirenAudioUrl from '../assets/sounds/alarm-siren.mp3';

let sirenAudio = null;
let pendingPlayback = null;
let playbackBlocked = false;
let titleFlashInterval = null;
let originalDocumentTitle = document.title || 'SIGMA - Sistem Monitoring Server';
const sirenOwner = globalThis.crypto.randomUUID();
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
  } catch { /* Audio remains available without browser storage. */ }
  return true;
}

function releaseSiren() {
  try {
    const lease = JSON.parse(localStorage.getItem(leaseKey) || 'null');
    if (lease?.owner === sirenOwner) localStorage.removeItem(leaseKey);
  } catch { /* Storage is optional. */ }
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
try { alarmChannel = new BroadcastChannel('sigma_critical_alarms'); } catch { /* Storage events remain available. */ }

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

// Call only after the authorized backend acknowledgement succeeds.
export function acknowledgeAlarmSiren(id) {
  try { localStorage.setItem(ackKey(id), String(Date.now())); } catch { /* Broadcast still works. */ }
  receiveAcknowledgement(id);
  alarmChannel?.postMessage({ type: 'ALARM_ACKNOWLEDGED', id: String(id) });
}

// Assignment/work/resolution also silence their exact incident, never another alarm.
export function acknowledgeAssignedTicket(ticketId, alarmId) {
  const knownId = alarmId && alarmId !== '00000000-0000-0000-0000-000000000000'
    ? String(alarmId) : ticketAlarms.get(String(ticketId));
  if (knownId) acknowledgeAlarmSiren(knownId);
  window.dispatchEvent(new CustomEvent(TICKET_HANDLED_EVENT, { detail: { ticketId: String(ticketId) } }));
}

/**
 * Meminta izin Web Desktop Notification kepada pengguna
 */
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

/**
 * Cek status izin notifikasi saat ini
 */
export function getNotificationPermissionStatus() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Menampilkan Notifikasi Desktop Windows OS bawaan
 * Muncul di pojok kanan bawah desktop Windows meski browser terminimize atau di tab lain.
 */
export function showDesktopAlarmNotification({ title, message, sensorName, value, unit, ticketNumber }) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    const notifTitle = `🚨 ALARM KRITIS: ${sensorName || title || 'Sensor Ruang Server'}`;
    const bodyText = [
      value !== undefined ? `Nilai: ${value} ${unit || ''}` : null,
      message || 'Ambang batas kritis terlampaui! Segera periksa.',
      ticketNumber ? `Tiket: #${ticketNumber}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const notification = new Notification(notifTitle, {
      body: bodyText,
      icon: '/vite.svg',
      tag: `sigma-alarm-${sensorName || 'critical'}`, // Mencegah spam duplikasi
      renotify: true,
      requireInteraction: true, // Notifikasi tetap ada sampai diklik oleh pengguna
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
      // Opening a desktop notification does not acknowledge the alarm.
    };
  } catch (err) {
    console.warn('[ALARM NOTIF] Gagal menampilkan notifikasi desktop:', err);
  }
}

/**
 * Memainkan rekaman sirene secara berulang selama alarm perlu dibunyikan.
 */
export function playIndustrialAlarmSiren(alarmId, ticketId) {
  if (alarmId && ticketId) ticketAlarms.set(String(ticketId), String(alarmId));
  siren.setAlarm(alarmId);
}

// Stop this document only; it must not silence another tab's pending alarm.
export function stopIndustrialAlarmSiren() {
  siren.stop();
}

/**
 * Menjalankan kedipan judul tab browser saat tab sedang tidak aktif
 */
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

/**
 * Menghentikan kedipan judul tab dan mengembalikannya ke judul awal
 */
export function stopTabTitleFlashing() {
  if (titleFlashInterval) {
    clearInterval(titleFlashInterval);
    titleFlashInterval = null;
  }
  if (typeof document !== 'undefined') {
    document.title = originalDocumentTitle || 'SIGMA - Sistem Monitoring Server';
  }
}

// Keep browser listeners and audio timers bounded, including during Vite updates.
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
      } catch { /* Invalid or unavailable lease. */ }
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

/**
 * Handler utama saat terdeteksi alarm kritis baru
 */
export function triggerCriticalAlarmEffects(alarm) {
  // 1. Tampilkan notifikasi desktop Windows
  showDesktopAlarmNotification({
    title: alarm.title || alarm.sensor_name,
    message: alarm.message || alarm.description,
    sensorName: alarm.sensor_name,
    value: alarm.value ?? alarm.sensor_value,
    unit: alarm.unit,
    ticketNumber: alarm.ticket_number,
  });

  // 2. Putar suara sirine
  playIndustrialAlarmSiren(alarm.id, alarm.ticket_id);

  // 3. Kedipkan judul tab jika tab sedang di latar belakang
  if (typeof document !== 'undefined' && document.hidden) {
    const label = alarm.sensor_name ? `🚨 [KRITIS] ${alarm.sensor_name}!` : '🚨 [KRITIS] Ruang Server!';
    startTabTitleFlashing(label);
  }
}
