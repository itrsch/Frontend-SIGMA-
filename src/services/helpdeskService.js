import { acknowledgeAssignedTicket } from './alarmNotificationHelper';

import { apiClient } from './apiClient';
import { alarmService } from './alarmService';
import { helpdeskTicketQuery } from '../utils/helpdeskFilters';

export const helpdeskService = {
  getMyTicketFeedback: () => apiClient('/api/secure/helpdesk/my-ticket-feedback', { signal: AbortSignal.timeout(10_000) }),
  // Tautan lama memakai ID alarm. Ambil ID tiket dari daftar alarm kritis aktif.
  getTicketForAlarm: async (alarmId) => {
    const alarms = await alarmService.getActiveCritical();
    const ticketId = alarms.find((alarm) => String(alarm.id) === String(alarmId))?.ticket_id;
    if (!ticketId) throw new Error('Tiket untuk alarm aktif ini belum tersedia.');
    return { data: { id: ticketId } };
  },
  getTickets: async (params = {}, signal) => {
    const query = helpdeskTicketQuery(params).toString();
    const queryString = query ? `?${query}` : '';
    return apiClient(`/api/secure/helpdesk/tickets${queryString}`, { signal });
  },

  getTicketDetail: async (id) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  },

  getPICCandidates: async () => {
    return apiClient('/api/secure/helpdesk/pic-options', {
      method: 'GET',
    });
  },

  getPendingAssignment: async () => {
    return apiClient('/api/secure/helpdesk/my-pending-assignment', {
      method: 'GET',
    });
  },

  assignTicket: async (id, payload) => {
    const response = await apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/assign`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    acknowledgeAssignedTicket(id, response.data?.alarm_id || response.data?.alarm?.id);
    return response;
  },

  startWorkingTicket: async (id) => {
    const response = await apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/work`, {
      method: 'POST',
    });
    acknowledgeAssignedTicket(id, response.data?.alarm_id || response.data?.alarm?.id);
    return response;
  },

  submitFeedback: async (id, payload) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/feedback`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  resolveTicket: async (id) => {
    const response = await apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
    });
    acknowledgeAssignedTicket(id, response.data?.alarm_id || response.data?.alarm?.id);
    return response;
  },

};

export default helpdeskService;
