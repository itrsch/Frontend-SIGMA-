import { createPortal } from 'react-dom';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { hasMenuPermission } from '../../constants/permissions';
import { useNotificationSound } from '../../hooks/useNotificationSound';
import { notificationService } from '../../services/notificationService';
import { alarmHelpdeskPath } from '../../utils/alarmNavigation';
import { subscribePageResume } from '../../utils/pageResume';
import { toast } from '../../utils/toast';
import { NotificationDrawer, NotificationIcon } from './NotificationDrawer';

const activityDestinations = {
  user_created: ['/users', 'users'],
  user_updated: ['/users', 'users'],
  user_deleted: ['/users', 'users'],
  threshold_updated: ['/sensors', 'sensors'],
  sensor_exported: ['/sensors', 'sensors'],
  report_exported: ['/reports', 'reports'],
  helpdesk_exported: ['/helpdesk', 'helpdesk'],
  server_access_exported: ['/server-access', 'serverAccess'],
  restore_exported: ['/restore', 'restore'],
  restore_imported: ['/restore', 'restore'],
};

function notificationTarget(item, role) {
  if (item.category === 'ticket' && item.reference_id && hasMenuPermission(role, 'helpdesk')) {
    return { path: alarmHelpdeskPath({ ticket_id: item.reference_id }) };
  }
  if (['sensor_status', 'threshold_updated'].includes(item.event_type) && item.sensor_code && hasMenuPermission(role, 'sensors')) {
    return {
      path: `/sensors?sensor=${encodeURIComponent(item.sensor_code)}`,
      options: { state: { targetSensor: item.sensor_code, openDetail: true } },
    };
  }
  const destination = activityDestinations[item.event_type];
  return destination && hasMenuPermission(role, destination[1]) ? { path: destination[0] } : null;
}

