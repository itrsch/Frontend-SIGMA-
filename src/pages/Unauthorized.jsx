import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-900 text-slate-100">
      <div className="max-w-md w-full bg-slate-800 border border-slate-700 p-8 rounded-3xl text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-100 mb-2">Akses Ditolak (403)</h1>
        <p className="text-sm text-slate-400 mb-6">
          Anda tidak memiliki hak akses yang mencukupi untuk membuka halaman ini.
        </p>
        <Button onClick={() => navigate('/dashboard')} variant="primary">
          Kembali ke Dashboard
        </Button>
      </div>
    </div>
  );
};
