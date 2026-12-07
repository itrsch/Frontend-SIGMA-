import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { getSensorIcon } from '../../utils/sensorIcon';
import { isMobileViewport } from '../../utils/mobileViewport';

const categories = [
  { id: 'all', label: 'Semua', total: 'total_all' },
  { id: 'ticket', label: 'Tiket', total: 'total_ticket', icon: 'ticket' },
  { id: 'general', label: 'Umum', total: 'total_general', icon: 'settings' },
];

const eventIcons = {
  user_created: 'user',
  user_updated: 'user',
  user_deleted: 'user',
  threshold_updated: 'edit',
  sensor_exported: 'settings',
  report_exported: 'report',
  helpdesk_exported: 'headset',
  server_access_exported: 'access',
  restore_exported: 'database',
  restore_imported: 'database',
};

const statusColors = {
  normal: 'text-emerald-700 dark:text-emerald-400',
  aktif: 'text-emerald-700 dark:text-emerald-400',
  peringatan: 'text-amber-700 dark:text-amber-400',
  diproses: 'text-amber-700 dark:text-amber-400',
  kritis: 'text-red-600 dark:text-red-400',
  selesai: 'text-slate-500 dark:text-slate-400',
};

const iconPaths = {
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  check: 'm5 12 4 4L19 6',
  close: 'm6 6 12 12M18 6 6 18',
  next: 'm9 6 6 6-6 6',
  ticket: 'M3 6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6V6Zm10 2v1m0 3v1m0 3v1',
  settings: 'M9 3h6l1 3 3 1 2 4-2 2v3l-3 2-1 3H9l-1-3-3-1-2-4 2-2V8l3-2 1-3Zm6 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  headset: 'M4 13v-2a8 8 0 0 1 16 0v2m0 3a5 5 0 0 1-5 5h-2M4 11h2v6H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Zm16 0h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z',
  user: 'M20 21a8 8 0 0 0-16 0m13-13a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  edit: 'M11 4H4v16h16v-7M9 15l1-4 8-8 3 3-8 8-4 1Z',
  report: 'M6 3h8l4 4v14H6V3Zm8 0v5h4M9 17v-3m3 3v-6m3 6v-4',
  access: 'M3 5h18v14H3V5Zm0 4h18m-13 6h3m5-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  database: 'M4 5c0-4 16-4 16 0S4 9 4 5Zm0 0v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7',
  sound: 'M4 9h4l4-4v14l-4-4H4V9Zm12 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  muted: 'M4 9h4l4-4v14l-4-4H4V9Zm12 1 4 4m0-4-4 4',
};

export function NotificationIcon({ name, className = 'size-4' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={iconPaths[name]} />
    </svg>
  );
}

const dayFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function notificationGroups(items, isHistory) {
  if (!isHistory) return [['Terbaru', items]];
  const today = dayFormatter.format(new Date());
  const groups = new Map();
  for (const item of items) {
    const date = new Date(item.created_at);
    const day = item.created_at && Number.isFinite(date.getTime()) ? dayFormatter.format(date) : 'Tanggal tidak tersedia';
    const label = day === today ? 'Hari ini' : day;
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(item);
  }
  return [...groups];
}

function NotificationRow({ item, onClick, canOpen, isSaving }) {
  const date = new Date(item.created_at);
  const time = item.created_at && Number.isFinite(date.getTime()) ? `${timeFormatter.format(date)} WIB` : '';
  const icon = item.event_type === 'sensor_status'
    ? getSensorIcon(item.title, item.sensor_code)
    : <NotificationIcon name={item.category === 'ticket' ? 'headset' : eventIcons[item.event_type] ?? 'bell'} />;
  const statusColor = statusColors[item.status?.trim().toLowerCase()] ?? statusColors.selesai;
  const actionable = !item.is_read || canOpen;
  const Tag = actionable ? 'button' : 'div';

  return (
    <li className="border-t border-slate-100 dark:border-slate-800">
      <Tag
        {...(actionable ? { type: 'button', onClick: () => onClick(item), disabled: isSaving } : {})}
        className={`flex w-full items-start gap-2 px-3 py-3.5 lg:gap-3 lg:px-4 text-left ${actionable ? 'cursor-pointer hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait dark:hover:bg-slate-800/60' : ''}`}
      >
        <span className="grid size-8 shrink-0 place-items-center lg:size-9 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300">
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-start justify-between gap-x-2 gap-y-0.5 lg:flex-nowrap">
            <span className="break-words text-xs font-semibold text-slate-900 dark:text-slate-100 max-lg:text-ui-body">{item.title}</span>
            <span className="flex shrink-0 items-center gap-1.5 text-ui-meta text-slate-500 dark:text-slate-400">
              {time && <time className="tabular-nums" dateTime={item.created_at}>{time}</time>}
              {!item.is_read && (
                <>
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                  <span className="sr-only">Belum dibaca</span>
                </>
              )}
            </span>
          </span>
          {item.status && (
            <span className="mt-0.5 block text-ui-body font-semibold text-slate-700 dark:text-slate-300">
              Status: <span className={statusColor}>{item.status}</span>
            </span>
          )}
          <span className="mt-0.5 block whitespace-pre-line break-words text-ui-body leading-relaxed text-slate-600 dark:text-slate-300">
            {item.description}
          </span>
        </span>
      </Tag>
    </li>
  );
}

