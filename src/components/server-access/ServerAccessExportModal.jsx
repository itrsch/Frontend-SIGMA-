import { DateRangeExportModal } from '../ui/DateRangeExportModal';
import { serverAccessService } from '../../services/serverAccessService';

export function ServerAccessExportModal({ initialRange, search, onClose }) {
  return (
    <DateRangeExportModal
      title="Export Riwayat Akses"
      subtitle="Pilih rentang waktu riwayat yang ingin diekspor."
      note="Riwayat diekspor dalam format Excel sesuai rentang waktu yang dipilih."
      initialRange={initialRange}
      onClose={onClose}
      onExport={(dates) => serverAccessService.exportHistory({ ...dates, search })}
    />
  );
}
