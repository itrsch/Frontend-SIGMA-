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
 *      filter role, filter status aktif/nonaktif, serta paginasi server.
 */

import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { UserDetailModal, getRoleBadgeStyle, getInitials } from '../components/users/UserDetailModal';
import { UserFormModal } from '../components/users/UserFormModal';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';
import { showConfirmAlert } from '../utils/swal';
import { showSuccessToast, showErrorToast } from '../utils/toast';

const ROLE_OPTIONS = [
  'Super Admin',
  'IT Support',
  'Engineering',
  'Security',
  'Manajemen',
  'Guest',
];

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
    limit: 10,
    total_records: 0,
    total_pages: 1,
  });

  const [isLoading, setIsLoading] = useState(true);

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

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.total_pages) return;
    setPagination((prev) => ({ ...prev, current_page: newPage }));
    fetchUsers(newPage);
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
      <div className="space-y-6 text-slate-900 dark:text-slate-100">
        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Manajemen Pengguna & Hak Akses
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Kelola akun staf rumah sakit, unit tugas, serta wewenang akses aplikasi monitoring ruang server.
            </p>
          </div>

          {canManage && (
            <div className="flex items-center gap-2.5">
              <Button
                variant="primary"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 text-xs shadow-md shadow-indigo-500/20 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Tambah Pengguna Baru</span>
              </Button>
            </div>
          )}
        </div>

        {/* Pemberitahuan Jika Mode View-Only (IT Support) */}
        {!canManage && (
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs leading-relaxed flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 9 0 0118 0z" />
              </svg>
              <div>
                <span className="font-bold">Mode Tinjauan (Lihat Saja):</span>
                <span> Anda masuk sebagai {role}. Anda dapat melihat profil pengguna dan waktu login terakhir. Pendaftaran, pengubahan, dan penghapusan akun khusus untuk Super Admin.</span>
              </div>
            </div>
            <Badge status="IN_PROGRESS" className="whitespace-nowrap">Izin IT Support</Badge>
          </div>
        )}

        {/* 3 Kotak Ringkasan Pengguna */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Pengguna */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                TOTAL PENGGUNA TERDAFTAR
              </span>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {summary.total_pengguna ?? summary.total_users ?? 0}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>

          {/* Pengguna Aktif */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                PENGGUNA AKTIF
              </span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {summary.user_aktif ?? summary.active_users ?? 0}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>

          {/* Total Role */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                ROLE AKSES TERDAFTAR
              </span>
              <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {summary.total_role ?? summary.roles_count ?? 6}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Kotak Pencarian & Filter Role/Status */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama staf, NIK, username, atau email..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

          <div className="flex items-center gap-2.5 flex-wrap">
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setPagination((prev) => ({ ...prev, current_page: 1 }));
              }}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">Semua Role</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPagination((prev) => ({ ...prev, current_page: 1 }));
              }}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>

            {(searchQuery || selectedRole !== 'ALL' || selectedStatus !== 'ALL') && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-2 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                title="Hapus filter dan pencarian"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Tabel Data Pengguna */}
        <div className="p-0 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 text-center w-12 whitespace-nowrap">No</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Nama Staf</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">NIK Karyawan</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Role Akses</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Kontak</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Waktu Terakhir Masuk</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">Status Akun</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">Tindakan</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-slate-900">
                {isLoading ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-slate-400">
                      <LoadingSpinner size="md" className="mx-auto mb-2 text-indigo-600" />
                      <span>Memuat data staf dari server...</span>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-slate-400">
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

                    return (
                      <tr
                        key={item.id || item.nik}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Nomor */}
                        <td className="py-3.5 px-4 text-center font-semibold text-slate-400 whitespace-nowrap">
                          {rowNumber}
                        </td>

                        {/* Nama & Inisial */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-[11px] shrink-0">
                              {getInitials(item.nama_lengkap || item.nama)}
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {item.nama_lengkap || item.nama}
                              </span>
                              <span className="text-[11px] text-slate-400 dark:text-slate-500 block">
                                {item.jabatan || item.unit || 'Staf RS Citra Husada'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* NIK & Username */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-mono font-medium text-slate-800 dark:text-slate-200 block">
                            {item.nik}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 block">
                            @{item.username || '-'}
                          </span>
                        </td>

                        {/* Role */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${getRoleBadgeStyle(
                              item.role
                            )}`}
                          >
                            {item.role || 'Guest'}
                          </span>
                        </td>

                        {/* Kontak */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="space-y-0.5">
                            <span className="text-slate-700 dark:text-slate-300 font-mono text-[11px] block">
                              {item.nomor_telepon || item.no_hp || '-'}
                            </span>
                            {item.id_telegram && (
                              <span className="text-indigo-600 dark:text-indigo-400 text-[10.5px] font-mono block">
                                {item.id_telegram}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Terakhir Login */}
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap font-medium text-[11px]">
                          {item.terakhir_login || item.last_login_text || '-'}
                        </td>

                        {/* Status Akun */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <Badge status={isActive ? 'NORMAL' : 'OFFLINE'}>
                            {isActive ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>

                        {/* Tombol Tindakan */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleOpenDetail(item)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Lihat Rincian Akun"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            {canManage && (
                              <button
                                onClick={() => handleOpenEdit(item)}
                                className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                title="Ubah Data Akun"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                            )}

                            {canManage && (
                              <button
                                onClick={() => handleDeleteUser(item)}
                                className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                title="Hapus Akun Pengguna"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
          <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div>
              Menampilkan{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {users.length > 0 ? (pagination.current_page - 1) * pagination.limit + 1 : 0}
              </span>{' '}
              sampai{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {Math.min(pagination.current_page * pagination.limit, pagination.total_records)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {pagination.total_records}
              </span>{' '}
              pengguna
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page <= 1 || isLoading}
                className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Sebelumnya
              </button>

              <div className="px-2 font-mono font-semibold text-slate-700 dark:text-slate-200">
                {pagination.current_page} / {pagination.total_pages || 1}
              </div>

              <button
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page >= pagination.total_pages || isLoading}
                className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Selanjutnya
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
