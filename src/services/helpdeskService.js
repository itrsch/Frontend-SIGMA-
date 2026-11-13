/**
 * @file helpdeskService.js
 * @description Layer Layanan Klien API Modul Helpdesk Tiket Insiden
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * Terintegrasi ke REST API Backend-SIGMA (/api/secure/helpdesk).
 */

import { apiClient } from './apiClient';

export const helpdeskService = {
  /**
   * Mengambil daftar tiket helpdesk terpaginasi beserta ringkasan statistik KPI
   * Endpoint: GET /api/secure/helpdesk/tickets
   *
   * @param {Object} [params={}] - Filter parameter (status, sensor_id, search, assigned_to, page, limit)
   * @returns {Promise<{ success: boolean, summary: Object, data: Array, pagination: Object }>}
   */
  getTickets: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all' && params.status !== 'Semua Status') {
      query.append('status', params.status);
    }
    if (params.sensor_id && params.sensor_id !== 'all' && params.sensor_id !== 'Semua Sensor') {
      query.append('sensor_id', params.sensor_id);
    }
    if (params.search) {
      query.append('search', params.search);
    }
    if (params.assigned_to) {
      query.append('assigned_to', params.assigned_to);
    }
    if (params.page) {
      query.append('page', params.page);
    }
    if (params.limit) {
      query.append('limit', params.limit);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return apiClient(`/api/secure/helpdesk/tickets${queryString}`, {
      method: 'GET',
    });
  },

  /**
   * Mengambil detail lengkap satu tiket beserta linimasa riwayat kronologis
   * Endpoint: GET /api/secure/helpdesk/tickets/:id
   *
   * @param {string} id - UUID Tiket
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  getTicketDetail: async (id) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  },

  /**
   * Mengambil daftar kandidat PIC (Security & Engineering) untuk dropdown penugasan
   * Endpoint: GET /api/secure/helpdesk/pic-options
   *
   * @returns {Promise<{ success: boolean, data: Array<{ id: string, name: string, role: string, position: string }> }>}
   */
  getPICCandidates: async () => {
    return apiClient('/api/secure/helpdesk/pic-options', {
      method: 'GET',
    });
  },

  /**
   * Mengambil tiket penugasan aktif untuk PIC yang sedang login (keperluan notifikasi/banner)
   * Endpoint: GET /api/secure/helpdesk/my-pending-assignment
   *
   * @returns {Promise<{ success: boolean, data: Object|null }>}
   */
  getPendingAssignment: async () => {
    return apiClient('/api/secure/helpdesk/my-pending-assignment', {
      method: 'GET',
    });
  },

  /**
   * Menugaskan tiket kepada PIC terpilih (Super Admin / IT Support)
   * Endpoint: POST /api/secure/helpdesk/tickets/:id/assign
   *
   * @param {string} id - UUID Tiket
   * @param {{ assigned_to: string, notes?: string }} payload
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  assignTicket: async (id, payload) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/assign`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Memulai penanganan tiket oleh PIC (Aksi tombol 'Kerjakan' -> ubah status ke 'Proses')
   * Endpoint: POST /api/secure/helpdesk/tickets/:id/work
   *
   * @param {string} id - UUID Tiket
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  startWorkingTicket: async (id) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/work`, {
      method: 'POST',
    });
  },

  /**
   * Mengirim catatan / umpan balik progres penanganan oleh PIC
   * Endpoint: POST /api/secure/helpdesk/tickets/:id/feedback
   *
   * @param {string} id - UUID Tiket
   * @param {{ feedback: string }} payload
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  submitFeedback: async (id, payload) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/feedback`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Menyelesaikan penanganan tiket insiden (Super Admin / IT Support -> status 'Selesai')
   * Endpoint: POST /api/secure/helpdesk/tickets/:id/resolve
   *
   * @param {string} id - UUID Tiket
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  resolveTicket: async (id) => {
    return apiClient(`/api/secure/helpdesk/tickets/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
    });
  },

  /**
   * Membuat tiket insiden baru secara manual (Super Admin / IT Support)
   * Endpoint: POST /api/secure/helpdesk/tickets
   *
   * @param {{ title: string, description?: string, severity?: string, alarm_id?: string, assigned_to?: string }} payload
   * @returns {Promise<{ success: boolean, data: Object }>}
   */
  createTicket: async (payload) => {
    return apiClient('/api/secure/helpdesk/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export default helpdeskService;
