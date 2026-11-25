import { useState } from 'react';
import { SensorExportSelect } from './SensorExportSelect';
import { DateRangeExportModal } from '../ui/DateRangeExportModal';
import { sensorService } from '../../services/sensorService';

export function SensorExportModal({ sensors, initialSensor, onClose }) {
  const [selection, setSelection] = useState(initialSensor ? [initialSensor] : null);
  const all = selection === null;
  const options = sensors.filter((item) => item.sensor_code).map((item) => ({
    value: item.sensor_code,
    label: item.sensor_name || item.name || item.sensor_code,
  }));
  const selectedOptions = options.filter(({ value }) => selection?.includes(value));

  return (
    <DateRangeExportModal
      title="Export Riwayat Sensor"
      subtitle="Pilih sensor dan rentang waktu data yang ingin diekspor."
      note="Data diekspor menggunakan format PDF yang akan mengikuti sensor dan rentang waktu yang dipilih."
      onClose={onClose}
      canSubmit={options.length > 0 && (all || selectedOptions.length > 0)}
      onExport={({ startDate, endDate }) => sensorService.downloadServerExport({
        sensor_ids: all ? [] : selectedOptions.map(({ value }) => value),
        is_all: all,
        start_date: startDate,
        end_date: endDate,
      })}
    >
      <SensorExportSelect options={options} selection={selection} onChange={setSelection} />
    </DateRangeExportModal>
  );
}
