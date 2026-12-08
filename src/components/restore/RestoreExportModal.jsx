import { restoreService } from '../../services/restoreService';
import { RestoreDialog } from './RestoreDialog';
import { RestoreTransferIcon } from './RestoreTransferIcon';

export function RestoreExportModal({ onClose, onComplete }) {
  return (
    <RestoreDialog
      title="Export Database"
      subtitle="Unduh cadangan lengkap database SIGMA dalam format SQL."
      submitContent={<span className="flex items-center gap-2"><RestoreTransferIcon />Export Database</span>}
      dividedFooter
      onClose={onClose}
      onTransfer={async () => {
        await restoreService.exportDatabase();
        onComplete('Cadangan database berhasil diunduh.');
      }}
    />
  );
}
