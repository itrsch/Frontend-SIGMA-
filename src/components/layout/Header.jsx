
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { getRoleStyle, getInitials } from '../../utils/roleColor';
import { NotificationDrawer } from './NotificationDrawer';
import { CriticalAlarmModal } from './CriticalAlarmModal';
import TicketDetailModal from '../helpdesk/TicketDetailModal';
import { helpdeskService } from '../../services/helpdeskService';
import { alarmService } from '../../services/alarmService';
import { hasMenuPermission } from '../../constants/permissions';
import { normalizeSeverity, isFinishedAlarm, alarmPresentationKeys, readAlarmIds, rememberAlarmId } from '../../utils/alarmState';
import { formatAlarmMessage } from '../../utils/alarmMessage';
import { alarmHelpdeskPath } from '../../utils/alarmNavigation';
import { resolveSensorCode } from '../../utils/sensorIdentity';
import {
  requestNotificationPermission,
  playIndustrialAlarmSiren,
  isAlarmAcknowledged,
  ALARM_ACKNOWLEDGED_EVENT,
  TICKET_HANDLED_EVENT,
  triggerCriticalAlarmEffects,
  stopIndustrialAlarmSiren,
  stopTabTitleFlashing,
} from '../../services/alarmNotificationHelper';

/* Gunakan judul sesuai rute yang aktif pada header aplikasi. */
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
  '/server-access': {
    title: 'Server Access',
  },
};

/* Hilangkan emoji dari pesan sistem sebelum ditampilkan di panel notifikasi. */
const stripEmojis = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
};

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

