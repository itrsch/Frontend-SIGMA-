/**
 * @file Header.jsx
 * @description Komponen Bilah Atas (Top Bar / Header)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * FITUR:
 * 1. Menampilkan judul halaman dinamis berdasarkan rute URL aktif.
 * 2. Tombol Notifikasi: Membuka Slide-Over Panel Kanan (Full Layar Vertikal)
 *    dengan data riil langsung dari backend (real-time polling) tanpa data dummy atau emoji.
 * 3. Navigasi langsung ke sensor yang dituju saat item notifikasi diklik.
 * 4. Toggle tema terang/gelap & profil staf terautentikasi.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { getRoleStyle } from '../../utils/roleColor';
import { NotificationDrawer } from './NotificationDrawer';
import { CriticalAlarmModal } from './CriticalAlarmModal';
import TicketDetailModal from '../helpdesk/TicketDetailModal';
import { helpdeskService } from '../../services/helpdeskService';
import { alarmService } from '../../services/alarmService';
import { formatAlarmMessage } from '../../utils/alarmMessage';
import {
  requestNotificationPermission,
  triggerCriticalAlarmEffects,
  stopIndustrialAlarmSiren,
  stopTabTitleFlashing,
} from '../../services/alarmNotificationHelper';

/**
 * Daftar Judul Halaman berdasarkan URL / Rute
 * Disinkronkan 100% presisi dengan nama label navigasi sidebar
 */
const ROUTE_INFO = {
  '/dashboard': {
    title: 'Dashboard',
  },
  '/sensors': {
    title: 'Manajemen Sensor',
  },
  '/users': {
    title: 'Manajemen User',
  },
  '/reports': {
    title: 'Report',
  },
  '/helpdesk': {
    title: 'Helpdesk',
  },
  '/audit-log': {
    title: 'Audit Log',
  },
  '/restore': {
    title: 'Restore',
  },
  '/finger-access': {
    title: 'Finger Access',
  },
};

/**
 * Ekstraksi 2 inisial huruf dari nama (e.g. "Agung Sunaryo" -> "AS")
 */
const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
};

/**
 * Pembersih emoji dari string teks untuk tampilan yang bersih dan formal
 */
const stripEmojis = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Memetakan nama/kode sensor ke kode sensor standar 9 sensor RS Citra Husada
 */
const resolveSensorCode = (name = '', code = '') => {
  if (code && typeof code === 'string' && code.trim()) return code.trim();
  const n = String(name).toLowerCase();
  if (n.includes('suhu') && n.includes('ruang')) return 'SHU-01';
  if (n.includes('suhu') && n.includes('rak')) return 'SHU-02';
  if ((n.includes('kelembap') || n.includes('kelembab')) && n.includes('ruang')) return 'HUM-01';
  if ((n.includes('kelembap') || n.includes('kelembab')) && n.includes('rak')) return 'HUM-02';
  if (n.includes('asap') || n.includes('smoke')) return 'SMK-01';
  if (n.includes('pintu') || n.includes('door')) return 'DOR-01';
  if (n.includes('getaran') || n.includes('vibrasi') || n.includes('vibration')) return 'VIB-01';
  if (n.includes('bocor') || n.includes('air') || n.includes('water')) return 'WTR-01';
  if (n.includes('gerak') || n.includes('pir') || n.includes('motion')) return 'PIR-01';
  return name.trim();
};

/**
 * Format waktu relatif dalam bahasa Indonesia tanpa karakter aneh atau emoji
 */
const formatWaktuRelatif = (isoString) => {
  if (!isoString) return 'Baru saja';
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    if (isNaN(diffMs) || diffMs < 0) return 'Baru saja';
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'Baru saja';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    return `${diffDay} hari lalu`;
  } catch {
    return 'Baru saja';
  }
};

/**
 * Komponen Header Atas Aplikasi
 */
