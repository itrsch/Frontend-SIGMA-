import { AppLayout } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';

export const RestorePage = () => {
  return (
    <AppLayout>
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-3xl mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="10.5" cy="5.5" rx="6.5" ry="2.5" />
            <path d="M4 5.5v4c0 1.38 2.91 2.5 6.5 2.5.9 0 1.76-.07 2.54-.2" />
            <path d="M4 9.5v4c0 1.38 2.91 2.5 6.5 2.5.35 0 .69-.01 1.02-.04" />
            <path d="M4 13.5v4c0 1.38 2.91 2.5 6.5 2.5.75 0 1.47-.05 2.14-.14" />
            <path d="M17 5.5v4.5" />
            <path d="M15.2 18.2a3.3 3.3 0 1 0 .6-4.1L14.5 15.3" />
            <path d="M14.5 12.6v2.7h2.7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Restore</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Halaman pemulihan cadangan data.
        </p>
        <div>
          <Badge status="IN_PROGRESS">Fitur Dalam Pengembangan</Badge>
        </div>
      </div>
    </AppLayout>
  );
};
