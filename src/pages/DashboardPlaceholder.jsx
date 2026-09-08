import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { authService } from '../services/auth/authService';
import { showConfirmToast, showErrorToast, showSuccessToast } from '../utils/toast';

export const DashboardPlaceholder = () => {
  const { user, role, logout } = useAuth();
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleLogout = () => {
    showConfirmToast(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar dari sistem?',
      () => {
        logout();
        showSuccessToast('Anda telah berhasil keluar.', 'Logout');
      }
    );
  };

  const handleTestProtectedApi = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const res = await authService.testProtectedStatus();
      setTestResult(res);
      showSuccessToast(res.message || 'Respons sukses dari backend', 'Otentikasi Berhasil');
    } catch (err) {
      const msg = err.message || 'Gagal memanggil endpoint terproteksi.';
      showErrorToast(msg, 'Gagal Verifikasi JWT');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="min-h-screen w-full p-6 md:p-12 max-w-4xl mx-auto flex flex-col justify-center">
      <div className="bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-3xl p-8 shadow-2xl backdrop-blur-xl transition-all">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              RS Citra Husada
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Sistem Monitoring Kondisi Ruang Server
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button variant="danger" onClick={handleLogout} className="px-4 py-2 text-xs">
              Logout
            </Button>
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-700 my-6" />

        <div className="bg-slate-100 dark:bg-slate-900/70 rounded-2xl p-6 mb-6 border border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-indigo-600 dark:text-indigo-400 mb-4">
            Status Pengguna Saat Ini
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">NIK Karyawan</span>
              <strong className="text-base font-bold text-slate-900 dark:text-slate-100">
                {user?.nik || user?.username}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Role Backend</span>
              <span className="inline-block bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold mt-1">
                {role}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Status Sesi</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                ● Terautentikasi (JWT)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-100 dark:bg-slate-900/70 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Pengujian Endpoint Backend Terproteksi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Klik tombol di bawah untuk memverifikasi token JWT ke backend (`GET /api/secure/dashboard/status`).
          </p>

          <Button onClick={handleTestProtectedApi} isLoading={isTesting} disabled={isTesting}>
            Uji Koneksi JWT Backend
          </Button>

          {testResult && (
            <div className="mt-4">
              <pre className="bg-slate-950 text-indigo-400 p-4 rounded-xl text-xs overflow-x-auto border border-slate-800 font-mono">
                {JSON.stringify(testResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
