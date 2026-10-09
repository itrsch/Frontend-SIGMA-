/**
 * @file TicketSummaryCard.jsx
 * @description Panel Ringkasan Incident Ticket & Pemenuhan SLA (Helpdesk Incident)
 */

import { Badge } from '../ui/Badge';

export const TicketSummaryCard = () => {
  const activeTickets = [
    {
      id: 'HD-2026-089',
      title: 'Peringatan Suhu Ruangan > 24°C',
      status: 'In Progress',
      priority: 'HIGH',
      assignee: 'IT Support',
      time: '15 Menit lalu',
    },
    {
      id: 'HD-2026-084',
      title: 'Pemeriksaan Sensor Pintu Terbuka',
      status: 'Pending',
      priority: 'NORMAL',
      assignee: 'Security / IT',
      time: '1 Jam lalu',
    },
  ];

  return (
    <div className="h-full p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        {/* Header Title */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Ringkasan Tiket Insiden
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Melihat laporan masalah yang sedang ditangani oleh petugas.
          </p>
        </div>

        {/* 3 Main Stat Cards */}
        <div className="grid grid-cols-3 gap-2">
          {/* Open Tickets */}
          <div className="p-2 rounded-lg bg-blue-50/70 dark:bg-slate-800/60 border border-blue-100 dark:border-slate-700/60 text-center">
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-medium">Tiket Aktif</span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400 my-0.5 block">2</span>
            <span className="text-[8.5px] text-slate-400 block">Open Ticket</span>
          </div>

          {/* Critical Incidents */}
          <div className="p-2 rounded-lg bg-red-50/70 dark:bg-slate-800/60 border border-red-100 dark:border-slate-700/60 text-center">
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-medium">Tiket Kritis</span>
            <span className="text-sm font-bold text-red-600 dark:text-red-400 my-0.5 block">0</span>
            <span className="text-[8.5px] text-slate-400 block">Kondisi Aman</span>
          </div>

          {/* SLA Performance */}
          <div className="p-2 rounded-lg bg-emerald-50/70 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700/60 text-center">
            <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block font-medium">Penyelesaian Sesuai Target</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 my-0.5 block">98.5%</span>
            {/* <span className="text-[8.5px] text-slate-400 block">Target: ≥ 95.0%</span> */}
          </div>
        </div>

        {/* List Tiket Insiden Aktif */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            <span>Tiket yang Sedang Ditangani ({activeTickets.length})</span>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400">Terbaru</span>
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
                  <span>ID: <strong className="font-mono text-slate-700 dark:text-slate-300">{ticket.id}</strong> • {ticket.assignee}</span>
                  <span className="text-slate-400">{ticket.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>


      </div>

      {/* Footer Metrics */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between text-slate-500 dark:text-slate-400">
        <span>Rata-rata Waktu Penyelesaian</span>
        <span className="font-bold text-slate-800 dark:text-slate-200">14 Menit</span>
      </div>
    </div>
  );
};
