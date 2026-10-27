/**
 * @file sensorExportName.js
 * @description Generator Nama Berkas Ekspor Sesuai Format Resmi Backend SIGMA
 * 
 * Formula Backend:
 * - baseTitle: "Riwayat Semua Sensor" | "Riwayat SHU-01" | "Riwayat Sensor (SHU-01, SHU-02)"
 * - dateSuffix: "(Semua Periode)" | "(02-01-2006)" | "(02-01-2006 sd 02-01-2006)" | "(mulai 02-01-2006)" | "(sampai 02-01-2006)"
 * - Hasil: fmt.Sprintf("%s %s.%s", baseTitle, dateSuffix, ext)
 */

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

  let baseTitle = 'Riwayat Semua Sensor';
  if (!isAll && codes.length === 1 && codes[0] !== 'ALL') {
    baseTitle = `Riwayat ${codes[0]}`;
  } else if (!isAll && codes.length > 1 && codes.length < 9) {
    baseTitle = `Riwayat Sensor (${codes.join(', ')})`;
  } else {
    baseTitle = 'Riwayat Semua Sensor';
  }

  let dateSuffix = '(Semua Periode)';
  if (startDate && endDate) {
    const s = formatDateToDDMMYYYY(startDate);
    const e = formatDateToDDMMYYYY(endDate);
    dateSuffix = s === e ? `(${s})` : `(${s} sd ${e})`;
  } else if (startDate) {
    dateSuffix = `(mulai ${formatDateToDDMMYYYY(startDate)})`;
  } else if (endDate) {
    dateSuffix = `(sampai ${formatDateToDDMMYYYY(endDate)})`;
  }

  const ext = (format || 'xlsx').toLowerCase().includes('pdf') ? 'pdf' : 'xlsx';
  return `${baseTitle} ${dateSuffix}.${ext}`;
};