export function NotificationCenter({ userId, role, blocked, criticalAlarmActive, compact, mobileSlot, onMobileOpen }) {
  const navigate = useNavigate();
  const { enabled: soundEnabled, hasPreference, chooseSound, checkNewItems } = useNotificationSound(userId, criticalAlarmActive);
  const checkSound = useEffectEvent(checkNewItems);
  const saveSoundPreference = useEffectEvent(chooseSound);
  const triggerRef = useRef(null);
  const readRequest = useRef(null);
  const writeRequest = useRef(null);
  const [view, setView] = useState(null);
  const [result, setResult] = useState(null);
  const [summary, setSummary] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [retry, setRetry] = useState(0);

  if (blocked && view) setView(null);

  useEffect(() => {
    if (hasPreference || blocked || criticalAlarmActive || view) return;

    const prompt = toast('Aktifkan suara notifikasi?', {
      description: 'Putar bunyi singkat saat notifikasi baru masuk.',
      duration: Infinity,
      action: { label: 'Aktifkan', onClick: () => saveSoundPreference(true) },
      cancel: { label: 'Nanti', onClick: () => saveSoundPreference(false) },
    });
    return () => { toast.dismiss(prompt); };
  }, [hasPreference, blocked, criticalAlarmActive, view]);

  useEffect(() => () => writeRequest.current?.abort(), [blocked]);

  useEffect(() => {
    if (isSaving) return;
    const refresh = async () => {
      if (readRequest.current || document.visibilityState !== 'visible') return;
      const controller = new AbortController();
      readRequest.current = controller;
      const { signal } = controller;
      const soundRequest = soundEnabled
        ? notificationService.list({ category: 'all', limit: 50, unreadOnly: true }, signal)
            .then((data) => {
              if (!signal.aborted) checkSound(data.items);
              return data.summary;
            })
            .catch(() => null)
        : null;
      try {
        if (!view) {
          const soundSummary = await soundRequest;
          if (signal.aborted) return;
          const data = soundSummary ?? await notificationService.unreadCount(signal);
          if (!signal.aborted) setUnreadCount(data.unread_count);
          return;
        }
        const data = await notificationService.list(view, signal);
        if (signal.aborted) return;
        setResult({ view, items: data.items, error: false });
        setSummary(data.summary);
        setUnreadCount(data.summary.unread_count);
      } catch (err) {
        if (view && !signal.aborted) {
          setResult((previous) => ({
            view,
            items: previous?.view === view ? previous.items : [],
            error: err?.status === 0 ? '' : 'Gagal memuat notifikasi.',
          }));
        }
      } finally {
        await soundRequest;
        if (readRequest.current === controller) readRequest.current = null;
      }
    };

    void refresh();
    const interval = window.setInterval(refresh, 15_000);
    const unsubscribe = subscribePageResume(refresh);
    return () => {
      readRequest.current?.abort();
      readRequest.current = null;
      window.clearInterval(interval);
      unsubscribe();
    };
  }, [view, isSaving, retry, soundEnabled]);

  function changeView(nextView) {
    setActionError('');
    setView(nextView);
  }

  function close() {
    writeRequest.current?.abort();
    changeView(null);
  }

  async function markRead(item) {
    if (writeRequest.current) return;
    const target = item ? notificationTarget(item, role) : null;

    if (!item?.is_read) {
      readRequest.current?.abort();
      const controller = new AbortController();
      writeRequest.current = controller;
      setIsSaving(true);
      setActionError('');
      try {
        const data = item
          ? await notificationService.markRead(item.id, controller.signal)
          : await notificationService.markAllRead(controller.signal);
        if (controller.signal.aborted) return;
        setUnreadCount(data.unread_count);
        setResult((previous) => previous?.view === view ? {
          ...previous,
          items: previous.items.map((entry) => (
            entry.id === item?.id || (!item && data.unread_count === 0)
              ? { ...entry, is_read: true }
              : entry
          )),
        } : previous);
      } catch (err) {
        if (!controller.signal.aborted) {
          setActionError(err?.status === 0
            ? ''
            : item
              ? 'Gagal menandai notifikasi. Klik notifikasi untuk mencoba lagi.'
              : 'Gagal menandai semua notifikasi. Coba lagi.');
        }
        return;
      } finally {
        writeRequest.current = null;
        setIsSaving(false);
      }
    }

    if (target) {
      close();
      navigate(target.path, target.options);
    }
  }

  const currentResult = result?.view === view ? result : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => changeView({ category: 'all', limit: 6 })}
        disabled={blocked}
        aria-label={unreadCount ? `Notifikasi, ${unreadCount} belum dibaca` : 'Notifikasi'}
        aria-expanded={Boolean(view)}
        aria-haspopup="dialog"
        aria-controls={view ? 'notification-panel' : undefined}
        className={`relative flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-3 ${compact ? 'max-lg:gap-0.5 max-lg:border-transparent max-lg:bg-transparent max-lg:px-1.5' : ''}`}
      >
        <NotificationIcon name="bell" />
        <span className={compact ? "hidden lg:inline" : "hidden sm:inline"}>Notifikasi</span>
        {unreadCount > 0 && (
          <span aria-hidden="true" className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-ui-meta font-bold leading-none text-white max-lg:absolute max-lg:-right-0.5 max-lg:top-0.5 max-lg:h-3.5 max-lg:min-w-3.5 max-lg:px-0.5 max-lg:text-[9px]">
            {unreadCount}
          </span>
        )}
      </button>

      {mobileSlot && createPortal(
        <button
          type="button"
          disabled={blocked}
          onClick={() => {
            onMobileOpen();
            changeView({ category: 'all', limit: 6 });
          }}
          aria-haspopup="dialog"
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 max-lg:text-ui-body"
        >
          <NotificationIcon name="bell" className="size-5 text-slate-500" />
          Notifikasi
          {unreadCount > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 text-ui-meta text-white">{unreadCount}</span>}
        </button>,
        mobileSlot,
      )}

      {view && (
        <NotificationDrawer
          triggerRef={triggerRef}
          category={view.category}
          isHistory={view.limit === 'all'}
          items={currentResult?.items ?? []}
          summary={summary}
          unreadCount={unreadCount}
          loading={!currentResult}
          loadError={currentResult?.error}
          actionError={actionError}
          isSaving={isSaving}
          soundEnabled={soundEnabled}
          onToggleSound={() => chooseSound(!soundEnabled)}
          onClose={close}
          onCategoryChange={(category) => changeView({ ...view, category })}
          onShowHistory={() => changeView({ ...view, limit: 'all' })}
          onItemClick={markRead}
          canOpenItem={(item) => Boolean(notificationTarget(item, role))}
          onMarkAll={() => markRead()}
          onRetry={() => {
            setResult(null);
            setRetry((value) => value + 1);
          }}
        />
      )}
    </>
  );
}
