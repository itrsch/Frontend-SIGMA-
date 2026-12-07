
import { requestSignal } from '../utils/requestSignal';
import { apiClient } from './apiClient';

export const alarmService = {
  getActiveCritical: async () => {
    const response = await apiClient('/api/secure/alarm/active-critical?all=true', { signal: requestSignal(10_000) });
    return (response.data || []).map((alarm) => ({
      ...alarm, alarm_level: 'Kritis', alarm_trigger_value: alarm.current_value,
    }));
  },
  getAlarms: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.limit) query.append('limit', params.limit);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const data = await apiClient(`/api/secure/alarm/list${queryString}`, {
      method: 'GET',
      signal: requestSignal(10_000),
    });

    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data)) return data;
    return [];
  },

  getAlarmHistory: async (limit = 50) => {
    const data = await apiClient(`/api/secure/alarm/history?limit=${limit}`, {
      method: 'GET',
    });

    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data)) return data;
    return [];
  },
};
