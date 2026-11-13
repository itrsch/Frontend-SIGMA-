/**
 * @file NotificationDrawer.jsx
 * @description Panel Notifikasi Slide-Over Kanan (Full Layar Vertikal)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * FITUR:
 * 1. Slide-over dari kanan menutupi ~20% layar desktop dan responsif 100% di ponsel.
 * 2. Filter Lengkap:
 *    - Pencarian teks (judul notifikasi / sensor / isi pesan)
 *    - Filter Tingkat Keparahan (Semua, Kritis, Peringatan, Info)
 *    - Filter Status Baca (Semua vs Belum Dibaca)
 * 3. Aksi Interaktif:
 *    - Klik notifikasi -> menandai sudah dibaca & navigasi langsung ke sensor yang dituju di halaman sensor
 *    - Tandai Semua Sudah Dibaca
 *    - Bebas emoji dan bersumber langsung dari data riil alarm backend
 *    - Tutup via tombol X, overlay backdrop, atau tombol Esc keyboard.
 */

import { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';

// Helper penghapus emoji demi pesan yang bersih dan formal
const stripEmojis = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const NotificationDrawer = ({
  isOpen,
  onClose,
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
}) => {
  const navigate = useNavigate();

  // State Filter & Pencarian
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL'); // 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'UNREAD'

  // Tutup panel jika tombol 'Escape' ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Kunci scroll halaman utama ketika drawer terbuka di perangkat seluler
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [isOpen]);

  // Hitung jumlah notifikasi belum dibaca
  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  // Filter notifikasi sesuai pencarian, tingkat keparahan, dan status baca
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // 1. Filter Status Baca
      if (statusFilter === 'UNREAD' && !item.unread) {
        return false;
      }

      // 2. Filter Tingkat Keparahan
      if (severityFilter !== 'ALL') {
        const itemType = (item.type || 'INFO').toUpperCase();
        if (severityFilter === 'CRITICAL' && !['CRITICAL', 'DANGER', 'ERROR'].includes(itemType)) {
          return false;
        }
        if (severityFilter === 'WARNING' && !['WARNING', 'HIGH', 'PERINGATAN'].includes(itemType)) {
          return false;
        }
        if (severityFilter === 'INFO' && !['INFO', 'NORMAL', 'RESOLVED'].includes(itemType)) {
          return false;
        }
      }

      // 3. Filter Pencarian Teks
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (item.title || '').toLowerCase().includes(q);
        const descMatch = (item.desc || '').toLowerCase().includes(q);
        const sensorMatch = (item.sensorName || item.sensorCode || '').toLowerCase().includes(q);
        return titleMatch || descMatch || sensorMatch;
      }

      return true;
    });
  }, [notifications, searchQuery, severityFilter, statusFilter]);

  // Handler saat item notifikasi diklik -> Navigasi langsung ke sensor yang dituju
  const handleItemClick = (item) => {
    if (onMarkAsRead) {
      onMarkAsRead(item.id);
    }
    onClose();

    const targetCode = item.sensorCode || item.sensorName;
    if (targetCode) {
      navigate(`/sensors?sensor=${encodeURIComponent(targetCode)}`, {
        state: { targetSensor: targetCode, openDetail: true },
      });
    } else if (item.targetUrl) {
      navigate(item.targetUrl);
    } else {
      navigate('/sensors');
    }
  };

  // Helper badge tingkat keparahan
  const getSeverityBadge = (type) => {
    const t = (type || 'INFO').toUpperCase();
    if (['CRITICAL', 'DANGER', 'ERROR'].includes(t)) {
      return {
        label: 'Kritis',
        bg: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
        icon: (
          <svg className="w-3.5 h-3.5 text-red-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        ),
      };
    }
    if (['WARNING', 'HIGH', 'PERINGATAN'].includes(t)) {
      return {
        label: 'Peringatan',
        bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
        icon: (
          <svg className="w-3.5 h-3.5 text-amber-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ),
      };
    }
    return {
      label: 'Informasi',
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      icon: (
        <svg className="w-3.5 h-3.5 text-blue-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
      ),
    };
  };

  if (!isOpen) return null;

  const drawerContent = (
    <div className="fixed inset-0 z-[9999] flex justify-end">
      {/* 1. Backdrop Overlay Gelap di sisi kiri */}
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 2. Slide-Over Panel Kanan (Menutupi ~20% layar desktop dan 100% responsif di ponsel) */}
      <aside
        className="relative z-10 h-screen w-full sm:w-[360px] lg:w-[20vw] lg:min-w-[340px] max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transform transition-transform duration-300 ease-out animate-in slide-in-from-right"
        role="dialog"
        aria-modal="true"
        aria-label="Panel Notifikasi Sistem"
      >
        {/* HEADER PANEL */}
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/70 dark:bg-slate-900/70 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                Notifikasi Sistem
              </h2>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Peringatan sensor langsung dari server
              </p>
            </div>
            {unreadCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white shadow-2xs">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Tombol Tutup Panel */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Tutup Panel Notifikasi"
              title="Tutup (Esc)"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* BILAH FILTER & PENCARIAN LENGKAP */}
        <div className="p-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 space-y-2.5 shrink-0">
          {/* 1. Input Pencarian Teks */}
          <div className="relative">
            <svg
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari notifikasi / sensor..."
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded cursor-pointer"
                title="Hapus pencarian"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* 2. Filter Status Baca (Tab: Semua vs Belum Dibaca) */}
          <div className="flex items-center gap-1.5">
            <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[11px] font-medium w-full">
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className={`flex-1 py-1 rounded-md text-center transition-all cursor-pointer ${
                  statusFilter === 'ALL'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Semua ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('UNREAD')}
                className={`flex-1 py-1 rounded-md text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  statusFilter === 'UNREAD'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Belum Dibaca</span>
                {unreadCount > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block" />
                )}
              </button>
            </div>
          </div>

          {/* 3. Filter Tingkat Keparahan (Severity Chips) */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
            <button
              type="button"
              onClick={() => setSeverityFilter('ALL')}
              className={`px-2 py-1 rounded-md border font-medium whitespace-nowrap transition-all cursor-pointer ${
                severityFilter === 'ALL'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-transparent shadow-2xs'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Semua Level
            </button>
            <button
              type="button"
              onClick={() => setSeverityFilter('CRITICAL')}
              className={`px-2 py-1 rounded-md border font-medium whitespace-nowrap transition-all cursor-pointer ${
                severityFilter === 'CRITICAL'
                  ? 'bg-red-600 text-white border-transparent shadow-2xs'
                  : 'bg-red-500/5 text-red-600 dark:text-red-400 border-red-500/20 hover:bg-red-500/10'
              }`}
            >
              Kritis
            </button>
            <button
              type="button"
              onClick={() => setSeverityFilter('WARNING')}
              className={`px-2 py-1 rounded-md border font-medium whitespace-nowrap transition-all cursor-pointer ${
                severityFilter === 'WARNING'
                  ? 'bg-amber-500 text-white border-transparent shadow-2xs'
                  : 'bg-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/10'
              }`}
            >
              Peringatan
            </button>
            <button
              type="button"
              onClick={() => setSeverityFilter('INFO')}
              className={`px-2 py-1 rounded-md border font-medium whitespace-nowrap transition-all cursor-pointer ${
                severityFilter === 'INFO'
                  ? 'bg-blue-600 text-white border-transparent shadow-2xs'
                  : 'bg-blue-500/5 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/10'
              }`}
            >
              Info
            </button>
          </div>
        </div>

        {/* DAFTAR NOTIFIKASI SCROLLABLE */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 p-2 sm:p-2.5 space-y-1.5">
          {filteredNotifications.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center px-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tidak ada notifikasi
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {searchQuery || severityFilter !== 'ALL' || statusFilter !== 'ALL'
                  ? 'Tidak ada peringatan yang cocok dengan filter.'
                  : 'Seluruh sensor terpantau normal tanpa ada peringatan aktif saat ini.'}
              </p>
              {(searchQuery || severityFilter !== 'ALL' || statusFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSeverityFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                  className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              )}
            </div>
          ) : (
            filteredNotifications.map((item) => {
              const badgeInfo = getSeverityBadge(item.type);
              const cleanTitle = stripEmojis(item.title);
              const cleanDesc = stripEmojis(item.desc);

              return (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`group relative p-3 rounded-xl transition-all cursor-pointer border ${
                    item.unread
                      ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900/40 shadow-2xs'
                      : 'bg-white dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleItemClick(item);
                    }
                  }}
                  title="Klik untuk membuka sensor ini di halaman pengaturan sensor"
                >
                  {/* Indikator titik belum dibaca */}
                  {item.unread && (
                    <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-blue-500/20 animate-pulse" />
                  )}

                  <div className="flex items-start gap-2.5">
                    {/* Icon Severity */}
                    <div className="mt-0.5 shrink-0">
                      {badgeInfo.icon}
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      {/* Judul & Arah Target */}
                      <div className="flex items-baseline justify-between gap-1 mb-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                          {cleanTitle}
                        </span>
                      </div>

                      {/* Deskripsi */}
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-2 line-clamp-3">
                        {cleanDesc}
                      </p>

                      {/* Meta Footer: Badge Level, Target Sensor & Waktu */}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/60 text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${badgeInfo.bg}`}>
                            {badgeInfo.label}
                          </span>
                          {item.sensorCode && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[9px] font-mono font-medium">
                              {item.sensorCode}
                            </span>
                          )}
                        </div>

                        <span className="text-slate-400 dark:text-slate-500 font-mono">
                          {item.time}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER PANEL (Hanya tombol Tandai Semua Sudah Dibaca jika ada pesan unread) */}
        {unreadCount > 0 && onMarkAllAsRead && (
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 shrink-0">
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="w-full py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-colors shadow-2xs cursor-pointer"
            >
              Tandai Semua Sudah Dibaca
            </button>
          </div>
        )}
      </aside>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(drawerContent, document.body)
    : drawerContent;
};
