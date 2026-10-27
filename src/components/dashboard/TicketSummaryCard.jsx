/**
 * @file TicketSummaryCard.jsx
 * @description Panel Ringkasan Penanganan Kendala (Tiket Helpdesk)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):
 * Menampilkan ringkasan tiket kendala yang sedang dalam penanganan oleh tim teknis,
 * jumlah tiket aktif, tiket yang butuh perhatian segera, serta tingkat ketepatan penanganan.
 */

import { Badge } from '../ui/Badge';

export const TicketSummaryCard = () => {
  const activeTickets = [
    {
      id: 'HD-2026-089',
      title: 'Pemeriksaan Suhu Ruangan > 24°C',
      status: 'In Progress',
      priority: 'HIGH',
      assignee: 'IT Support',
      time: '15 Menit lalu',
    },
    {
      id: 'HD-2026-084',
      title: 'Pemeriksaan Sensor Pintu Ruang Server',
      status: 'Pending',
      priority: 'NORMAL',
      assignee: 'Security / IT',
      time: '1 Jam lalu',
    },
  ];

  return (
    <div className="h-full p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        {/* Header Judul Panel */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Penanganan Kendala (Tiket Bantuan)
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Melihat laporan masalah yang sedang ditangani oleh petugas teknis.
          </p>
        </div>

        {/* 3 Kotak Angka Ringkasan */}
        <div className="grid grid-cols-3 gap-2">
          {/* Tiket Aktif */}
          <div className="p-2 rounded-lg bg-blue-50/70 dark:bg-slate-800/60 border border-blue-100 dark:border-slate-700/60 text-center">
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-medium">Sedang Ditangani</span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400 my-0.5 block">2</span>
            <span className="text-[8.5px] text-slate-400 block">Tiket Aktif</span>
          </div>

          {/* Tiket Kritis */}
          <div className="p-2 rounded-lg bg-red-50/70 dark:bg-slate-800/60 border border-red-100 dark:border-slate-700/60 text-center">
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-medium">Butuh Segera</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 my-0.5 block">0</span>
            <span className="text-[8.5px] text-slate-400 block">Kondisi Aman</span>
          </div>

          {/* Tingkat Ketepatan Penyelesaian */}
          <div className="p-2 rounded-lg bg-emerald-50/70 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700/60 text-center">
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-medium">Ketepatan Waktu</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 my-0.5 block">98.5%</span>
            <span className="text-[8.5px] text-slate-400 block">Sangat Baik</span>
          </div>
        </div>

        {/* Daftar Kendala yang Sedang Ditangani */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            <span>Daftar Tindakan ({activeTickets.length})</span>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400">Paling Baru</span>
          </div>

          <div className="space-y-2">
            {activeTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col justify-between space-y-1.5 transition-colors hover:border-indigo-300 dark:hover:border-indigo-700"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate pr-2">
                    {ticket.title}
                  </span>
                  <Badge status={ticket.status}>
                    {ticket.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>No: <strong className="font-mono text-slate-700 dark:text-slate-300">{ticket.id}</strong> • Petugas: {ticket.assignee}</span>
                  <span className="text-slate-400">{ticket.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bagian Bawah: Catatan Waktu Respons */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between text-slate-500 dark:text-slate-400">
        <span>Rata-rata Waktu Penanganan</span>
        <span className="font-bold font-mono text-slate-800 dark:text-slate-200">12 Menit</span>
      </div>
    </div>
  );
};
