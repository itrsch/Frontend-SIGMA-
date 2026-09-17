/**
 * @file TicketSummaryCard.jsx
 * @description Panel Ringkasan Incident Ticket & Pemenuhan SLA (Helpdesk Incident)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menampilkan statistik insiden aktif (Open), insiden kritis (Critical),
 * serta persentase kepatuhan Service Level Agreement (SLA).
 */

export const TicketSummaryCard = () => {
  return (
    <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      <div>
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Ringkasan Tiket Insiden & SLA
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Open Tickets */}
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-slate-800/60 border border-blue-100 dark:border-slate-700/60 text-center">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Tiket Aktif (Open)</span>
            <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">2</span>
            <span className="text-[10px] text-slate-400 block">Penanganan Lanjutan</span>
          </div>

          {/* Critical Incidents */}
          <div className="p-3 rounded-lg bg-red-50 dark:bg-slate-800/60 border border-red-100 dark:border-slate-700/60 text-center">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Tiket Kritis</span>
            <span className="text-2xl font-extrabold text-red-600 dark:text-red-400">0</span>
            <span className="text-[10px] text-slate-400 block">Perlu Eskalasi</span>
          </div>

          {/* SLA Performance */}
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700/60 text-center">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Kepatuhan SLA</span>
            <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">98.5%</span>
            <span className="text-[10px] text-slate-400 block">Target: ≥ 95.0%</span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs flex items-center justify-between text-slate-500 dark:text-slate-400">
        <span>Rata-rata Waktu Pemulihan (MTTR)</span>
        <span className="font-bold text-slate-800 dark:text-slate-200">14 Menit</span>
      </div>
    </div>
  );
};
