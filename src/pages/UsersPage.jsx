/**
 * @file UsersPage.jsx
 * @description Halaman Manajemen Akun Staf & Hak Akses (RBAC)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):
 * 1. Hak Akses (RBAC):
 *    - Hanya Super Admin yang memiliki hak menambah, mengedit, dan menghapus akun staf.
 *    - IT Support dapat melihat daftar profil dan riwayat login (View-Only).
 * 2. Keamanan Akun:
 *    - Sistem mencegah Super Admin menghapus akunnya sendiri yang sedang aktif digunakan.
 * 3. Integrasi Backend:
 *    - Menggunakan endpoint `/api/secure/users` dengan dukungan pencarian teks (debounced 400ms),
 *      filter role, filter status aktif/nonaktif, serta paginasi server (8 item per halaman).
 */

import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { UserDetailModal, getInitials } from '../components/users/UserDetailModal';
import { UserFormModal } from '../components/users/UserFormModal';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';
import { showConfirmAlert } from '../utils/swal';
import { showSuccessToast, showErrorToast } from '../utils/toast';
import { getRoleStyle } from '../utils/roleColor';

const ROLE_OPTIONS = [
  'Super Admin',
  'IT Support',
  'Engineering',
  'Security',
  'Manajemen',
  'Guest',
];

const AVATAR_PALETTES = [
  'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/50',
  'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/50',
  'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/50',
  'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/50',
  'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/50',
  'bg-teal-100 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-800/50',
  'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/50',
];

const getAvatarColor = (name = '') => {
  const n = (name || '').toLowerCase();
  if (n.includes('agung')) return AVATAR_PALETTES[0]; // amber
  if (n.includes('rani')) return AVATAR_PALETTES[1]; // emerald
  if (n.includes('didit')) return AVATAR_PALETTES[2]; // blue
  if (n.includes('andre')) return AVATAR_PALETTES[3]; // rose
  if (n.includes('gesti')) return AVATAR_PALETTES[4]; // purple
  if (n.includes('haris')) return AVATAR_PALETTES[1]; // emerald
  if (n.includes('abdul')) return AVATAR_PALETTES[2]; // blue
  if (n.includes('ageng')) return AVATAR_PALETTES[2]; // blue

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
};

const formatDateTimeWIB = (dateVal) => {
  if (!dateVal) return '-';
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
  } catch {
    return String(dateVal);
  }
};

