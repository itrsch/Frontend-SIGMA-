
import { useState } from 'react';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { useNavigate } from 'react-router-dom';
import { helpdeskService } from '../../services/helpdeskService';
import { getSensorIcon } from '../../utils/sensorIcon';

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const formatWIB = (dateStr) => {
  if (!dateStr) return { date: '-', time: '' };
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return { date: String(dateStr), time: '' };
    const day = d.getDate();
    const month = MONTHS_ID[d.getMonth()];
    const year = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return {
      date: `${day} ${month} ${year},`,
      time: `${hh}:${mm}:${ss} WIB`,
    };
  } catch {
    return { date: String(dateStr), time: '' };
  }
};

const getTicketStatusMeta = (rawStatus) => {
  const statusStr = String(rawStatus || 'Aktif').toLowerCase();
  if (statusStr === 'aktif' || statusStr === 'terbuka' || statusStr === 'open') {
    return {
      label: 'Aktif',
      className:
        'bg-emerald-50 text-emerald-600 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800',
    };
  }
  if (statusStr === 'proses' || statusStr === 'diproses' || statusStr === 'sedang dikerjakan') {
    return {
      label: 'Proses',
      className:
        'bg-amber-50 text-amber-600 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800',
    };
  }
  return {
    label: 'Selesai',
    className:
      'bg-slate-100 text-slate-500 border-slate-200/80 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  };
};

export const AlarmLogTable = ({ limit = 5, onInitialLoad }) => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);

  useAutoRefresh(async (signal) => {
    try {
      const res = await helpdeskService.getTickets({ limit }, signal);
      if (signal.aborted) return;
      const rows = Array.isArray(res?.data) ? res.data : [];
      setTickets(rows.slice(0, limit));
    } catch (error) {
      if (signal.aborted) return;
      console.warn('Server belum dapat memberikan riwayat alarm terakhir.', error);
      setTickets([]);
    } finally {
      if (!signal.aborted) onInitialLoad?.(false);
    }
  }, 10_000);

  const displayedTickets = limit ? tickets.slice(0, limit) : tickets;

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            Riwayat Alarm Terakhir
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Dibatasi {limit} catatan peristiwa alarm terbaru di ruang server.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/helpdesk')}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 inline-flex items-center gap-1 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <span>Lihat Selengkapnya</span>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="table-header">
            <tr>
              <th scope="col" className="px-4 text-center whitespace-nowrap w-14">NO</th>
              <th scope="col" className="px-4 whitespace-nowrap min-w-[200px]">SENSOR</th>
              <th scope="col" className="px-4 whitespace-nowrap">SENSOR ID</th>
              <th scope="col" className="px-4 whitespace-nowrap">NOMOR TIKET</th>
              <th scope="col" className="px-4 whitespace-nowrap">WAKTU TIKET DIBUAT</th>
              <th scope="col" className="px-4 text-center whitespace-nowrap">STATUS TIKET</th>
              <th scope="col" className="px-4 min-w-[240px]">KETERANGAN</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {displayedTickets.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-10 text-center text-slate-500 dark:text-slate-400 font-medium text-xs">
                  Belum ada catatan peristiwa alarm terbaru. Semua kondisi ruang server dalam keadaan normal.
                </td>
              </tr>
            ) : (
              displayedTickets.map((ticket, idx) => {
                const wt = formatWIB(ticket.created_at || ticket.triggered_at || ticket.timestamp);
                const statusMeta = getTicketStatusMeta(ticket.status);

                return (
                  <tr
                    key={ticket.id || ticket.ticket_number || idx}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors align-middle"
                  >
                    <td className="py-3.5 px-4 text-center text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100/80 dark:border-blue-900/40">
                          {getSensorIcon(ticket.sensor_name, ticket.sensor_code)}
                        </div>
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                          {ticket.sensor_name || 'Sensor Ruang Server'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-600 dark:text-slate-300">
                      {ticket.sensor_code || '-'}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-600 dark:text-slate-300">
                      {ticket.ticket_number || '-'}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap leading-snug text-xs text-slate-600 dark:text-slate-300">
                      <span className="block">{wt.date}</span>
                      {wt.time && (
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {wt.time}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`px-3.5 py-1 rounded-full text-[11px] font-semibold inline-block border ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-sm">
                      <span className="line-clamp-2" title={ticket.description || '-'}>
                        {ticket.description || '-'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
