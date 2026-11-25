
import { apiClient } from './apiClient';



export const auditLogService = {
  getAuditLogs: async (params = {}, signal) => {
    const query = new URLSearchParams();

    if (params.search) {
      query.append('search', params.search.trim());
    }
    if (params.role && params.role !== 'ALL' && params.role !== 'Semua Role') {
      query.append('role', params.role.trim());
    }
    if (params.start_date) {
      query.append('start_date', params.start_date.trim());
    }
    if (params.end_date) {
      query.append('end_date', params.end_date.trim());
    }
    if (params.page) {
      query.append('page', params.page);
    }
    if (params.limit) {
      query.append('limit', params.limit);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await apiClient(`/api/secure/audit/logs${queryString}`, { signal });

    return {
      data: Array.isArray(response.data) ? response.data : [],
      pagination: response.pagination || {
        current_page: 1,
        per_page: 8,
        total_records: 0,
        total_pages: 1,
      },
    };
  },

};
