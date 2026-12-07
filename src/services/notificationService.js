import { apiClient } from './apiClient';
import { requestSignal } from '../utils/requestSignal';

const endpoint = '/api/secure/notifications';

async function request(path, method, signal) {
  const response = await apiClient(`${endpoint}${path}`, {
    method,
    signal: requestSignal(10_000, signal),
  });
  return response.data;
}

export const notificationService = {
  list: ({ category, limit, unreadOnly }, signal) => {
    const query = new URLSearchParams({ category, limit });
    if (unreadOnly) query.set('unread_only', 'true');
    return request(`?${query}`, 'GET', signal);
  },
  unreadCount: (signal) => request('/unread-count', 'GET', signal),
  markRead: (id, signal) => request(`/${encodeURIComponent(id)}/read`, 'PATCH', signal),
  markAllRead: (signal) => request('/read-all?category=all', 'PATCH', signal),
};
