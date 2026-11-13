import { AppLayout } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';

export const FingerAccessPage = () => {
  return (
    <AppLayout>
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-3xl mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.5 18.5H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v4" />
            <path d="M3 8.5h15" />
            <circle cx="5.75" cy="6.25" r="0.65" fill="currentColor" stroke="none" />
            <circle cx="8" cy="6.25" r="0.65" fill="currentColor" stroke="none" />
            <circle cx="10.25" cy="6.25" r="0.65" fill="currentColor" stroke="none" />
            <path d="M13.8 19.5c0-2.6 1.4-4.7 3.2-4.7s3.2 2.1 3.2 4.7" />
            <path d="M15.5 20.5c0-1.9.7-3.2 1.5-3.2s1.5 1.3 1.5 3.2" />
            <path d="M17 20.5v-1.2" />
            <path d="M12.3 17.2c.4-2.5 2.2-4.3 4.7-4.3 2.2 0 4 1.5 4.5 3.8" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Finger Access</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Halaman manajemen akses sidik jari dan autentikasi pintu ruang server.
        </p>
        <div>
          <Badge status="IN_PROGRESS">Fitur Dalam Pengembangan</Badge>
        </div>
      </div>
    </AppLayout>
  );
};
