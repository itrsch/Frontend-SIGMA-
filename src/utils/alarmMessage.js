const LEVEL_LABELS = {
  PERINGATAN: 'Peringatan',
  KRITIS: 'Alarm kritis',
  WARNING: 'Peringatan',
  CRITICAL: 'Alarm kritis',
  EMERGENCY: 'Alarm darurat',
};

const STATUS_LABELS = {
  AKTIF: 'Aktif',
  DIAKUI: 'Dikonfirmasi',
  SELESAI: 'Selesai',
  ACTIVE: 'Aktif',
  ACKNOWLEDGED: 'Dikonfirmasi',
  RESOLVED: 'Selesai',
};

export function formatAlarmMessage(alarm) {
  if (typeof alarm.message === 'string' && alarm.message.trim()) {
    return alarm.message.trim();
  }
  const sensor = alarm.sensor?.sensor_name || alarm.sensor_name || 'sensor ruang server';
  const level = String(alarm.alarm_level || alarm.severity || '').toUpperCase();
  const status = String(alarm.status || '').toUpperCase();
  return `${LEVEL_LABELS[level] || 'Alarm'} pada ${sensor} · Status: ${STATUS_LABELS[status] || 'Belum diketahui'}`;
}
