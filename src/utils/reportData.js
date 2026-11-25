export const jakartaDate = (value = new Date()) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
};

export async function loadReportStatistics(getStatistics, { allSensors, sensorCodes, startDate, endDate }, signal) {
  const sensors = allSensors ? [''] : [...new Set(sensorCodes)];
  const reports = await Promise.all(sensors.map((sensor) => getStatistics({
    sensor, start_date: startDate, end_date: endDate,
  }, signal)));
  return combineReportStatistics(reports);
}

export function combineReportStatistics(reports) {
  const incidents = new Map();
  const conditions = new Map();
  for (const report of reports) {
    for (const item of report.ticket_distribution.items) {
      const previous = incidents.get(item.sensor_code);
      incidents.set(item.sensor_code, { ...item, count: (previous?.count || 0) + item.count });
    }
    for (const item of report.condition_distribution.items) {
      conditions.set(item.condition, (conditions.get(item.condition) || 0) + item.count);
    }
  }
  return { incidents, conditions };
}
