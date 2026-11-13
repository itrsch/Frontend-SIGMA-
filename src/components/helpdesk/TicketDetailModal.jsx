/**
 * @file TicketDetailModal.jsx
 * @description Modal Detail Tiket Helpdesk, Penugasan PIC, & Riwayat Linimasa
 * Sesuai Desain UI/UX Figma Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { helpdeskService } from '../../services/helpdeskService';
import { CustomSelect } from '../ui/CustomSelect';
import { showSuccessToast, showErrorToast } from '../../utils/toast';

// Format Nilai Sensor: Khusus Boolean diubah menjadi Terdeteksi / Tidak Terdeteksi (Pintu: Terbuka / Tertutup)
const formatSensorConditionValue = (val, sensorName = '', unit = '') => {
  if (val === null || val === undefined) return '-';

  const nameLower = (sensorName || '').toLowerCase();
  const unitLower = (unit || '').toLowerCase();
  const isBoolean =
    unitLower === 'boolean' ||
    unitLower === '' ||
    nameLower.includes('asap') ||
    nameLower.includes('pintu') ||
    nameLower.includes('getaran') ||
    nameLower.includes('bocor') ||
    nameLower.includes('air') ||
    nameLower.includes('gerak');

  if (isBoolean) {
    const valNum = Number(val);
    if (nameLower.includes('pintu')) {
      return valNum === 1 || String(val).toLowerCase() === 'terbuka' || val === true
        ? 'Terbuka'
        : 'Tertutup';
    }
    return valNum === 1 || String(val).toLowerCase() === 'terdeteksi' || val === true
      ? 'Terdeteksi'
      : 'Tidak Terdeteksi';
  }

  // Sensor Suhu / Kelembapan numerik
  return `${val} ${unit || ''}`.trim();
};

export const TicketDetailModal = ({
  isOpen,
  onClose,
  ticketId,
  currentUserRole = 'Super Admin',
  currentUserId,
  onUpdated,
}) => {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [picCandidates, setPicCandidates] = useState([]);
  const [selectedPicId, setSelectedPicId] = useState('');
  const [notes, setNotes] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Muat data detail tiket dan kandidat PIC saat modal dibuka
  useEffect(() => {
    if (!isOpen || !ticketId) return;

    let isMounted = true;
    const loadDetail = async () => {
      setLoading(true);
      try {
        const [ticketRes, picRes] = await Promise.all([
          helpdeskService.getTicketDetail(ticketId),
          helpdeskService.getPICCandidates().catch(() => ({ data: [] })),
        ]);

        if (isMounted) {
          const t = ticketRes.data || ticketRes;
          setTicket(t);
          setPicCandidates(picRes.data || []);
          setSelectedPicId(t.assigned_to || '');
          setNotes(t.notes || '');
          setFeedbackText('');
        }
      } catch (err) {
        showErrorToast(err?.message || 'Gagal memuat detail tiket');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDetail();
    return () => {
      isMounted = false;
    };
  }, [isOpen, ticketId]);

  if (!isOpen) return null;

  const isSuperAdminOrIT = currentUserRole === 'Super Admin' || currentUserRole === 'IT Support';
  const isPICRole = currentUserRole === 'Security' || currentUserRole === 'Engineering';

  // Format tanggal WIB
  const formatDateWIB = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const day = d.getDate();
      const month = months[d.getMonth()];
      const year = d.getFullYear();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      return `${day} ${month} ${year}, ${hh}:${mm}:${ss} WIB`;
    } catch {
      return dateStr;
    }
  };

  // Aksi Penugasan Tiket (Super Admin / IT Support)
  const handleAssign = async () => {
    if (!selectedPicId) {
      showErrorToast('Silakan pilih nama PIC terlebih dahulu');
      return;
    }

    setSubmitting(true);
    try {
      await helpdeskService.assignTicket(ticketId, {
        assigned_to: selectedPicId,
        notes: notes.trim(),
      });
      showSuccessToast('Tiket berhasil ditugaskan kepada PIC');
      if (onUpdated) onUpdated();
      onClose();
    } catch (err) {
      showErrorToast(err?.message || 'Gagal menugaskan tiket');
    } finally {
      setSubmitting(false);
    }
  };

  // Aksi Kerjakan Tiket (PIC Security / Engineering)
  const handleStartWork = async () => {
    setSubmitting(true);
    try {
      await helpdeskService.startWorkingTicket(ticketId);
      showSuccessToast('Status tiket berhasil diubah menjadi Sedang dikerjakan');
      if (onUpdated) onUpdated();
      onClose();
    } catch (err) {
      showErrorToast(err?.message || 'Gagal memproses tiket');
    } finally {
      setSubmitting(false);
    }
  };

  // Aksi Selesaikan Tiket (Super Admin / IT Support)
  const handleResolve = async () => {
    setSubmitting(true);
    try {
      await helpdeskService.resolveTicket(ticketId);
      showSuccessToast('Tiket insiden berhasil diselesaikan dan status alarm telah ditutup');
      if (onUpdated) onUpdated();
      onClose();
    } catch (err) {
      showErrorToast(err?.message || 'Gagal menyelesaikan tiket');
    } finally {
      setSubmitting(false);
    }
  };

  // Aksi Kirim Feedback (PIC)
  const handleSendFeedback = async () => {
    if (!feedbackText.trim()) {
      showErrorToast('Catatan umpan balik wajib diisi');
      return;
    }
    setSubmitting(true);
    try {
      await helpdeskService.submitFeedback(ticketId, {
        feedback: feedbackText.trim(),
      });
      showSuccessToast('Umpan balik penanganan berhasil dikirim');
      if (onUpdated) onUpdated();
      onClose();
    } catch (err) {
      showErrorToast(err?.message || 'Gagal mengirim umpan balik');
    } finally {
      setSubmitting(false);
    }
  };

  const statusNormalized = (ticket?.status || 'Aktif').toLowerCase();
  const isStatusAktif = statusNormalized === 'aktif' || statusNormalized === 'terbuka';
  const isStatusProses = statusNormalized === 'proses' || statusNormalized === 'diproses' || statusNormalized === 'sedang dikerjakan';
  const isStatusSelesai = statusNormalized === 'selesai' || statusNormalized === 'ditutup';

  const severityNormalized = (ticket?.severity || 'Kritis').toLowerCase();
  const isKritis = severityNormalized === 'kritis' || severityNormalized === 'critical';
  const isPeringatan = severityNormalized === 'peringatan' || severityNormalized === 'warning';

  // Linimasa dan Riwayat Tiket Kanonis
  const rawTimeline = ticket?.timeline || [];
  const findHistory = (pattern) =>
    rawTimeline.find((it) => (it.action || '').toLowerCase().includes(pattern));

  const createdHist = findHistory('buat') || findHistory('create');
  const assignedHist = findHistory('tugas') || findHistory('assign');
  const workingHist = findHistory('kerja') || findHistory('proses') || findHistory('tangani');
  const feedbackHist = findHistory('balik') || findHistory('feedback');
  const doneHist = findHistory('selesai') || findHistory('tutup') || findHistory('close');

  // Indikator apakah PIC sudah mengirimkan umpan balik
  const hasFeedbackSubmitted = Boolean(feedbackHist);

  // Desain UI/UX Gambar PIC saat menerima tiket aktif yang sudah ditugaskan
  const isAssignedToCurrent = Boolean(currentUserId && ticket?.assigned_to && currentUserId === ticket.assigned_to);
  const isPICView = isPICRole || (!isSuperAdminOrIT && Boolean(ticket?.assigned_to)) || isAssignedToCurrent;

  // Tampilan aksi PIC (Gambar 1 & Gambar 2) hanya aktif jika tiket belum selesai dan belum ada umpan balik terkirim
  const isPICActionView = isPICView && !hasFeedbackSubmitted && !isStatusSelesai;

  // Catatan penugasan admin untuk ditampilkan secara presisi
  const assignmentNotes =
    assignedHist?.notes ||
    (assignedHist?.description && !assignedHist.description.toLowerCase().startsWith('ditugaskan') ? assignedHist.description : '') ||
    (ticket?.notes && ticket?.notes !== feedbackHist?.description ? ticket?.notes : '') ||
    'Segera ditanganin ya mas, ada di ruang server...';

  // Render Kartu Informasi Tiket
  const renderInformasiTiketCard = () => (
    <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2.5 text-xs h-full">
      <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
        <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        <span>Informasi Tiket</span>
      </div>

      <div className="grid grid-cols-[125px_12px_1fr] items-center gap-y-2.5 text-xs">
        {/* Nama Sensor */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5v6" strokeWidth="1.8" />
          </svg>
          <span>Nama Sensor</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <span className="font-bold text-slate-900 dark:text-white truncate">
          {ticket?.sensor_name || 'Sensor Suhu Ruang Server'}
        </span>

        {/* ID Sensor */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" strokeWidth="1.8" />
            <path strokeLinecap="round" d="M3.6 9h16.8M3.6 15h16.8M12 3a14.3 14.3 0 0 1 0 18M12 3a14.3 14.3 0 0 0 0 18" />
          </svg>
          <span>ID Sensor</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <span className="font-bold text-slate-900 dark:text-white font-mono">
          {ticket?.sensor_code || 'SHU-01'}
        </span>

        {/* Nomor Tiket */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
          <span>Nomor Tiket</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <span className="font-bold text-slate-900 dark:text-white font-mono">
          {ticket?.ticket_number || 'TKT-04'}
        </span>

        {/* Waktu Tiket Dibuat */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Waktu Tiket Dibuat</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <span className="font-bold text-slate-900 dark:text-white leading-tight">
          {(() => {
            const raw = formatDateWIB(ticket?.created_at);
            if (raw && raw.includes(', ')) {
              const [dPart, tPart] = raw.split(', ');
              return (
                <>
                  <span className="block">{dPart},</span>
                  <span className="block font-mono text-[11px] font-semibold">{tPart}</span>
                </>
              );
            }
            return raw;
          })()}
        </span>

        {/* Nilai Sensor */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span>Nilai Sensor</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <span className="font-bold text-slate-900 dark:text-white">
          {formatSensorConditionValue(ticket?.sensor_value, ticket?.sensor_name, ticket?.unit)}
        </span>
      </div>
    </div>
  );

  // Render Kartu Status & Kondisi
  const renderStatusKondisiCard = () => (
    <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2.5 text-xs">
      <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
        <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span>Status & Kondisi</span>
      </div>

      <div className="grid grid-cols-[125px_12px_1fr] items-center gap-y-2.5 text-xs">
        {/* Status Tiket */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
          <span>Status Tiket</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <div>
          <span className={`px-3 py-0.5 rounded-full text-xs font-semibold inline-block border ${
            isStatusAktif
              ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
              : isStatusProses
              ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800'
              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
          }`}>
            {isStatusAktif ? 'Aktif' : isStatusProses ? (isPICActionView ? 'Proses' : 'Diproses') : 'Selesai'}
          </span>
        </div>

        {/* Kondisi */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>Kondisi</span>
        </div>
        <span className="text-slate-400 font-bold">:</span>
        <div>
          <span className={`px-3 py-0.5 rounded-full text-xs font-semibold inline-block border ${
            isKritis
              ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800'
              : isPeringatan
              ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800'
              : 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
          }`}>
            {ticket?.severity || 'Kritis'}
          </span>
        </div>
      </div>
    </div>
  );

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl p-5 sm:p-6 text-slate-900 dark:text-slate-100 max-h-[92vh] overflow-y-auto custom-scrollbar space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal: Judul Tiket menggunakan Nomor Tiket */}
        <div className="flex items-start justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/50">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight font-mono">
                {ticket?.ticket_number || 'TKT-04'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {ticket?.description || 'Suhu pada ruang server mencapai 30 °C'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <svg className="animate-spin h-7 w-7 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-xs font-medium">Memuat detail tiket...</span>
          </div>
        ) : isPICView ? (
          /* ========================================================================= */
          /* TAMPILAN PIC (SECURITY / ENGINEERING) SESUAI GAMBAR 1 & GAMBAR 2          */
          /* ========================================================================= */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {/* Kolom Kiri: Informasi Tiket */}
              <div>
                {renderInformasiTiketCard()}
              </div>

              {/* Kolom Kanan: Status & Kondisi + Penugasan */}
              <div className="space-y-3.5 flex flex-col justify-between">
                {renderStatusKondisiCard()}

                {/* Penugasan (Tanpa Asterisk Merah, Plain Text PIC) */}
                <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>Penugasan</span>
                  </div>

                  <div className="grid grid-cols-[125px_12px_1fr] items-center gap-y-2.5 text-xs">
                    {/* Pelapor */}
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Pelapor</span>
                    </div>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {ticket?.assigned_by || 'Agung Sunaryo'}
                    </span>

                    {/* PIC */}
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 0118 0v4a3 3 0 01-3 3h-2a1 1 0 01-1-1v-4a1 1 0 011-1h3.9A7.002 7.002 0 005.1 13H8a1 1 0 011 1v4a1 1 0 01-1 1H6a3 3 0 01-3-3v-4z" />
                      </svg>
                      <span>PIC</span>
                    </div>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {ticket?.pic_name || 'Suhartono'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Baris Tengah: Catatan (Read-Only) */}
            <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Catatan</span>
              </div>
              <div className="w-full p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 min-h-[64px]">
                {assignmentNotes}
              </div>
            </div>

            {/* Baris Ketiga (Gambar 2): Umpan Balik * (HANYA tampil saat status Proses atau Selesai) */}
            {(isStatusProses || isStatusSelesai) && (
              <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                  <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Umpan Balik</span>
                  <span className="text-rose-500 font-bold ml-1">*</span>
                </div>
                <textarea
                  value={hasFeedbackSubmitted ? (feedbackHist?.description || feedbackHist?.notes || feedbackText) : feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Masukkan pesan..."
                  rows={3}
                  disabled={submitting || isStatusSelesai || hasFeedbackSubmitted}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 disabled:opacity-75 disabled:bg-slate-50/80 dark:disabled:bg-slate-800/40 disabled:cursor-not-allowed transition-colors resize-none shadow-2xs"
                />
              </div>
            )}

            {/* Footer Tombol Aksi PIC */}
            <div className="flex items-center justify-end gap-3 pt-1">
              {/* Gambar 1: Tombol Kerjakan saat status Aktif */}
              {isStatusAktif && (
                <button
                  type="button"
                  onClick={handleStartWork}
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 11 12 14 22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                  <span>{submitting ? 'Memproses...' : 'Kerjakan'}</span>
                </button>
              )}

              {/* Gambar 2: Tombol Perbarui saat status Proses DAN belum mengirim umpan balik */}
              {isStatusProses && !hasFeedbackSubmitted && (
                <button
                  type="button"
                  onClick={handleSendFeedback}
                  disabled={submitting || !feedbackText.trim()}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 11 12 14 22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                  <span>{submitting ? 'Menyimpan...' : 'Perbarui'}</span>
                </button>
              )}
            </div>
          </>
        ) : (
          /* ========================================================================= */
          /* TAMPILAN STANDAR (SUPER ADMIN / IT SUPPORT / DIPROSES / SELESAI)           */
          /* ========================================================================= */
          <>
            {/* Grid 2 Kolom: Informasi Kiri & Riwayat Kanan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {/* KOLOM KIRI: 3 Card Bertumpuk */}
              <div className="space-y-3.5">
                {/* 1. Informasi Tiket */}
                {renderInformasiTiketCard()}

                {/* 2. Status & Kondisi */}
                {renderStatusKondisiCard()}

                {/* 3. Penugasan * (Jika sudah ditugaskan, pilihan PIC terkunci fix) */}
                <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>Penugasan <span className="text-rose-500 font-bold">*</span></span>
                  </div>

                  <div className="grid grid-cols-[125px_12px_1fr] items-center gap-y-2.5 text-xs">
                    {/* Pelapor */}
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Pelapor</span>
                    </div>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {ticket?.assigned_by || 'Agung Sunaryo'}
                    </span>

                    {/* PIC: Terkunci (disabled) jika tiket sudah ditugaskan */}
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 0118 0v4a3 3 0 01-3 3h-2a1 1 0 01-1-1v-4a1 1 0 011-1h3.9A7.002 7.002 0 005.1 13H8a1 1 0 011 1v4a1 1 0 01-1 1H6a3 3 0 01-3-3v-4z" />
                      </svg>
                      <span>PIC</span>
                    </div>
                    <span className="text-slate-400 font-bold">:</span>
                    <div>
                      {isSuperAdminOrIT && !ticket?.assigned_to && !isStatusSelesai ? (
                        <div className="w-[185px] min-w-[185px] max-w-[185px] shrink-0">
                          <CustomSelect
                            value={selectedPicId}
                            onChange={(val) => setSelectedPicId(val)}
                            options={picCandidates.map((pic) => ({
                              value: pic.id,
                              label: pic.name,
                            }))}
                            placeholder="Pilih nama PIC"
                            searchable={true}
                            searchPlaceholder="Cari nama.."
                            size="sm"
                            menuWidth="w-[200px]"
                          />
                        </div>
                      ) : (
                        /* Dropdown Terkunci Sesuai Gambar 2 */
                        <div className="w-[185px] min-w-[185px] max-w-[185px] shrink-0">
                          <CustomSelect
                            value={ticket?.assigned_to || selectedPicId || 'pic-assigned'}
                            disabled={true}
                            options={[
                              {
                                value: ticket?.assigned_to || selectedPicId || 'pic-assigned',
                                label: ticket?.pic_name || 'Suhartono',
                              },
                            ]}
                            placeholder="Pilih nama PIC"
                            size="sm"
                            menuWidth="w-[200px]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: Riwayat Tiket Sesuai Desain UI/UX Lengkap */}
              <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-3.5 text-xs h-fit">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-2">
                  <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Riwayat Tiket</span>
                </div>

                {/* Timeline Entries */}
                <div className="relative pl-5 space-y-4">
                  {(() => {
                    const items = [];

                    // 1. TAHAP: Tiket dibuat (Wajib pertama pada linimasa)
                    items.push({
                      action: 'Tiket dibuat',
                      description: createdHist?.description || 'Tiket insiden dibuat dengan status Aktif',
                      created_at: createdHist?.created_at || ticket?.created_at,
                      status: 'Aktif',
                    });

                    // 2. TAHAP: Penugasan (Hanya jika tiket sudah ditugaskan)
                    const isAssigned = Boolean(ticket?.assigned_to || ticket?.pic_name || assignedHist);
                    if (isAssigned) {
                      items.push({
                        action: 'Penugasan',
                        description: assignedHist?.notes || assignedHist?.description || ticket?.notes || 'Segera ditanganin ya mas, ada di ruang server...',
                        created_at: assignedHist?.created_at || ticket?.assigned_at || ticket?.created_at,
                        pic_name: assignedHist?.pic_name || ticket?.pic_name || 'Suhartono',
                        status: 'Aktif',
                      });
                    }

                    // 3. TAHAP: Sedang dikerjakan (Hanya tampil jika tiket dalam status Diproses atau Selesai)
                    if (isStatusProses || isStatusSelesai || workingHist) {
                      items.push({
                        action: 'Sedang dikerjakan',
                        description: workingHist?.description || 'Insiden sedang ditangani',
                        created_at: workingHist?.created_at || ticket?.handled_at || ticket?.assigned_at || ticket?.created_at,
                        status: 'Diproses',
                      });
                    }

                    // 4. TAHAP: Umpan balik (HANYA tampil jika PIC sudah mengirimkan umpan balik atau tiket telah Selesai)
                    if (feedbackHist || (isStatusSelesai && ticket?.notes)) {
                      items.push({
                        action: 'Umpan balik',
                        description: feedbackHist?.description || feedbackHist?.notes || '“Baik pakk...”',
                        created_at: feedbackHist?.created_at || ticket?.handled_at || ticket?.created_at,
                        status: 'Diproses',
                      });
                    }

                    // 5. TAHAP: Selesai (HANYA tampil jika tiket berstatus Selesai, dan ini tahapan TERAKHIR mutlak)
                    if (isStatusSelesai || doneHist) {
                      items.push({
                        action: 'Selesai',
                        description: doneHist?.description || 'Tiket telah selesai ditangani',
                        created_at: doneHist?.created_at || ticket?.closed_at || ticket?.handled_at || ticket?.created_at,
                        status: 'Selesai',
                      });
                    }

                    return items.map((item, idx) => {
                      const isLatest = idx === items.length - 1;
                      const hasNext = idx < items.length - 1;
                      const act = (item.action || '').toLowerCase();
                      const isCreated = act.includes('dibuat');
                      const isAssigned = act.includes('tugas') || act.includes('penugasan');
                      const isWorking = act.includes('kerja') || act.includes('proses');
                      const isFeedback = act.includes('balik') || act.includes('feedback');
                      const isDone = act.includes('selesai') || act.includes('tutup');

                      return (
                        <div key={item.id || idx} className="relative group pb-4 last:pb-1">
                          {/* Garis vertikal penghubung titik */}
                          {hasNext && (
                            <div className="absolute -left-[14px] top-3.5 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700/80" />
                          )}
                          {items.length === 1 && isCreated && (
                            <div className="absolute -left-[14px] top-3.5 h-10 w-0.5 bg-slate-200 dark:bg-slate-700/80" />
                          )}
                          {isLatest && isDone && (
                            <div className="absolute -left-[14px] top-3.5 h-10 w-0.5 bg-slate-200 dark:bg-slate-700/80" />
                          )}

                          {/* Bullet Dot (Biru untuk tahap terbaru/aktif, Abu-abu untuk tahap sebelumnya) */}
                          <div
                            className={`absolute -left-[20px] top-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 ${
                              isLatest ? 'bg-blue-600' : 'bg-slate-400'
                            }`}
                          />

                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white leading-tight">
                                {isDone ? 'Selesai' : isFeedback ? 'Umpan balik' : item.action || 'Perubahan Tiket'}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                                {isFeedback
                                  ? (String(item.description).startsWith('“') || String(item.description).startsWith('"')
                                      ? item.description
                                      : `“${item.description}”`)
                                  : item.description}
                              </p>
                            </div>
                            <span className="text-[10px] text-slate-400 shrink-0 font-normal">
                              {formatDateWIB(item.created_at)}
                            </span>
                          </div>

                          {/* 1. Badge Tiket Dibuat: [Aktif] */}
                          {isCreated && (
                            <span className="mt-2 inline-block px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs font-semibold dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800">
                              Aktif
                            </span>
                          )}

                          {/* 2. Badge Penugasan: [👤 Nama PIC] */}
                          {isAssigned && (
                            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 text-xs font-semibold">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>{item.pic_name || ticket?.pic_name || 'Suhartono'}</span>
                            </div>
                          )}

                          {/* 3. Badge Sedang Dikerjakan: [Diproses] */}
                          {isWorking && (
                            <span className="mt-2 inline-block px-3 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200 text-xs font-semibold dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800">
                              Diproses
                            </span>
                          )}

                          {/* 4. Umpan Balik: Tanpa badge */}

                          {/* 5. Badge Selesai: [Selesai] Abu-Abu */}
                          {isDone && (
                            <span className="mt-2 inline-block px-3 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
                              Selesai
                            </span>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>

            {/* BARIS BAWAH: Catatan Penugasan */}
            <div className="p-4 rounded-2xl bg-[#f0f5fc] dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Catatan (opsional)</span>
              </div>
              <textarea
                value={ticket?.assigned_to ? assignmentNotes : notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Masukkan pesan..."
                rows={2}
                disabled={submitting || Boolean(ticket?.assigned_to) || isStatusSelesai}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 disabled:opacity-75 disabled:bg-slate-50/80 dark:disabled:bg-slate-800/40 disabled:cursor-not-allowed transition-colors resize-none shadow-2xs"
              />
            </div>

            {/* FOOTER TOMBOL AKSI (Hanya tampil untuk Super Admin / IT Support yang perlu melakukan aksi; untuk PIC atau tiket selesai tampilan terkunci tanpa tombol) */}
            {isSuperAdminOrIT && ((isStatusAktif && !ticket?.assigned_to) || isStatusProses) && (
              <div className="flex items-center justify-end gap-3 pt-1">
                {/* Aksi Super Admin & IT Support: Tugaskan (HANYA tampil jika BELUM ditugaskan) */}
                {isStatusAktif && !ticket?.assigned_to && (
                  <button
                    type="button"
                    onClick={handleAssign}
                    disabled={submitting || !selectedPicId}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 11 12 14 22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                    <span>{submitting ? 'Menugaskan...' : 'Tugaskan'}</span>
                  </button>
                )}

                {/* Aksi Super Admin & IT Support: Selesaikan Tiket Sesuai Gambar 2 (Tombol Biru: Selesai) */}
                {isStatusProses && (
                  <button
                    type="button"
                    onClick={handleResolve}
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 11 12 14 22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                    <span>{submitting ? 'Menyelesaikan...' : 'Selesai'}</span>
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

export default TicketDetailModal;
