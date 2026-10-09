import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/ui/Badge';

export const UsersPage = () => {
  return (
    <AppLayout>
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-3xl mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <div>
          <Badge status="IN_PROGRESS" className="mb-2">Dalam Pengembangan</Badge>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            User & Manajemen RBAC
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
            Halaman pengelolaan pengguna, role NIK, dan matriks hak akses karyawan sedang disiapkan.
          </p>
        </div>
      </div>
    </AppLayout>
  );
};
