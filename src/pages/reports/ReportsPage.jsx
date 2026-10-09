import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/ui/Badge';

export const ReportsPage = () => {
  return (
    <AppLayout>
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-3xl mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <Badge status="IN_PROGRESS" className="mb-2">Dalam Pengembangan</Badge>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Laporan & Rekapitulasi Data
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
            Halaman rekapitulasi data sensor historis dan fitur ekspor laporan mingguan/bulanan/tahunan sedang disiapkan.
          </p>
        </div>
      </div>
    </AppLayout>
  );
};
