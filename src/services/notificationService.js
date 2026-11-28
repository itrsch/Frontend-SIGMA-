import { apiClient } from './apiClient';

const endpoint = '/api/secure/notifications';

async function request(path, method, signal) {
  const timeout = AbortSignal.timeout(10_000);
  const response = await apiClient(`${endpoint}${path}`, {
    method,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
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
