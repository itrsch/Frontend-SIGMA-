import { PageLoading } from '../components/ui/LoadingSpinner';

import { useState, useEffect, useCallback } from 'react';


import { CustomSelect } from '../components/ui/CustomSelect';
import { UserDetailModal } from '../components/users/UserDetailModal';
import { UserFormModal } from '../components/users/UserFormModal';
import { UserDeleteModal } from '../components/users/UserDeleteModal';
import { formatDateTimeWIB } from '../utils/dateTimeWIB';
import { usePageResume } from '../hooks/usePageResume';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';
import { showSuccessToast, showErrorToast } from '../utils/toast';
import { getRoleStyle, getInitials } from '../utils/roleColor';
import { normalizePagination } from '../utils/pagination';

const ROLE_OPTIONS = [
  'Super Admin',
  'IT Support',
  'Engineering',
  'Security',
  'Manajemen',
  'Guest',
];

const userActionButtonClass = 'size-7 shrink-0 rounded-lg border flex items-center justify-center transition-colors cursor-pointer';
const userActionIconClass = 'size-3.5 shrink-0';
const userActionBlueClass = 'border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100/60 dark:hover:bg-blue-900/40';

export const UsersPage = () => {
  const { role, user: currentUser } = useAuth();
  const isSuperAdmin = role === 'Super Admin';
  const canManage = isSuperAdmin;

  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({
    total_users: 0,
    active_users: 0,
    roles_count: 0,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMeta, setPaginationMeta] = useState({
    limit: 8,
    total_records: 0,
    total_pages: 1,
  });
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const refreshOnResume = useCallback(() => setReloadTrigger((value) => value + 1), []);
  usePageResume(refreshOnResume);

  const [isLoading, setIsLoading] = useState(true);
  const [isPageChanging, setIsPageChanging] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formModalUser, setFormModalUser] = useState(null);
  const [deleteModalUser, setDeleteModalUser] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Tunda pencarian agar ketikan berurutan cukup menghasilkan satu permintaan.
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const loadUsers = async () => {
      try {
        setIsPageChanging(true);
        const result = await userService.getUsers({
          search: debouncedSearch,
          role: selectedRole,
          status: selectedStatus,
          page: currentPage,
          limit: paginationMeta.limit,
        }, controller.signal);

        if (!controller.signal.aborted) {
          setUsers(result.data || []);
          if (result.summary) {
            setSummary(result.summary);
          }
          const { perPage, totalRecords, totalPages } = normalizePagination(result.pagination, currentPage, paginationMeta.limit);
          setPaginationMeta({ limit: perPage, total_records: totalRecords, total_pages: totalPages });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error('Gagal mengambil daftar pengguna:', err);
          showErrorToast(
            err.message || 'Gagal memuat daftar pengguna dari server.',
            'Koneksi Terkendala'
          );
          setUsers([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsPageChanging(false);
        }
      }
    };

    loadUsers();

    return () => controller.abort();
  }, [currentPage, debouncedSearch, selectedRole, selectedStatus, reloadTrigger, paginationMeta.limit]);

  const handlePageChange = (newPage) => {
    if (
      newPage < 1 ||
      newPage > (paginationMeta.total_pages || 1) ||
      newPage === currentPage ||
      isPageChanging
    ) {
      return;
    }
    setCurrentPage(newPage);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedRole('ALL');
    setSelectedStatus('ALL');
    setCurrentPage(1);
  };

  const refetch = useCallback(() => {
    setReloadTrigger((prev) => prev + 1);
  }, []);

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

  const handleOpenDelete = (targetUser) => {
    if (!canManage) return;
    if (currentUser && (currentUser.nik === targetUser.nik || currentUser.id === targetUser.id)) {
      showErrorToast('Untuk keamanan, Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.', 'Tindakan Ditolak');
      return;
    }
    setDeleteModalUser(targetUser);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async (targetUser) => {
    if (!targetUser) return;
    setIsDeleting(true);
    try {
      await userService.deleteUser(targetUser.id || targetUser.nik);
      showSuccessToast("Akun " + targetUser.name + " telah berhasil dihapus dari sistem.", "Pengguna Dihapus");
      setIsDeleteModalOpen(false);
      setDeleteModalUser(null);
      refetch();
    } catch (err) {
      console.error('Gagal menghapus pengguna:', err);
      showErrorToast(err.message || 'Gagal menghapus pengguna dari database.', 'Operasi Terkendala');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {(isLoading || isPageChanging) && !isDetailModalOpen && !isFormModalOpen && !isDeleteModalOpen && <PageLoading label="Memuat data pengguna" />}
      <div className="space-y-4 lg:space-y-5 text-slate-900 dark:text-slate-100">
        <div className="lg:hidden">
          <h1 className="text-sm font-bold max-lg:text-ui-title">Manajemen User</h1>
          <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
        </div>

        <div className="grid grid-cols-3 gap-2 lg:gap-4">
          <div className="p-2.5 lg:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <svg aria-hidden="true" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="8" r="3.5" />
                <path d="M3.5 20v-2a4.5 4.5 0 0 1 4.5-4.5h2a4.5 4.5 0 0 1 4.5 4.5v2M15 4.6a3.5 3.5 0 0 1 0 6.8M17 14a4.5 4.5 0 0 1 3.5 4.4V20" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 max-lg:text-ui-body">Total Pengguna</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                {summary.total_users ?? 0}
              </div>
            </div>
          </div>

          <div className="p-2.5 lg:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <svg aria-hidden="true" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M6.5 20v-2a4.5 4.5 0 0 1 4.5-4.5h2a4.5 4.5 0 0 1 4.5 4.5v2" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 max-lg:text-ui-body">User Aktif</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                {summary.active_users ?? 0}
              </div>
            </div>
          </div>

          <div className="p-2.5 lg:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-xl bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <svg aria-hidden="true" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="8" r="3.5" />
                <path d="M3.5 20v-2a4.5 4.5 0 0 1 4.5-4.5h2a4.5 4.5 0 0 1 4.5 4.5v2M16 10.5l2 2 3.5-4" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 max-lg:text-ui-body">Role</div>
              <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                {summary.roles_count ?? 0}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="grid min-w-0 flex-1 grid-cols-2 items-center gap-2 lg:flex lg:flex-wrap lg:gap-3">
            <div className="relative col-span-2 min-w-0 lg:min-w-[200px] lg:max-w-sm lg:flex-1">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau NIK"
                className="filter-control filter-border w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 max-lg:text-ui-body"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="min-w-0 lg:w-48 lg:shrink-0">
              <CustomSelect
                value={selectedRole}
                placeholder="Pilih role pengguna"
                placeholderValues={['ALL']}
                onChange={(val) => {
                  setSelectedRole(val);
                  setCurrentPage(1);
                }}
                menuWidth="w-full"
                rounded="rounded-xl"
                className=""
                options={[
                  { value: 'ALL', label: 'Semua Role' },
                  ...ROLE_OPTIONS.map((r) => ({ value: r, label: r })),
                ]}
              />
            </div>

            <div className="min-w-0 lg:w-36 lg:shrink-0">
              <CustomSelect
                value={selectedStatus}
                placeholder="Pilih status akun"
                placeholderValues={['ALL']}
                onChange={(val) => {
                  setSelectedStatus(val);
                  setCurrentPage(1);
                }}
                menuWidth="w-full"
                rounded="rounded-xl"
                className=""
                options={[
                  { value: 'ALL', label: 'Semua Status' },
                  { value: 'Aktif', label: 'Aktif' },
                  { value: 'Nonaktif', label: 'Nonaktif' },
                ]}
              />
            </div>

            {(searchQuery || selectedRole !== 'ALL' || selectedStatus !== 'ALL') && (
              <button
                onClick={handleResetFilters}
                className="toolbar-control px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0  max-lg:text-ui-body"
                title="Hapus filter dan pencarian"
              >
                Reset
              </button>
            )}
          </div>

          {canManage && (
            <button
              onClick={handleOpenCreate}
              className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0   max-lg:text-ui-body"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="10" cy="7" r="4" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 20a6 6 0 0110.5-4.2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 19h5m-2.5-2.5v5" />
              </svg>
              <span>Tambah Pengguna</span>
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800  overflow-hidden relative">


          <div className="p-3 lg:overflow-x-auto lg:p-0">
            <table aria-label="Manajemen User" className="block lg:table w-full text-left text-xs max-lg:text-ui-body">
              <thead className="table-header sr-only lg:not-sr-only">
                <tr>
                  <th scope="col" className="px-4 text-center w-12 whitespace-nowrap">NO</th>
                  <th scope="col" className="px-4 whitespace-nowrap">NAMA</th>
                  <th scope="col" className="px-4 whitespace-nowrap">NIK</th>
                  <th scope="col" className="px-4 whitespace-nowrap">ROLE</th>
                  <th scope="col" className="px-4 text-center whitespace-nowrap">STATUS AKUN</th>
                  <th scope="col" className="px-4 whitespace-nowrap">TERAKHIR KALI MASUK</th>
                  <th scope="col" className="px-4 text-center whitespace-nowrap">TINDAKAN</th>
                </tr>
              </thead>

              <tbody
                className={`block space-y-2.5 lg:table-row-group lg:space-y-0 lg:divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 transition-opacity duration-200 ${
                  isPageChanging ? 'opacity-40 pointer-events-none' : 'opacity-100'
                }`}
              >
                {isLoading && !isPageChanging ? null : users.length === 0 ? (
                  <tr className="block lg:table-row">
                    <td colSpan="7" className="block lg:table-cell py-12 text-center text-slate-400">
                      <div className="size-7 lg:size-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      </div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                        Tidak ada pengguna ditemukan
                      </span>
                      <span className="text-ui-body text-slate-400 mt-0.5 block">
                        Coba sesuaikan kata kunci pencarian atau reset filter role/status.
                      </span>
                    </td>
                  </tr>
                ) : (
                  users.map((item, idx) => {
                    const rowNumber = (currentPage - 1) * paginationMeta.limit + idx + 1;
                    const isActive = item.is_active === true;
                    const name = item.name || 'Pengguna';
                    const roleStyle = getRoleStyle(item.role);
                    const lastLogin = formatDateTimeWIB(item.last_login);

                    return (
                      <tr
                        key={item.id || item.nik}
                        className="grid group grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] gap-x-2 gap-y-0.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/35 lg:table-row lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 dark:lg:bg-transparent hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="hidden px-4 py-3.5 text-center font-medium whitespace-nowrap text-slate-400 lg:table-cell">
                          {rowNumber}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-1 row-start-1 lg:py-3.5 lg:px-4 lg:whitespace-nowrap">
                          <div className="flex items-center gap-1.5 lg:gap-3">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10.5px] shrink-0 border border-black/5 dark:border-white/10  transition-colors ${roleStyle.headerAvatar}`}
                              title={`Role: ${item.role || 'Guest'}`}
                            >
                              {getInitials(name)}
                            </div>
                            <span className="min-w-0 text-ui-body font-semibold leading-tight text-slate-800 dark:text-slate-100 lg:text-xs" title={name}>
                              {name}
                            </span>
                          </div>
                        </td>

                        <td className="col-start-1 row-start-3 min-w-0 pl-8 font-mono text-ui-meta text-slate-600 max-lg:truncate dark:text-slate-300 lg:px-4 lg:py-3.5 lg:text-xs lg:whitespace-nowrap" title={item.nik}>
                          <span className="mr-1 font-sans text-ui-label font-medium text-slate-500 dark:text-slate-400 lg:hidden">NIK</span>
                          {item.nik}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-1 row-start-2 pl-8 text-ui-meta font-semibold leading-tight text-slate-600 dark:text-slate-300 lg:px-4 lg:py-3.5 lg:text-xs lg:whitespace-nowrap">
                          {item.role || 'Guest'}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-1 row-start-4 pl-8 pt-1 text-left lg:py-3.5 lg:px-4 lg:text-center lg:whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-ui-meta font-semibold lg:text-[11px] ${
                              isActive
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-2 row-span-4 row-start-1 border-l border-slate-100 pl-2 text-ui-meta leading-tight text-slate-500 dark:border-slate-800 dark:text-slate-400 lg:px-4 lg:py-3.5 lg:text-xs lg:whitespace-nowrap">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">Terakhir Kali Masuk</span>
                          {lastLogin}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-3 row-span-4 row-start-1 self-center lg:py-3.5 lg:px-4 lg:text-center lg:whitespace-nowrap">
                          <div className="flex flex-col items-center justify-center gap-1 lg:flex-row lg:gap-1.5">
                            <button
                              onClick={() => handleOpenDetail(item)}
                              className={`${userActionButtonClass} ${userActionBlueClass}`}
                              title="Lihat Detail Profil"
                            >
                              <svg className={userActionIconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            {canManage && (
                              <button
                                onClick={() => handleOpenEdit(item)}
                                className={`${userActionButtonClass} ${userActionBlueClass}`}
                                title="Ubah Data Pengguna"
                              >
                                <svg aria-hidden="true" className={userActionIconClass} fill="none" viewBox="0 0 24 24">
                                  <path d="M13 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                  <path d="m7 14 10-10 3 3-10 10-4 1 1-4Zm11-11 1-1a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2l-1 1-3-3Z" fill="currentColor" />
                                </svg>
                              </button>
                            )}

                            {canManage && (
                              <button
                                onClick={() => handleOpenDelete(item)}
                                className={`${userActionButtonClass} border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100/60 dark:hover:bg-rose-900/40`}
                                title="Hapus Akun Pengguna"
                              >
                                <svg className={userActionIconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

          <div className="px-5 py-3.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 max-lg:text-ui-body">
            <div className="flex items-center gap-2">
              <span>
                Menampilkan{' '}
                {users.length > 0 ? (currentPage - 1) * paginationMeta.limit + 1 : 0} –{' '}
                {Math.min(
                  currentPage * paginationMeta.limit,
                  paginationMeta.total_records || users.length
                )}{' '}
                dari {paginationMeta.total_records || users.length} pengguna
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1 || isPageChanging}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition-all duration-200 cursor-pointer"
                title="Halaman Sebelumnya"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {Array.from({ length: Math.max(1, paginationMeta.total_pages || 1) }, (_, i) => i + 1).map(
                (p) => {
                  const isActive = p === currentPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      disabled={isPageChanging}
                      className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center active:scale-95 transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white  font-bold'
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
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= (paginationMeta.total_pages || 1) || isPageChanging}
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

        <UserFormModal
          isOpen={isFormModalOpen}
          onClose={() => {
            setIsFormModalOpen(false);
            setFormModalUser(null);
          }}
          user={formModalUser}
          onSuccess={() => refetch()}
        />

        <UserDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            if (!isDeleting) {
              setIsDeleteModalOpen(false);
              setDeleteModalUser(null);
            }
          }}
          user={deleteModalUser}
          onConfirm={handleConfirmDelete}
          isSubmitting={isDeleting}
        />
      </div>
    </>
  );
};

export default UsersPage;
