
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
      label: 'Diproses',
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

export const AlarmLogTable = ({ limit = 5, assignedOnly = false, onInitialLoad }) => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loadError, setLoadError] = useState(false);

  useAutoRefresh(async (signal) => {
    try {
      const params = assignedOnly ? { limit, assigned_to: 'me' } : { limit };
      const res = await helpdeskService.getTickets(params, signal);
      if (signal.aborted) return;
      const rows = Array.isArray(res?.data) ? res.data : [];
      setTickets(rows.slice(0, limit));
      setLoadError(false);
    } catch (error) {
      if (signal.aborted) return;
      console.warn('Server belum dapat memberikan riwayat alarm terakhir.', error);
      setTickets([]);
      setLoadError(true);
    } finally {
      if (!signal.aborted) onInitialLoad?.(false);
    }
  }, 10_000);

  const displayedTickets = limit ? tickets.slice(0, limit) : tickets;
  const alarmRecords = displayedTickets.map((ticket, index) => ({
    ticket,
    key: ticket.id || ticket.ticket_number || index,
    timestamp: formatWIB(ticket.created_at || ticket.triggered_at || ticket.timestamp),
    status: getTicketStatusMeta(ticket.status),
  }));
  const emptyMessage = loadError
    ? 'Riwayat alarm belum dapat dimuat.'
    : assignedOnly
      ? 'Belum ada riwayat alarm yang ditugaskan kepada Anda.'
      : 'Belum ada catatan peristiwa alarm terbaru.';

  return (
    <div className="p-4 lg:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col">
      <div className="mb-3 grid grid-cols-[1fr_auto] items-baseline gap-x-2 lg:mb-5">
        <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white lg:text-base max-lg:text-ui-title">
          Riwayat Alarm Terakhir
        </h3>
        <button
          type="button"
          onClick={() => navigate('/helpdesk')}
          className="inline-flex cursor-pointer items-center gap-0.5 text-right text-ui-body font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 lg:row-span-2 lg:self-center lg:text-xs"
        >
          Lihat Selengkapnya
          <svg className="size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <p className="col-span-2 mt-0.5 text-ui-body text-slate-500 dark:text-slate-400 lg:col-span-1 lg:text-xs max-lg:text-ui-body">
          {assignedOnly
            ? `Menampilkan hingga ${limit} alarm terbaru yang ditugaskan kepada Anda.`
            : `Dibatasi ${limit} catatan peristiwa alarm terbaru di ruang server.`}
        </p>
      </div>

      <div className="lg:hidden">
        {alarmRecords.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 max-lg:text-ui-body">{emptyMessage}</p>
        ) : (
          <ul className="space-y-2.5">
            {alarmRecords.map(({ ticket, key, timestamp, status }) => (
              <li key={key} className="grid grid-cols-[auto_minmax(0,1.25fr)_minmax(0,0.85fr)] items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 min-[380px]:size-10 dark:bg-blue-950/50 dark:text-blue-400">
                  {getSensorIcon(ticket.sensor_name, ticket.sensor_code)}
                </div>
                <div className="min-w-0">
                  <h4 className="truncate text-[10.5px] font-bold leading-tight min-[380px]:text-xs max-lg:text-ui-body" title={ticket.sensor_name || 'Sensor Ruang Server'}>
                    {ticket.sensor_name || 'Sensor Ruang Server'}
                  </h4>
                  <p className="mt-0.5 break-words text-ui-meta leading-tight text-slate-500 dark:text-slate-400">
                    {ticket.sensor_code || '-'} / {ticket.ticket_number || '-'}
                  </p>
                  <div className="mt-0.5 flex items-start gap-1 text-ui-label leading-snug text-slate-500 dark:text-slate-400">
                    <svg className="mt-px size-2.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <rect x="4" y="5" width="16" height="15" rx="2" />
                      <path d="M8 3v4m8-4v4M4 10h16" />
                    </svg>
                    <span>{timestamp.date} {timestamp.time}</span>
                  </div>
                </div>
                <div className="min-w-0 text-right">
                  <span className={`inline-block rounded-full border px-2.5 text-ui-meta font-medium ${status.className}`}>
                    {status.label}
                  </span>
                  <p className="mt-1 break-words text-ui-label leading-snug text-slate-500 dark:text-slate-400">{ticket.description || '-'}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block">
        <table className="w-full text-left text-xs border-collapse max-lg:text-ui-body">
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
            {alarmRecords.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-10 text-center text-slate-500 dark:text-slate-400 font-medium text-xs max-lg:text-ui-body">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              alarmRecords.map(({ ticket, key, timestamp: wt, status: statusMeta }, idx) => (
                  <tr
                    key={key}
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
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-xs max-lg:text-ui-body">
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

                    <td className="py-3.5 px-4 whitespace-nowrap leading-snug text-xs text-slate-600 dark:text-slate-300 max-lg:text-ui-body">
                      <span className="block">{wt.date}</span>
                      {wt.time && (
                        <span className="block text-ui-body text-slate-500 dark:text-slate-400">
                          {wt.time}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`px-3.5 py-1 rounded-full text-ui-body font-semibold inline-block border ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-sm max-lg:text-ui-body">
                      <span className="line-clamp-2" title={ticket.description || '-'}>
                        {ticket.description || '-'}
                      </span>
                    </td>
                  </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
