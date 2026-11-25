export function helpdeskTicketQuery(params = {}) {
  const query = new URLSearchParams();
  if (params.status && !['all', 'Semua Status'].includes(params.status)) query.set('status', params.status);
  if (params.sensor_id && !['all', 'Semua Sensor'].includes(params.sensor_id)) query.set('sensor_id', params.sensor_id);
  if (params.search?.trim()) query.set('search', params.search.trim());
  for (const key of ['start_date', 'end_date', 'assigned_to', 'page', 'limit']) {
    if (params[key]) query.set(key, params[key]);
  }
  return query;
}
