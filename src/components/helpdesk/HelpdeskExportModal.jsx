import { useState } from 'react';
import { DateRangeExportModal } from '../ui/DateRangeExportModal';
import { SensorExportSelect } from '../sensors/SensorExportSelect';
import { exportHelpdeskPDF } from '../../utils/helpdeskExport';

export function HelpdeskExportModal({ initialRange, initialSensor, sensorOptions, status, search, onClose }) {
  const [exportSensors, setExportSensors] = useState(initialSensor ? [initialSensor] : null);

  return (
    <DateRangeExportModal
      initialRange={initialRange}
      title="Export Helpdesk"
      subtitle="Pilih sensor dan rentang waktu data yang ingin diekspor."
      note="Data diekspor menggunakan format pdf yang akan mengikuti sensor dan rentang waktu yang dipilih."
      canSubmit={exportSensors === null || exportSensors.length > 0}
      onClose={onClose}
      onExport={({ startDate, endDate }) => exportHelpdeskPDF({
        sensorIds: exportSensors, status, search: search.trim(),
        start_date: startDate, end_date: endDate,
      })}
    >
      <SensorExportSelect options={sensorOptions} selection={exportSensors} onChange={setExportSensors} />
    </DateRangeExportModal>
  );
}
