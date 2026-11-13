/**
 * @file alarmNotificationHelper.js
 * @description Helper terpadu untuk penanganan alarm kritis lintas tab peramban:
 * 1. Web Notifications API (Notifikasi Desktop Windows OS)
 * 2. Web Audio API (Sirine Audio Alarm Industri Sintetis, tanpa file mp3 eksternal)
 * 3. Tab Title Flashing (Kedip Judul Tab saat tab di latar belakang / tidak aktif)
 * 4. BroadcastChannel (Koordinasi antar-tab agar tidak menduplikasi suara & notifikasi)
 */

let audioCtx = null;
let sirenOscillator = null;
let sirenInterval = null;
let sirenAutoStopTimer = null;
let titleFlashInterval = null;
let originalDocumentTitle = document.title || 'SIGMA - Sistem Monitoring Server';
let isSirenPlaying = false;

// BroadcastChannel untuk sinkronisasi antar tab SIGMA
let alarmChannel = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    alarmChannel = new BroadcastChannel('sigma_critical_alarms');
  }
} catch (e) {
  console.warn('[ALARM NOTIF] BroadcastChannel not supported:', e);
}

// Inisialisasi Audio Context jika didukung
function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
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
      stopIndustrialAlarmSiren();
      stopTabTitleFlashing();
    };
  } catch (err) {
    console.warn('[ALARM NOTIF] Gagal menampilkan notifikasi desktop:', err);
  }
}

/**
 * Memainkan suara sirine alarm industri sintetis menggunakan Web Audio API
 * Menghasilkan nada bergantian (880 Hz -> 587 Hz) yang khas sistem monitoring server.
 */
export function playIndustrialAlarmSiren(durationMs = 15000) {
  if (isSirenPlaying) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    isSirenPlaying = true;
    let highTone = true;

    if (sirenAutoStopTimer) {
      clearTimeout(sirenAutoStopTimer);
    }
    // Batas aman: sirine otomatis berhenti setelah durationMs (default 15 detik) jika tidak ditutup manual
    sirenAutoStopTimer = setTimeout(() => {
      stopIndustrialAlarmSiren();
    }, durationMs);

    const playTone = () => {
      if (!isSirenPlaying) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      // Frekuensi A5 (880Hz) dan D5 (587Hz)
      osc.frequency.setValueAtTime(highTone ? 880 : 587, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.45);

      highTone = !highTone;
    };

    playTone();
    sirenInterval = setInterval(playTone, 500);

    // Kirim sinyal ke tab lain
    if (alarmChannel) {
      alarmChannel.postMessage({ type: 'SIREN_STARTED' });
    }
  } catch (err) {
    console.warn('[ALARM NOTIF] Audio autoplay policy prevented playing siren:', err);
  }
}

/**
 * Menghentikan suara sirine alarm
 */
export function stopIndustrialAlarmSiren() {
  isSirenPlaying = false;
  if (sirenAutoStopTimer) {
    clearTimeout(sirenAutoStopTimer);
    sirenAutoStopTimer = null;
  }
  if (sirenInterval) {
    clearInterval(sirenInterval);
    sirenInterval = null;
  }
  if (sirenOscillator) {
    try {
      sirenOscillator.stop();
    } catch {
      /* Abaikan jika oscillator telah berhenti sebelumnya */
    }
    sirenOscillator = null;
  }
  if (alarmChannel) {
    alarmChannel.postMessage({ type: 'SIREN_STOPPED' });
  }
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

// Listener kembalinya fokus pada tab peramban
if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    stopTabTitleFlashing();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      stopTabTitleFlashing();
    }
  });

  // Sinkronisasi antar-tab
  if (alarmChannel) {
    alarmChannel.onmessage = (event) => {
      const data = event.data;
      if (!data) return;
      if (data.type === 'SIREN_STOPPED') {
        isSirenPlaying = false;
        if (sirenInterval) {
          clearInterval(sirenInterval);
          sirenInterval = null;
        }
      }
    };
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
  playIndustrialAlarmSiren();

  // 3. Kedipkan judul tab jika tab sedang di latar belakang
  if (typeof document !== 'undefined' && document.hidden) {
    const label = alarm.sensor_name ? `🚨 [KRITIS] ${alarm.sensor_name}!` : '🚨 [KRITIS] Ruang Server!';
    startTabTitleFlashing(label);
  }
}
