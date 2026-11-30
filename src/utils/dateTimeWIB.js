export function formatDateTimePartsWIB(value, month = 'long', includeSeconds = false) {
  const date = value ? new Date(value) : null;
  if (!date || !Number.isFinite(date.getTime())) return { date: '-', time: '' };

  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta', day: '2-digit', month, year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: includeSeconds ? '2-digit' : undefined,
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  const time = [get('hour'), get('minute'), ...(includeSeconds ? [get('second')] : [])].join(':');
  return { date: `${get('day')} ${get('month')} ${get('year')}`, time: `${time} WIB` };
}

export function formatDateTimeWIB(value, month = 'long', includeSeconds = false) {
  const { date, time } = formatDateTimePartsWIB(value, month, includeSeconds);
  return time ? `${date}, ${time}` : date;
}