export const Header = ({ onToggleMobileSidebar }) => {
  const { user, role, isGuest } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const location = useLocation();
  const navigate = useNavigate();

  const currentUserRole = user?.role || 'Guest';
  const canAssignPIC = currentUserRole === 'Super Admin' || currentUserRole === 'IT Support';
  const isPICRole = currentUserRole === 'Security' || currentUserRole === 'Engineering';

  const [picPendingTicketId, setPicPendingTicketId] = useState(null);
  const dismissedPicTicketsRef = useRef(new Set());

  const userScope = String(user?.id || user?.nik || 'anonymous');
  const readKey = `sigma_read_notif_ids:${userScope}`;
  const { dismissKey, alertedKey } = alarmPresentationKeys(user);

  const [showNotifications, setShowNotifications] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const alertedIdsRef = useRef(new Set());
  const alarmRequestRef = useRef(false);
  const mountedRef = useRef(true);

  const [emergencyAlarm, setEmergencyAlarm] = useState(null);
  const [pendingCriticalAlarm, setPendingCriticalAlarm] = useState(null);
  useEffect(() => {
    const acknowledged = ({ detail }) => {
      setEmergencyAlarm((alarm) => String(alarm?.id) === detail.id ? null : alarm);
      setPendingCriticalAlarm((alarm) => String(alarm?.id) === detail.id ? null : alarm);
    };
    window.addEventListener(ALARM_ACKNOWLEDGED_EVENT, acknowledged);
    return () => window.removeEventListener(ALARM_ACKNOWLEDGED_EVENT, acknowledged);
  }, []);

  const [dismissedAlarmIds, setDismissedAlarmIds] = useState([]);
  useEffect(() => { setDismissedAlarmIds(readAlarmIds(dismissKey, localStorage)); }, [dismissKey]);

  const handleDismissSiren = useCallback(() => {
    stopIndustrialAlarmSiren();
    stopTabTitleFlashing();
  }, []);

  const pendingAlarmId = pendingCriticalAlarm?.id;
  useEffect(() => {
    const syncDismissed = () => {
      const ids = readAlarmIds(dismissKey, localStorage);
      setDismissedAlarmIds(ids);
      if (!canAssignPIC && pendingAlarmId && ids.includes(String(pendingAlarmId))) {
        handleDismissSiren();
      }
      setEmergencyAlarm((alarm) => alarm && ids.includes(String(alarm.id)) ? null : alarm);
    };
    const onStorage = (event) => {
      if (event.key === dismissKey) syncDismissed();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [canAssignPIC, dismissKey, handleDismissSiren, pendingAlarmId]);

  const handleCloseEmergencyModal = useCallback(() => {
    if (emergencyAlarm?.id) {
      const id = String(emergencyAlarm.id);
      rememberAlarmId(dismissKey, id, localStorage);
      setDismissedAlarmIds((ids) => [...new Set([...ids, id])]);
      if (!canAssignPIC && String(pendingAlarmId) === id) handleDismissSiren();
    }
    setEmergencyAlarm(null);
  }, [canAssignPIC, emergencyAlarm, dismissKey, handleDismissSiren, pendingAlarmId]);

  const handleOpenAssignFromAlarm = useCallback((alarm) => {
    if (!canAssignPIC || !alarm?.id) return;
    setEmergencyAlarm(null);
    navigate(alarmHelpdeskPath(alarm));
  }, [canAssignPIC, navigate]);

  const checkPICPendingAssignment = useCallback(async () => {
    if (!isPICRole) return;
    try {
      const res = await helpdeskService.getPendingAssignment();
      const ticket = res?.data;
      if (ticket && ticket.id) {
        const tId = String(ticket.id);
        const statusNorm = (ticket.status || '').toLowerCase();
        // Tampilkan tiket aktif atau diproses jika belum ditutup pada sesi ini.
        if ((statusNorm === 'aktif' || statusNorm === 'proses') && !dismissedPicTicketsRef.current.has(tId)) {
          setPicPendingTicketId(tId);
        }
      }
    } catch {
      // Biarkan daftar tetap tersedia jika pemeriksaan penugasan gagal.
    }
  }, [isPICRole]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isGuest) {
      requestNotificationPermission();
    }
  }, [isGuest]);

  const [readIds, setReadIds] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(readKey) || '[]');
      return Array.isArray(ids) ? ids.map(String) : [];
    } catch {
      return [];
    }
  });

  const fetchRealtimeAlarms = useCallback(async () => {
    if (!user || alarmRequestRef.current) return;
    alarmRequestRef.current = true;
    try {
      const criticalRequest = alarmService.getActiveCritical().catch(() => null);
      const notificationRequests = Promise.allSettled([
        isGuest ? Promise.resolve([]) : alarmService.getAlarms({ limit: 50 }),
        canAssignPIC ? helpdeskService.getMyTicketFeedback() : Promise.resolve(null),
      ]);
      const activeAlarms = await criticalRequest;
      if (!mountedRef.current) return;
      if (activeAlarms) {
        const alarms = activeAlarms.filter(({ id }) => !isAlarmAcknowledged(id));
        const dismissed = new Set([...dismissedAlarmIds, ...readAlarmIds(dismissKey, localStorage)]);
        const alarmToShow = alarms.find(({ id }) => !dismissed.has(String(id)));
        const critical = alarmToShow || (canAssignPIC ? alarms[0] : null);
        setPendingCriticalAlarm(critical || alarms[0] || null);
        const assignment = new URLSearchParams(location.search);
        const assigning = location.pathname === '/helpdesk' && (assignment.has('ticket_id') || assignment.has('alarm_id'));
        if (critical) {
          const id = String(critical.id);
          playIndustrialAlarmSiren(id, critical.ticket_id);
          if (!assigning && !emergencyAlarm && alarmToShow) setEmergencyAlarm(alarmToShow);
          if (!alertedIdsRef.current.has(id) && !readAlarmIds(alertedKey).includes(id)) {
            alertedIdsRef.current.add(id);
            rememberAlarmId(alertedKey, id);
            triggerCriticalAlarmEffects({ ...critical, value: critical.current_value });
          }
        } else {
          handleDismissSiren();
        }
        if (emergencyAlarm && !alarms.some(({ id }) => id === emergencyAlarm.id)) {
          setEmergencyAlarm(null);
        }
      }
      const [listResult, feedbackResult] = await notificationRequests;
      if (!mountedRef.current) return;
      const data = listResult.status === 'fulfilled' ? listResult.value : null;
      if (Array.isArray(data)) {
        const mappedList = data.map((alm) => {
          const rawSensorName = alm.sensor?.sensor_name || alm.sensor_name || 'Sensor Ruang Server';
          const sensorName = stripEmojis(rawSensorName);
          const rawSensorCode = resolveSensorCode(rawSensorName, alm.sensor?.sensor_code || alm.sensor_code, rawSensorName);
          const rawLevel = String(alm.alarm_level || alm.severity || 'WARNING').toUpperCase();

          const type = normalizeSeverity(rawLevel);

          const formattedMessage = formatAlarmMessage(alm);
          const cleanDesc = stripEmojis(alm.message || formattedMessage);
          const notifId = alm.id ? String(alm.id) : `alm-${Date.now()}`;
          const isResolved = isFinishedAlarm(alm);
          const isRead = readIds.includes(notifId) || isResolved;

          return {
            id: notifId,
            sensorId: alm.sensor_id || alm.sensor?.id,
            sensorCode: rawSensorCode,
            sensorName: sensorName,
            title: stripEmojis(
              type === 'CRITICAL'
                ? `Bahaya Kritis ${sensorName}`
                : type === 'WARNING'
                ? `Peringatan ${sensorName}`
                : `Aktivitas ${sensorName}`
            ),
            desc: cleanDesc || `Status pembacaan sensor ${sensorName} terpantau mengalami anomali.`,
            time: formatWaktuRelatif(alm.triggered_at || alm.created_at),
            rawTime: alm.triggered_at || alm.created_at,
            type,
            unread: !isRead,
            targetUrl: hasMenuPermission(role, 'sensors')
              ? `/sensors?sensor=${encodeURIComponent(rawSensorCode || sensorName)}`
              : '/helpdesk',
          };
        });

        const feedback = feedbackResult.status === 'fulfilled' ? feedbackResult.value?.data || [] : [];
        const feedbackNotifications = feedback.map((item) => ({
          id: String(item.id),
          title: 'Umpan balik penugasan',
          desc: item.description,
          rawTime: item.created_at,
          time: formatWaktuRelatif(item.created_at),
          type: 'INFO',
          unread: !readIds.includes(String(item.id)),
          targetUrl: alarmHelpdeskPath({ ticket_id: item.ticket_id }),
        }));
        setNotifications([...feedbackNotifications, ...mappedList]);
      }
    } catch {
      // Pertahankan daftar notifikasi terakhir ketika permintaan gagal sementara.
    } finally {
      alarmRequestRef.current = false;
    }
  }, [readIds, dismissedAlarmIds, emergencyAlarm, handleDismissSiren, isGuest, role, canAssignPIC, alertedKey, dismissKey, location.pathname, location.search, user]);

  useEffect(() => {
    const refresh = () => { void fetchRealtimeAlarms(); };
    window.addEventListener(TICKET_HANDLED_EVENT, refresh);
    return () => window.removeEventListener(TICKET_HANDLED_EVENT, refresh);
  }, [fetchRealtimeAlarms]);

  useEffect(() => {
    fetchRealtimeAlarms();

    checkPICPendingAssignment();
    const interval = setInterval(() => {
      fetchRealtimeAlarms();
      checkPICPendingAssignment();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchRealtimeAlarms, checkPICPendingAssignment]);

  const handleMarkAsRead = (id) => {
    setReadIds((prev) => {
      const updated = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem(readKey, JSON.stringify(updated));
      } catch {
        // Status baca masih berlaku di tab ini meski tidak dapat disimpan.
      }
      return updated;
    });

    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  const handleMarkAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds((prev) => {
      const updated = Array.from(new Set([...prev, ...allIds]));
      try {
        localStorage.setItem(readKey, JSON.stringify(updated));
      } catch {
        // Status baca masih berlaku di tab ini meski tidak dapat disimpan.
      }
      return updated;
    });

    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentRoute = ROUTE_INFO[location.pathname] || {
    title: 'Sistem Pemantauan Ruang Server',
  };

  const displayName = isGuest ? 'Tamu Publik' : user?.nama_lengkap || user?.nama || user?.name || 'Petugas';
  const displayRole = isGuest ? 'Guest' : user?.role || role || 'Staf';
  const avatarInitial = getInitials(displayName);
  const roleStyle = getRoleStyle(displayRole);

  return (
    <header className="h-16 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      <div className="flex min-w-0 items-center gap-3">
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

        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            {currentRoute.title}
          </h1>
          <p className="text-[11px] sm:text-xs leading-tight text-slate-500 dark:text-slate-400">
            Sistem Monitoring Ruang Server - RS Citra Husada
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {pendingCriticalAlarm && !emergencyAlarm && (
          <button type="button" onClick={() => setEmergencyAlarm(pendingCriticalAlarm)} className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">Alarm kritis</button>
        )}
        {!isGuest && (
          <div>
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              className="h-8.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all  cursor-pointer select-none focus:outline-none"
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
                <span className="min-w-4 h-4 px-1 rounded-full bg-[#f43f5e] text-white text-[10px] font-bold flex items-center justify-center leading-none ">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className="h-8.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all  cursor-pointer select-none focus:outline-none"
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

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 sm:mx-1.5" />

        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            className={`w-8 h-8 rounded-full ${roleStyle.avatar} flex items-center justify-center text-xs font-bold uppercase shrink-0 transition-colors `}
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

      <NotificationDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
      />

      <CriticalAlarmModal
        isOpen={Boolean(emergencyAlarm)}
        alarm={emergencyAlarm}
        currentUserRole={currentUserRole}
        onClose={handleCloseEmergencyModal}
        onAssign={handleOpenAssignFromAlarm}
      />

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