export const Header = ({ onToggleMobileSidebar }) => {
  const { user, role, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const location = useLocation();
  const navigate = useNavigate();

  const currentUserRole = user?.role || 'Guest';
  const isPICRole = currentUserRole === 'Security' || currentUserRole === 'Engineering';

  // State untuk membuka TicketDetailModal langsung dari alarm (Super Admin / IT Support)
  const [activeAssignTicketId, setActiveAssignTicketId] = useState(null);

  // State untuk modal penugasan otomatis di sisi PIC
  const [picPendingTicketId, setPicPendingTicketId] = useState(null);
  const dismissedPicTicketsRef = useRef(new Set());

  // State Drawer Notifikasi
  const [showNotifications, setShowNotifications] = useState(false);

  // Data notifikasi riil (diawali array kosong, tidak ada data dummy)
  const [notifications, setNotifications] = useState([]);
  const alertedIdsRef = useRef(new Set());

  // State Modal Pop-up Alarm Kritis
  const [emergencyAlarm, setEmergencyAlarm] = useState(null);

  // Daftar ID alarm yang telah ditutup/didismiss oleh pengguna di sesi ini
  const [dismissedAlarmIds, setDismissedAlarmIds] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('sigma_dismissed_alarm_ids') || '[]');
    } catch {
      return [];
    }
  });

  const handleDismissSiren = useCallback(() => {
    stopIndustrialAlarmSiren();
    stopTabTitleFlashing();
  }, []);

  const handleCloseEmergencyModal = useCallback(() => {
    handleDismissSiren();
    if (emergencyAlarm?.id) {
      const id = String(emergencyAlarm.id);
      setDismissedAlarmIds((prev) => {
        const next = Array.from(new Set([...prev, id]));
        try {
          sessionStorage.setItem('sigma_dismissed_alarm_ids', JSON.stringify(next));
        } catch {
          /* Abaikan jika sessionStorage diblokir */
        }
        return next;
      });
    }
    setEmergencyAlarm(null);
  }, [emergencyAlarm, handleDismissSiren]);

  // Aksi saat Super Admin / IT Support klik [Tugaskan PIC Sekarang] di modal alarm:
  // Langsung membuka TicketDetailModal untuk memilih PIC & mengisi catatan
  const handleOpenAssignFromAlarm = useCallback(async (alm) => {
    handleDismissSiren();
    if (alm?.id) {
      const id = String(alm.id);
      setDismissedAlarmIds((prev) => Array.from(new Set([...prev, id])));
    }
    setEmergencyAlarm(null);

    let targetTicketId = alm?.ticket?.id || alm?.ticket_id;
    if (!targetTicketId) {
      try {
        const res = await helpdeskService.getTickets({ limit: 50 });
        const list = res?.data?.tickets || res?.data || [];
        const match = list.find((t) => String(t.alarm_id) === String(alm?.id) || (alm?.sensor_name && t.sensor_name === alm.sensor_name));
        if (match?.id) targetTicketId = match.id;
      } catch {
        /* Abaikan kegagalan pencarian tiket */
      }
    }

    // Selalu redirect ke halaman helpdesk dan langsung buka modal tiket untuk memilih PIC
    navigate('/helpdesk');
    if (targetTicketId) {
      setActiveAssignTicketId(targetTicketId);
    }
  }, [handleDismissSiren, navigate]);

  // Pengecekan tiket penugasan aktif khusus untuk PIC yang ditugaskan
  const checkPICPendingAssignment = useCallback(async () => {
    if (!isPICRole) return;
    try {
      const res = await helpdeskService.getPendingAssignment();
      const ticket = res?.data;
      if (ticket && ticket.id) {
        const tId = String(ticket.id);
        const statusNorm = (ticket.status || '').toLowerCase();
        // Munculkan jika tiket berstatus Aktif atau Proses dan belum pernah ditutup di sesi ini
        if ((statusNorm === 'aktif' || statusNorm === 'proses') && !dismissedPicTicketsRef.current.has(tId)) {
          setPicPendingTicketId(tId);
        }
      }
    } catch {
      // Abaikan jika tidak ada penugasan atau offline
    }
  }, [isPICRole]);

  // Minta izin notifikasi desktop saat pengguna masuk ke sistem
  useEffect(() => {
    if (!isGuest) {
      requestNotificationPermission();
    }
  }, [isGuest]);

  // ID notifikasi yang telah ditandai dibaca oleh pengguna di browser
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sigma_read_notif_ids') || '[]');
    } catch {
      return [];
    }
  });

  // Polling data alarm aktif dari backend secara real-time setiap 5 detik
  const fetchRealtimeAlarms = useCallback(async () => {
    try {
      const data = await alarmService.getAlarms({ limit: 50 });
      if (Array.isArray(data)) {
        // Cari apakah ada insiden alarm kritis aktif yang belum ditugaskan dan belum di-dismiss
        const activeCriticalAlarm = data.find((alm) => {
          const rawLevel = String(alm.alarm_level || alm.severity || '').toUpperCase();
          const isCritical = rawLevel.includes('CRIT') || rawLevel.includes('KRITIS');
          const isFinished = alm.status === 'RESOLVED' || alm.status === 'Selesai' || alm.status === 'Diakui';
          const isAssigned = Boolean(alm.assigned_to || alm.ticket?.assigned_to);
          const notifId = alm.id ? String(alm.id) : null;

          return isCritical && !isFinished && !isAssigned && notifId && !dismissedAlarmIds.includes(notifId) && !readIds.includes(notifId);
        });

        if (activeCriticalAlarm) {
          const notifId = String(activeCriticalAlarm.id);
          if (!alertedIdsRef.current.has(notifId)) {
            alertedIdsRef.current.add(notifId);
            setEmergencyAlarm(activeCriticalAlarm);
            const rawSensorName = activeCriticalAlarm.sensor?.sensor_name || activeCriticalAlarm.sensor_name || 'Sensor Ruang Server';
            triggerCriticalAlarmEffects({
              id: notifId,
              title: `Bahaya Kritis ${rawSensorName}`,
              sensor_name: rawSensorName,
              message: activeCriticalAlarm.message || 'Nilai ambang batas kritis terlampaui!',
              value: activeCriticalAlarm.alarm_trigger_value ?? activeCriticalAlarm.sensor_telemetry?.sensor_value,
              unit: activeCriticalAlarm.sensor?.unit,
              ticket_number: activeCriticalAlarm.ticket_number,
            });
          }
        } else if (emergencyAlarm) {
          // Jika alarm yang sedang aktif telah ditugaskan atau diselesaikan, otomatis matikan sirine dan tutup modal
          const currentInServer = data.find((a) => String(a.id) === String(emergencyAlarm.id));
          const isAssignedOrFinished = currentInServer && (
            currentInServer.status === 'RESOLVED' ||
            currentInServer.status === 'Selesai' ||
            currentInServer.status === 'Diakui' ||
            Boolean(currentInServer.assigned_to || currentInServer.ticket?.assigned_to)
          );
          if (isAssignedOrFinished) {
            handleCloseEmergencyModal();
          }
        }
        const mappedList = data.map((alm) => {
          const rawSensorName = alm.sensor?.sensor_name || alm.sensor_name || 'Sensor Ruang Server';
          const sensorName = stripEmojis(rawSensorName);
          const rawSensorCode = alm.sensor?.sensor_code || alm.sensor_code || resolveSensorCode(rawSensorName);
          const rawLevel = String(alm.alarm_level || alm.severity || 'WARNING').toUpperCase();

          const type = rawLevel.includes('CRIT')
            ? 'CRITICAL'
            : rawLevel.includes('WARN')
            ? 'WARNING'
            : 'INFO';

          const formattedMessage = formatAlarmMessage(alm);
          const cleanDesc = stripEmojis(alm.message || formattedMessage);
          const notifId = alm.id ? String(alm.id) : `alm-${Date.now()}`;
          const isResolved = alm.status === 'RESOLVED' || alm.status === 'Selesai';
          const isRead = readIds.includes(notifId) || isResolved;

          return {
            id: notifId,
            sensorId: alm.sensor_id || alm.sensor?.id,
            sensorCode: rawSensorCode,
            sensorName: sensorName,
            title: stripEmojis(
              rawLevel.includes('CRIT')
                ? `Bahaya Kritis ${sensorName}`
                : rawLevel.includes('WARN')
                ? `Peringatan ${sensorName}`
                : `Aktivitas ${sensorName}`
            ),
            desc: cleanDesc || `Status pembacaan sensor ${sensorName} terpantau mengalami anomali.`,
            time: formatWaktuRelatif(alm.triggered_at || alm.created_at),
            rawTime: alm.triggered_at || alm.created_at,
            type,
            unread: !isRead,
            targetUrl: `/sensors?sensor=${encodeURIComponent(rawSensorCode || sensorName)}`,
          };
        });

        setNotifications(mappedList);
      }
    } catch {
      // Backend offline atau terjadi kendala jaringan sementara
    }
  }, [readIds, dismissedAlarmIds, emergencyAlarm, handleCloseEmergencyModal]);

  // Efek real-time polling data alarm
  useEffect(() => {
    fetchRealtimeAlarms();

    checkPICPendingAssignment();
    const interval = setInterval(() => {
      fetchRealtimeAlarms();
      checkPICPendingAssignment();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchRealtimeAlarms, checkPICPendingAssignment]);

  // Tandai 1 notifikasi telah dibaca
  const handleMarkAsRead = (id) => {
    setReadIds((prev) => {
      const updated = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem('sigma_read_notif_ids', JSON.stringify(updated));
      } catch {
        // Abaikan jika localStorage dibatasi
      }
      return updated;
    });

    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  // Tandai semua notifikasi telah dibaca
  const handleMarkAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds((prev) => {
      const updated = Array.from(new Set([...prev, ...allIds]));
      try {
        localStorage.setItem('sigma_read_notif_ids', JSON.stringify(updated));
      } catch {
        // Abaikan jika localStorage dibatasi
      }
      return updated;
    });

    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
    stopIndustrialAlarmSiren();
    stopTabTitleFlashing();
  };

  // Hitung berapa pesan yang belum dibaca
  const unreadCount = notifications.filter((n) => n.unread).length;

  // Ambil judul halaman yang sesuai dengan rute aktif
  const currentRoute = ROUTE_INFO[location.pathname] || {
    title: 'Sistem Pemantauan Ruang Server',
  };

  // Inisial nama staf (2 huruf) untuk avatar
  const displayName = isGuest ? 'Tamu Publik' : user?.nama_lengkap || user?.nama || 'Petugas';
  const displayRole = isGuest ? 'Guest' : user?.role || role || 'Staf';
  const avatarInitial = getInitials(displayName);
  const roleStyle = getRoleStyle(displayRole);

  return (
    <header className="h-16 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      {/* Sisi Kiri: Tombol Pembuka Menu Ponsel & Judul Halaman */}
      <div className="flex items-center gap-3">
        {/* Tombol buka menu di ponsel */}
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Buka Menu Samping"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Teks Judul Halaman */}
        <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
          {currentRoute.title}
        </h1>
      </div>

      {/* Sisi Kanan: Notifikasi, Tema Terang/Gelap, Divider, dan Profil Staf */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* 1. Tombol Pill Notifikasi (Hanya untuk pengguna terotentikasi, Guest tidak memiliki notifikasi) */}
        {!isGuest && (
          <div>
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              className="h-8.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all shadow-2xs cursor-pointer select-none focus:outline-none"
              aria-label="Notifikasi Sistem"
              title="Buka Pemberitahuan Sistem"
            >
              <svg
                className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Notifikasi
              </span>
              {unreadCount > 0 && (
                <span className="min-w-4 h-4 px-1 rounded-full bg-[#f43f5e] text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        )}

        {/* 2. Tombol Pill Toggle Tema */}
        <button
          type="button"
          onClick={toggleTheme}
          className="h-8.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all shadow-2xs cursor-pointer select-none focus:outline-none"
          aria-label={isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
          title={isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
        >
          {isDark ? (
            <>
              <svg
                className="w-3.5 h-3.5 text-blue-400 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Tema Gelap
              </span>
            </>
          ) : (
            <>
              <svg
                className="w-3.5 h-3.5 text-amber-500 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Tema Terang
              </span>
            </>
          )}
        </button>

        {/* 3. Garis Pemisah Vertikal (Divider Kompak) */}
        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 sm:mx-1.5" />

        {/* 4. Profil Staf Sesuai Gambar (Ukuran Kompak) */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            className={`w-8 h-8 rounded-full ${roleStyle.avatar} flex items-center justify-center text-xs font-bold uppercase shrink-0 transition-colors shadow-2xs`}
          >
            {avatarInitial}
          </div>
          <div className="text-left flex flex-col">
            <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[130px] sm:max-w-[180px]">
              {displayName}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-400 font-normal leading-tight mt-0.5 truncate max-w-[130px] sm:max-w-[180px]">
              {displayRole}
            </span>
          </div>
        </div>
      </div>

      {/* Panel Notifikasi Slide-Over Kanan (Full 1 Layar Vertikal) */}
      <NotificationDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
      />

      {/* Pop-up Modal Alarm Kritis (Hanya menampilkan tombol Tugaskan untuk Super Admin & IT Support) */}
      <CriticalAlarmModal
        isOpen={Boolean(emergencyAlarm)}
        alarm={emergencyAlarm}
        currentUserRole={currentUserRole}
        onClose={handleCloseEmergencyModal}
        onDismissSiren={handleDismissSiren}
        onAssign={handleOpenAssignFromAlarm}
      />

      {/* Modal Penugasan Tiket Langsung Terbuka Saat Admin Klik [Tugaskan PIC Sekarang] di Alarm */}
      {activeAssignTicketId && (
        <TicketDetailModal
          isOpen={Boolean(activeAssignTicketId)}
          onClose={() => setActiveAssignTicketId(null)}
          ticketId={activeAssignTicketId}
          currentUserRole={currentUserRole}
          currentUserId={user?.id}
          onUpdated={() => {
            fetchRealtimeAlarms();
          }}
        />
      )}

      {/* Modal Penugasan Tiket yang Otomatis Muncul di Layar PIC Saat Ditugaskan */}
      {picPendingTicketId && (
        <TicketDetailModal
          isOpen={Boolean(picPendingTicketId)}
          onClose={() => {
            if (picPendingTicketId) {
              dismissedPicTicketsRef.current.add(picPendingTicketId);
            }
            setPicPendingTicketId(null);
          }}
          ticketId={picPendingTicketId}
          currentUserRole={currentUserRole}
          currentUserId={user?.id}
          onUpdated={() => {
            checkPICPendingAssignment();
            fetchRealtimeAlarms();
          }}
        />
      )}
    </header>
  );
};
