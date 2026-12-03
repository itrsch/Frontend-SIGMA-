
export const formatDateToDDMMYYYY = (dateStr) => {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    const day = String(d.getDate()).padStart(2, '0');
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}-${m}-${d.getFullYear()}`;
  }
  return String(dateStr);
};

export const getExportFileName = ({
  sensorCodes = [],
  isAll = false,
  startDate = '',
  endDate = '',
  format = 'xlsx',
}) => {
  const codes = Array.isArray(sensorCodes)
    ? sensorCodes.filter(Boolean)
    : sensorCodes && sensorCodes !== 'ALL' ? [sensorCodes] : [];

  let baseTitle;
  if (isAll || codes.includes('ALL') || codes.length === 0) {
    baseTitle = 'Riwayat Sensor Semua';
  } else if (codes.length === 1) {
    baseTitle = `Riwayat Sensor ${codes[0]}`;
  } else {
    baseTitle = `Riwayat Sensor ${codes.length} Terpilih`;
  }

  let dateSuffix = '(Semua Periode)';
  if (startDate && endDate) {
    const s = formatDateToDDMMYYYY(startDate);
    const e = formatDateToDDMMYYYY(endDate);
    dateSuffix = s === e ? `(${s})` : `(${s} sd ${e})`;
  } else if (startDate) {
    dateSuffix = `(Mulai ${formatDateToDDMMYYYY(startDate)})`;
  } else if (endDate) {
    dateSuffix = `(Sampai ${formatDateToDDMMYYYY(endDate)})`;
  }

  const ext = (format || 'xlsx').toLowerCase().includes('pdf') ? 'pdf' : 'xlsx';
  return `${baseTitle} ${dateSuffix}.${ext}`;
};
