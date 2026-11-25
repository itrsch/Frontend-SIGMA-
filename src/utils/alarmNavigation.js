export function alarmHelpdeskPath(alarm) {
  const query = new URLSearchParams();
  if (alarm?.ticket?.id || alarm?.ticket_id) query.set('ticket_id', String(alarm.ticket?.id || alarm.ticket_id));
  else if (alarm?.id) query.set('alarm_id', String(alarm.id));
  return `/helpdesk${query.size ? `?${query}` : ''}`;
}