export const UsersPage = () => {
  const { role, user: currentUser } = useAuth();
  const isSuperAdmin = role === 'Super Admin';
  const canManage = isSuperAdmin;

  // State data pengguna & statistik
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({
    total_pengguna: 0,
    user_aktif: 0,
    total_role: 0,
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    limit: 8,
    total_records: 0,
    total_pages: 1,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isPageChanging, setIsPageChanging] = useState(false);

  // State pencarian & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // State modal pop-up
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formModalUser, setFormModalUser] = useState(null);

  // Tunggu sejenak 400ms saat pengguna mengetik sebelum mencari ke server (debounce)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPagination((prev) => ({ ...prev, current_page: 1 }));
    }, 400);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Mengambil daftar pengguna dari server
  const fetchUsers = useCallback(
    async (page = pagination.current_page) => {
      try {
        setIsLoading(true);
        const result = await userService.getUsers({
          search: debouncedSearch,
          role: selectedRole,
          status: selectedStatus,
          page,
          limit: pagination.limit,
        });

        setUsers(result.data);
        setSummary(result.summary);
        setPagination({
          current_page: result.pagination.current_page || page,
          limit: result.pagination.limit || pagination.limit,
          total_records: result.pagination.total_records || result.pagination.total_rows || 0,
          total_pages: result.pagination.total_pages || 1,
        });
      } catch (err) {
        console.error('Gagal mengambil daftar pengguna:', err);
        showErrorToast(
          err.message || 'Gagal memuat daftar pengguna dari server.',
          'Koneksi Terkendala'
        );
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, selectedRole, selectedStatus, pagination.limit, pagination.current_page]
  );

  useEffect(() => {
    fetchUsers(1);
  }, [debouncedSearch, selectedRole, selectedStatus]);

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > (pagination.total_pages || 1) || newPage === pagination.current_page || isLoading || isPageChanging) return;
    setIsPageChanging(true);
    setPagination((prev) => ({ ...prev, current_page: newPage }));
    await fetchUsers(newPage);
    setIsPageChanging(false);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedRole('ALL');
    setSelectedStatus('ALL');
    setPagination((prev) => ({ ...prev, current_page: 1 }));
  };

  // Handler Modal
  const handleOpenDetail = (item) => {
    setSelectedUser(item);
    setIsDetailModalOpen(true);
  };

  const handleOpenCreate = () => {
    setFormModalUser(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setFormModalUser(item);
    setIsFormModalOpen(true);
  };

  const handleDeleteUser = async (targetUser) => {
    if (!canManage) return;

    // Lindungi akun yang sedang digunakan agar tidak terhapus tanpa sengaja
    if (
      currentUser &&
      (currentUser.nik === targetUser.nik || currentUser.id === targetUser.id)
    ) {
      showErrorToast(
        'Untuk keamanan, Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.',
        'Tindakan Ditolak'
      );
      return;
    }

    const confirmed = await showConfirmAlert({
      title: 'Hapus Akun Pengguna?',
      text: `Apakah Anda yakin ingin menghapus akun "${targetUser.nama_lengkap || targetUser.nama}" (NIK: ${targetUser.nik})? Pengguna ini tidak akan bisa login lagi ke sistem SIGMA.`,
      confirmText: 'Ya, Hapus Akun',
      cancelText: 'Batal',
    });

    if (!confirmed) return;

    try {
      await userService.deleteUser(targetUser.id || targetUser.nik);
      showSuccessToast(
        `Akun "${targetUser.nama_lengkap || targetUser.nama}" telah berhasil dihapus dari sistem.`,
        'Pengguna Dihapus'
      );
      fetchUsers(pagination.current_page);
    } catch (err) {
      console.error('Gagal menghapus pengguna:', err);
      showErrorToast(
        err.message || 'Gagal menghapus pengguna dari database.',
        'Operasi Terkendala'
      );
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 text-slate-900 dark:text-slate-100">

        {/* Pemberitahuan Jika Mode View-Only (IT Support) */}
        {!canManage && (
          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs leading-relaxed flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 9 0 0118 0z" />
              </svg>
              <div>
                <span className="font-bold">Mode Tinjauan (Lihat Saja):</span>
                <span> Anda masuk sebagai {role}. Pendaftaran, pengubahan, dan penghapusan akun khusus untuk Super Admin.</span>
              </div>
            </div>
          </div>
        )}

        {/* 3 Kotak Ringkasan Statistik Pengguna */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Pengguna */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Pengguna</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                {summary.total_pengguna ?? summary.total_users ?? 0}
              </div>
            </div>
          </div>

          {/* User Aktif */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">User Aktif</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                {summary.user_aktif ?? summary.active_users ?? 0}
              </div>
            </div>
          </div>

          {/* Role */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Role</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                {summary.total_role ?? summary.roles_count ?? 5}
              </div>
            </div>
          </div>
        </div>

        {/* Baris Pencarian, Filter & Tombol Tambah Pengguna */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2.5 flex-wrap">
            {/* Input Pencarian */}
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, username, email, atau role..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Filter Role */}
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setPagination((prev) => ({ ...prev, current_page: 1 }));
              }}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-2xs"
            >
              <option value="ALL">Semua Role</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            {/* Filter Status */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPagination((prev) => ({ ...prev, current_page: 1 }));
              }}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-2xs"
            >
              <option value="ALL">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>

            {(searchQuery || selectedRole !== 'ALL' || selectedStatus !== 'ALL') && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-2 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 transition-colors cursor-pointer"
                title="Hapus filter dan pencarian"
              >
                Reset
              </button>
            )}
          </div>

          {/* Tombol Tambah Pengguna */}
          {canManage && (
            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-2xs transition-colors cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Tambah Pengguna</span>
            </button>
          )}
        </div>

        {/* Tabel Data Pengguna */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs overflow-hidden relative">
          {/* Subtle top progress bar saat berpindah halaman */}
          {isPageChanging && (
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-100 dark:bg-blue-950 overflow-hidden z-20">
              <div className="w-full h-full bg-blue-600 animate-pulse" />
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 text-center w-12 whitespace-nowrap">NO</th>
                  <th className="py-3 px-4 whitespace-nowrap">NAMA</th>
                  <th className="py-3 px-4 whitespace-nowrap">NIK</th>
                  <th className="py-3 px-4 whitespace-nowrap">ROLE</th>
                  <th className="py-3 px-4 text-center whitespace-nowrap">STATUS AKUN</th>
                  <th className="py-3 px-4 whitespace-nowrap">TERAKHIR KALI MASUK</th>
                  <th className="py-3 px-4 text-center whitespace-nowrap">AKSI</th>
                </tr>
              </thead>

              <tbody
                key={pagination.current_page}
                className={`divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 animate-page-smooth transition-opacity duration-200 ${
                  isPageChanging ? 'opacity-40 pointer-events-none' : 'opacity-100'
                }`}
              >
                {isLoading && !isPageChanging ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      <LoadingSpinner size="md" className="mx-auto mb-2 text-blue-600" />
                      <span>Memuat data pengguna...</span>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      </div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                        Tidak ada pengguna ditemukan
                      </span>
                      <span className="text-[11px] text-slate-400 mt-0.5 block">
                        Coba sesuaikan kata kunci pencarian atau reset filter role/status.
                      </span>
                    </td>
                  </tr>
                ) : (
                  users.map((item, idx) => {
                    const rowNumber = (pagination.current_page - 1) * pagination.limit + idx + 1;
                    const isActive =
                      item.is_active === true ||
                      item.status === 'Aktif' ||
                      item.status === 'active';
                    const name = item.nama_lengkap || item.nama || 'Pengguna';
                    const roleStyle = getRoleStyle(item.role);
                    const lastLogin =
                      item.terakhir_login ||
                      (item.last_login
                        ? formatDateTimeWIB(item.last_login)
                        : item.updated_at
                        ? formatDateTimeWIB(item.updated_at)
                        : '-');

                    return (
                      <tr
                        key={item.id || item.nik}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        {/* NO */}
                        <td className="py-3.5 px-4 text-center font-medium text-slate-400 whitespace-nowrap">
                          {rowNumber}
                        </td>

                        {/* NAMA (Warna Inisial Seragam Sesuai Role) */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10.5px] shrink-0 border shadow-2xs transition-colors ${roleStyle.badge}`}
                              title={`Role: ${item.role || 'Guest'}`}
                            >
                              {getInitials(name)}
                            </div>
                            <span className="font-semibold text-slate-800 dark:text-slate-100 text-xs">
                              {name}
                            </span>
                          </div>
                        </td>

                        {/* NIK */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300 font-mono">
                          {item.nik}
                        </td>

                        {/* ROLE */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-slate-700 dark:text-slate-300">
                          {item.role || 'Guest'}
                        </td>

                        {/* STATUS AKUN */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                              isActive
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/60'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>

                        {/* TERAKHIR KALI MASUK */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">
                          {lastLogin}
                        </td>

                        {/* AKSI */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center justify-center gap-1.5">
                            {/* Tombol Lihat Detail */}
                            <button
                              onClick={() => handleOpenDetail(item)}
                              className="w-7 h-7 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100/60 dark:hover:bg-blue-900/40 flex items-center justify-center transition-colors cursor-pointer"
                              title="Lihat Rincian Akun"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            {/* Tombol Edit */}
                            {canManage && (
                              <button
                                onClick={() => handleOpenEdit(item)}
                                className="w-7 h-7 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100/60 dark:hover:bg-blue-900/40 flex items-center justify-center transition-colors cursor-pointer"
                                title="Ubah Data Akun"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                            )}

                            {/* Tombol Hapus */}
                            {canManage && (
                              <button
                                onClick={() => handleDeleteUser(item)}
                                className="w-7 h-7 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100/60 dark:hover:bg-rose-900/40 flex items-center justify-center transition-colors cursor-pointer"
                                title="Hapus Akun Pengguna"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Kaki Tabel / Navigasi Halaman */}
          <div className="px-5 py-3.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span>
                Menampilkan{' '}
                {users.length > 0 ? (pagination.current_page - 1) * pagination.limit + 1 : 0} –{' '}
                {Math.min(
                  pagination.current_page * pagination.limit,
                  pagination.total_records || users.length
                )}{' '}
                dari {pagination.total_records || users.length} pengguna
              </span>
              {isPageChanging && (
                <span className="inline-flex items-center gap-1 text-[11px] text-blue-500 font-medium animate-pulse">
                  <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Memuat...</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page <= 1 || isLoading || isPageChanging}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition-all duration-200 cursor-pointer"
                title="Halaman Sebelumnya"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {Array.from({ length: Math.max(1, pagination.total_pages || 1) }, (_, i) => i + 1).map(
                (p) => {
                  const isActive = p === pagination.current_page;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      disabled={isLoading || isPageChanging}
                      className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center active:scale-95 transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-2xs font-bold'
                          : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  );
                }
              )}

              <button
                type="button"
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page >= (pagination.total_pages || 1) || isLoading || isPageChanging}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition-all duration-200 cursor-pointer"
                title="Halaman Selanjutnya"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Pop-up Rincian Profil Pengguna */}
        <UserDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedUser(null);
          }}
          user={selectedUser}
          onEdit={(item) => handleOpenEdit(item)}
          canManage={canManage}
        />

        {/* Modal Pop-up Tambah / Ubah Pengguna */}
        <UserFormModal
          isOpen={isFormModalOpen}
          onClose={() => {
            setIsFormModalOpen(false);
            setFormModalUser(null);
          }}
          user={formModalUser}
          onSuccess={() => fetchUsers(pagination.current_page)}
        />
      </div>
    </AppLayout>
  );
};

export default UsersPage;
