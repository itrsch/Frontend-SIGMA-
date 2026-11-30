import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-900 text-slate-100">
      <div className="max-w-md w-full bg-slate-800 border border-slate-700 p-8 rounded-3xl text-center ">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mb-2 max-md:text-ui-title">
          Akses Ditolak (403)
        </h1>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          Akun Anda tidak memiliki hak akses yang mencukupi untuk membuka halaman ini.
        </p>
        <Button onClick={() => navigate('/dashboard')} variant="primary" className="rounded-xl">
          Kembali ke Dashboard
        </Button>
      </div>
    </div>
  );
};
