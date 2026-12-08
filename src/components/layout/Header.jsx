
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { getRoleStyle, getInitials } from '../../utils/roleColor';
import { NotificationCenter } from './NotificationCenter';
import { CriticalAlarmModal } from './CriticalAlarmModal';
import TicketDetailModal from '../helpdesk/TicketDetailModal';
import { helpdeskService } from '../../services/helpdeskService';
import { alarmService } from '../../services/alarmService';
import { alarmPresentationKeys, readAlarmIds, rememberAlarmId } from '../../utils/alarmState';
import { alarmHelpdeskPath } from '../../utils/alarmNavigation';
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

import logoImg from '../../assets/images/media_1789701912967.png';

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

export const Header = ({ onToggleMobileSidebar, compactMobile, mobileSidebarOpen, mobileNotificationSlot, onMobileNotification }) => {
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

  const { dismissKey, alertedKey } = alarmPresentationKeys(user);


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
  const pendingAlarmAssigned = Boolean(pendingCriticalAlarm?.is_ticket_assigned);
  useEffect(() => {
    const syncDismissed = () => {
      const ids = readAlarmIds(dismissKey, localStorage);
      setDismissedAlarmIds(ids);
      if ((!canAssignPIC || pendingAlarmAssigned) && pendingAlarmId && ids.includes(String(pendingAlarmId))) {
        handleDismissSiren();
      }
      setEmergencyAlarm((alarm) => alarm && ids.includes(String(alarm.id)) ? null : alarm);
    };
    const onStorage = (event) => {
      if (event.key === dismissKey) syncDismissed();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [canAssignPIC, dismissKey, handleDismissSiren, pendingAlarmAssigned, pendingAlarmId]);

  const handleCloseEmergencyModal = useCallback(() => {
    if (emergencyAlarm?.id) {
      const id = String(emergencyAlarm.id);
      rememberAlarmId(dismissKey, id, localStorage);
      setDismissedAlarmIds((ids) => [...new Set([...ids, id])]);
      if ((!canAssignPIC || emergencyAlarm.is_ticket_assigned) && String(pendingAlarmId) === id) handleDismissSiren();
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

  const fetchRealtimeAlarms = useCallback(async () => {
    if (!user || alarmRequestRef.current) return;
    alarmRequestRef.current = true;
    try {
      const activeAlarms = await alarmService.getActiveCritical();
      if (!mountedRef.current) return;
      if (activeAlarms) {
        const alarms = activeAlarms.filter(({ id }) => !isAlarmAcknowledged(id));
        const dismissed = new Set([...dismissedAlarmIds, ...readAlarmIds(dismissKey, localStorage)]);
        const alarmToShow = alarms.find(({ id }) => !dismissed.has(String(id)));
        const unassignedAlarm = alarms.find((alarm) => !alarm.is_ticket_assigned);
        const critical = alarmToShow || (canAssignPIC ? unassignedAlarm : null);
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
    } catch {
      // Pertahankan alarm aktif terakhir saat permintaan gagal sementara.
    } finally {
      alarmRequestRef.current = false;
    }
  }, [dismissedAlarmIds, emergencyAlarm, handleDismissSiren, canAssignPIC, alertedKey, dismissKey, location.pathname, location.search, user]);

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

  const currentRoute = ROUTE_INFO[location.pathname] || {
    title: 'Sistem Pemantauan Ruang Server',
  };

  const displayName = isGuest ? 'Tamu Publik' : user?.nama_lengkap || user?.nama || user?.name || 'Petugas';
  const displayRole = isGuest ? 'Guest' : user?.role || role || 'Staf';
  const avatarInitial = getInitials(displayName);
  const roleStyle = getRoleStyle(displayRole);

  return (
    <header className={`h-16 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200 ${compactMobile ? 'max-[380px]:px-3 max-lg:border-transparent max-lg:bg-[#edf3fa]/95 dark:max-lg:bg-slate-950/95' : ''}`}>
      <div className={`flex min-w-0 items-center ${compactMobile ? "gap-1 lg:gap-3" : "gap-3"}`}>
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className={`lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${compactMobile ? "max-lg:px-1 max-lg:text-slate-900 dark:max-lg:text-slate-200" : ""}`}
          aria-label="Buka Menu Samping"
          aria-expanded={mobileSidebarOpen}
          aria-controls="app-sidebar"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {compactMobile && (
          <div className="flex min-w-0 items-center gap-1.5 leading-tight lg:hidden">
            <img src={logoImg} alt="" className="h-8 w-10 shrink-0 object-contain" />
            <div className="whitespace-nowrap text-xs min-[380px]:text-sm">
              <div className="font-extrabold">SIGMA <span className="text-blue-600 dark:text-blue-400">IoT</span></div>
              <div className="text-ui-meta font-semibold min-[380px]:text-[11px]">RS Citra Husada</div>
            </div>
          </div>
        )}
        <div className={`min-w-0 ${compactMobile ? 'hidden lg:block' : ''}`}>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight max-lg:text-ui-title">
            {currentRoute.title}
          </h1>
          <p className="text-ui-body sm:text-xs leading-tight text-slate-500 dark:text-slate-400 max-lg:text-ui-body">
            Sistem Monitoring Ruang Server - RS Citra Husada
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2.5">
        {pendingCriticalAlarm && !emergencyAlarm && (
          <button type="button" onClick={() => setEmergencyAlarm(pendingCriticalAlarm)} aria-label="Alarm kritis" className={`shrink-0 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400 ${compactMobile ? "max-lg:px-1.5" : ""}`}>
            {compactMobile ? (
              <>
                <svg className="size-4 lg:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 3 2 21h20L12 3Zm0 6v5m0 3v1" />
                </svg>
                <span className="hidden lg:inline">Alarm kritis</span>
              </>
            ) : 'Alarm kritis'}
          </button>
        )}
        {!isGuest && user && (
          <NotificationCenter
            key={user.id || user.nik}
            userId={user.id || user.nik}
            role={role}
            compact={compactMobile}
            mobileSlot={mobileNotificationSlot}
            onMobileOpen={onMobileNotification}
            blocked={Boolean(emergencyAlarm || picPendingTicketId)}
            criticalAlarmActive={Boolean(pendingCriticalAlarm || emergencyAlarm)}
          />
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className={`h-8.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all  cursor-pointer select-none focus:outline-none ${compactMobile ? 'max-lg:border-transparent max-lg:bg-transparent max-lg:px-1.5' : ''}`}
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
              <span className={`text-xs font-medium text-slate-700 dark:text-slate-200 ${compactMobile ? "hidden lg:inline" : ""}`}>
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
              <span className={`text-xs font-medium text-slate-700 dark:text-slate-200 ${compactMobile ? "hidden lg:inline" : ""}`}>
                Tema Terang
              </span>
            </>
          )}
        </button>

        <div className={`h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 sm:mx-1.5 ${compactMobile ? "hidden lg:block" : ""}`} />

        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            className={`w-8 h-8 rounded-full ${roleStyle.avatar} flex items-center justify-center text-xs font-bold uppercase shrink-0 transition-colors `}
          >
            {avatarInitial}
          </div>
          <div className={`text-left flex-col ${compactMobile ? "hidden lg:flex" : "flex"}`}>
            <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[130px] sm:max-w-[180px]">
              {displayName}
            </span>
            <span className="text-ui-meta text-slate-400 dark:text-slate-400 font-normal leading-tight mt-0.5 truncate max-w-[130px] sm:max-w-[180px]">
              {displayRole}
            </span>
          </div>
        </div>
      </div>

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
