import { LoadingButtonContent } from '../ui/LoadingButtonContent';
import { formatDateTimeWIB } from '../../utils/dateTimeWIB';

import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { alarmHelpdeskPath } from '../../utils/alarmNavigation';
import { formatAnalogSensorValue, resolveSensorCode } from '../../utils/sensorIdentity';

const formatWIBDateTime = (value) => formatDateTimeWIB(value, 'short');

export const CriticalAlarmModal = ({
  isOpen,
  alarm,
  currentUserRole = 'Guest',
  onClose,
  isAssigning = false,
  error = '',
  onAssign,
}) => {
  const navigate = useNavigate();

  if (!isOpen || !alarm) return null;

  const isSuperAdminOrIT = currentUserRole === 'Super Admin' || currentUserRole === 'IT Support';

  const sensorName = alarm.sensor?.sensor_name || alarm.sensor_name || 'Suhu Ruang Server';
  const sensorCode = resolveSensorCode(sensorName, alarm.sensor?.sensor_code || alarm.sensor_code, '-');
  const rawValue = alarm.alarm_trigger_value ?? alarm.sensor_telemetry?.sensor_value ?? alarm.value ?? alarm.current_value;
  const unit = alarm.sensor?.unit || alarm.unit || (sensorName.toLowerCase().includes('suhu') ? '°C' : sensorName.toLowerCase().includes('kelembap') ? '%' : '');
  const alarmLevel = alarm.alarm_level || alarm.severity || 'Kritis';
  
  let formattedValue = '30 °C';
  if (rawValue !== undefined && rawValue !== null) {
    if (unit.toLowerCase() === 'boolean' || unit === '' || typeof rawValue === 'boolean') {
      formattedValue = Number(rawValue) >= 1 || ['true', 'terdeteksi'].includes(String(rawValue).toLowerCase())
        ? 'Terdeteksi' : 'Tidak Terdeteksi';
    } else {
      const formattedNum = formatAnalogSensorValue(rawValue, '');
      formattedValue = formattedNum ? `${formattedNum} ${unit}`.trim() : '—';
    }
  }

  let message = alarm.message || alarm.keterangan || '';
  if (!message || message.trim() === '') {
    message = `${sensorName} mencapai ambang batas kritis.`;
  }

  const formattedTime = formatWIBDateTime(alarm.triggered_at || alarm.created_at || alarm.recorded_at);

  const handleAssignClick = async () => {
    if (!isSuperAdminOrIT || isAssigning) return;
    if (onAssign) await onAssign(alarm);
    else navigate(alarmHelpdeskPath(alarm));
  };

  const handleClose = () => {
    if (!isAssigning && onClose) onClose();
  };

  if (typeof document === 'undefined') return null;

  const modalElement = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      aria-modal="true"
      aria-labelledby="critical-alarm-title"
      aria-describedby="critical-alarm-description"
      role="alertdialog"
      onClick={handleClose}
    >
      <div
        className="mobile-modal-panel relative w-full min-w-0 max-w-[500px] bg-white dark:bg-slate-900 rounded-[28px] border border-slate-100 dark:border-slate-800  p-4 sm:p-7 text-slate-900 dark:text-slate-100 space-y-3 lg:space-y-5 m-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain wrap-anywhere animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-2 top-2 grid size-9 place-items-center lg:right-6 lg:top-6 lg:size-auto lg:p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          title="Tutup modal"
          disabled={isAssigning}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex items-start gap-2.5 pr-7 lg:gap-4 lg:pr-6">
          <div className="size-10 lg:size-13 rounded-2xl bg-[#fee2e2] dark:bg-rose-950/60 flex items-center justify-center text-[#ef4444] shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <div className="pt-0.5">
            <h2 id="critical-alarm-title" className="text-xl font-bold text-slate-900 dark:text-white tracking-tight max-lg:text-ui-title">
              Alarm Terdeteksi
            </h2>
            <p id="critical-alarm-description" className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-lg:text-ui-body">
              Terdapat anomali pada salah satu sensor. Segera lakukan tindakan penanganan.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-rose-100/90 dark:border-rose-900/40 bg-[#fff8f8] dark:bg-rose-950/20 p-3 lg:p-5 text-xs max-lg:text-ui-body">
          <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-x-2 gap-y-2.5 lg:grid-cols-[115px_10px_minmax(0,1fr)] lg:items-center lg:gap-x-0 lg:gap-y-3.5">
            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 max-lg:text-ui-meta lg:items-center lg:gap-2">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Sensor</span>
            </div>
            <span className="hidden text-slate-400 lg:inline">:</span>
            <span className="font-bold text-slate-900 dark:text-white wrap-anywhere">
              {sensorName}
            </span>

            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 max-lg:text-ui-meta lg:items-center lg:gap-2">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              <span>Sensor ID</span>
            </div>
            <span className="hidden text-slate-400 lg:inline">:</span>
            <span className="font-medium text-slate-800 dark:text-slate-200 font-mono">
              {sensorCode}
            </span>

            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 max-lg:text-ui-meta lg:items-center lg:gap-2">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Nilai Terkini</span>
            </div>
            <span className="hidden text-slate-400 lg:inline">:</span>
            <span className="font-bold text-[#dc2626] dark:text-rose-400 text-sm max-lg:text-ui-subtitle">
              {formattedValue}
            </span>

            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 max-lg:text-ui-meta lg:items-center lg:gap-2">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Status/Kondisi</span>
            </div>
            <span className="hidden text-slate-400 lg:inline">:</span>
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#fee2e2] dark:bg-rose-950/80 text-[#dc2626] dark:text-rose-400 font-semibold text-xs max-lg:text-ui-body border border-rose-200/60 dark:border-rose-900/40">
                {alarmLevel}
              </span>
            </div>

            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 max-lg:text-ui-meta lg:items-center lg:gap-2">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Waktu</span>
            </div>
            <span className="hidden text-slate-400 lg:inline">:</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              <span className="tabular-nums">{formattedTime}</span>
            </span>

            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 max-lg:text-ui-meta lg:items-center lg:gap-2">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>Pesan</span>
            </div>
            <span className="hidden text-slate-400 lg:inline">:</span>
            <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal max-lg:col-span-2 max-lg:-mt-1 max-lg:pl-5">
              {message}
            </span>
          </div>
        </div>

        {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400 max-lg:text-ui-body">{error}</p>}
        <div className="modal-actions grid auto-cols-fr grid-flow-col gap-2 pt-1 lg:flex lg:flex-wrap lg:items-center lg:justify-end lg:gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isAssigning}
            className="min-h-10 px-3 py-2.5 max-lg:text-ui-body lg:px-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>

          {isSuperAdminOrIT && (
            <button
              type="button"
              onClick={handleAssignClick}
              disabled={isAssigning}
              className="min-h-10 px-3 py-2.5 max-lg:text-ui-body lg:px-6 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold   transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <LoadingButtonContent busy={isAssigning} label="Memproses alarm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                  />
                </svg>
                <span>Buat Tiket</span>
              </LoadingButtonContent>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalElement, document.body);
};

export default CriticalAlarmModal;