export function NotificationDrawer({
  triggerRef, category, isHistory, items, summary, unreadCount, loading, loadError,
  actionError, isSaving, soundEnabled, onToggleSound, onClose, onCategoryChange, onShowHistory,
  onItemClick, canOpenItem, onMarkAll, onRetry,
}) {
  const dialogRef = useRef(null);
  const listRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    const position = () => {
      const anchor = trigger.getBoundingClientRect();
      const top = Math.max(8, trigger.closest('header')?.getBoundingClientRect().bottom ?? anchor.bottom);
      const viewport = document.documentElement.clientWidth;
      const width = Math.min(448, viewport - 16);
      const mobile = isMobileViewport();
      const left = Math.min(Math.max(8, anchor.left + (anchor.width - width) / 2), viewport - width - 8);
      Object.assign(dialog.style, {
        width: mobile ? 'min(18.75rem, calc(100% - 1.5rem))' : `${width}px`,
        left: mobile ? 'auto' : `${left}px`,
        right: mobile ? '0.75rem' : 'auto',
        top: `${top + (mobile ? 6 : 0)}px`,
        maxHeight: mobile ? `min(var(--notification-mobile-height), calc(100dvh - ${top + 18}px))` : `calc(100dvh - ${top + 8}px)`,
      });
    };
    position();
    dialog.showModal();
    closeRef.current.focus();
    window.addEventListener('resize', position);
    return () => {
      window.removeEventListener('resize', position);
      dialog.close();
      trigger.focus();
    };
  }, [triggerRef]);

  useEffect(() => {
    listRef.current.scrollTop = 0;
  }, [category, isHistory]);

  return createPortal(
    <dialog
      id="notification-panel"
      ref={dialogRef}
      aria-labelledby="notification-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{ '--notification-mobile-height': isHistory ? '84dvh' : 'min(55dvh, 22.5rem)' }}
      className={`fixed inset-auto m-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-700/25 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:backdrop:bg-black/50 ${isHistory ? 'max-lg:h-[var(--notification-mobile-height)]' : ''}`}
    >
      <div className={`flex max-h-[inherit] flex-col ${isHistory ? 'max-lg:h-full' : ''}`}>
        <header className="flex shrink-0 items-center gap-1.5 border-b border-slate-100 px-3 py-3.5 max-lg:py-2 sm:gap-3 sm:px-4 dark:border-slate-800">
          <h2 id="notification-title" className="mr-auto flex items-center gap-2 text-sm font-bold max-lg:text-ui-title">
            <NotificationIcon name="bell" />
            Notifikasi
          </h2>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Suara notifikasi"
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Nonaktifkan suara notifikasi' : 'Aktifkan suara notifikasi'}
            className={`cursor-pointer rounded p-1 focus-visible:outline-2 focus-visible:outline-blue-600 ${soundEnabled
              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}
          >
            <NotificationIcon name={soundEnabled ? 'sound' : 'muted'} />
          </button>
          <button type="button" disabled={!unreadCount || isSaving} onClick={onMarkAll} className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 disabled:cursor-default disabled:opacity-45 dark:text-slate-300 dark:hover:text-blue-300 max-lg:text-ui-body">
            <NotificationIcon name="check" className="size-3" />
            Tandai semua dibaca
          </button>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup notifikasi" className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
            <NotificationIcon name="close" />
          </button>
        </header>
        <div role="group" aria-label="Kategori notifikasi" className="mx-auto grid w-full shrink-0 grid-cols-3 gap-1.5 px-3 py-3.5 max-lg:py-2 lg:mx-0 lg:flex lg:w-auto lg:flex-wrap lg:gap-2 lg:px-4">
          {categories.map(({ id, label, total, icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={category === id}
              disabled={isSaving}
              onClick={() => category !== id && onCategoryChange(id)}
              className={`inline-flex min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1 py-1.5 text-xs font-medium disabled:cursor-wait max-lg:text-ui-body lg:gap-1.5 lg:px-3 ${category === id
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'}`}
            >
              {icon && <NotificationIcon name={icon} className="size-3 shrink-0 lg:size-3.5" />}
              <span className="min-w-0 truncate" title={summary ? `${label} (${summary[total]})` : label}>{label}{summary ? ` (${summary[total]})` : ''}</span>
            </button>
          ))}
        </div>
        {actionError && <p role="alert" className="px-4 pb-3 text-xs text-red-700 dark:text-red-300 max-lg:text-ui-body">{actionError}</p>}
        <div ref={listRef} aria-busy={loading} className="min-h-0 overflow-y-auto overscroll-contain">
          {loading && <p role="status" className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400 max-lg:text-ui-body">Memuat notifikasi…</p>}
          {loadError && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs max-lg:text-ui-body">
              <p role="alert">{typeof loadError === 'string' ? loadError : 'Gagal memuat notifikasi.'}</p>
              <button type="button" onClick={onRetry} className="cursor-pointer font-semibold text-blue-700 underline dark:text-blue-300">Coba lagi</button>
            </div>
          )}
          {!loading && !loadError && !items.length && (
            <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400 max-lg:text-ui-body">Belum ada notifikasi.</p>
          )}
          {items.length > 0 && notificationGroups(items, isHistory).map(([label, group]) => (
            <section key={label}>
              <h3 className="px-4 py-3 text-xs font-semibold max-lg:text-ui-subtitle">{label}</h3>
              <ul>
                {group.map((item) => (
                  <NotificationRow key={item.id} item={item} onClick={onItemClick} canOpen={canOpenItem(item)} isSaving={isSaving} />
                ))}
              </ul>
            </section>
          ))}
        </div>
        {!isHistory && (
          <button
            type="button"
            disabled={isSaving}
            onClick={onShowHistory}
            className="flex shrink-0 cursor-pointer items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 disabled:cursor-wait dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 max-lg:py-2 max-lg:text-ui-body"
          >
            Lihat semua notifikasi
            <NotificationIcon name="next" className="size-3.5 text-slate-500 dark:text-slate-400" />
          </button>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
