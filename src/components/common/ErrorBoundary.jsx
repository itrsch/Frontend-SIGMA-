import React from 'react';
import { clearAllChunkReloadMarks, isChunkLoadError } from '../../utils/lazyWithRetry';

/* Tampilkan pesan cadangan ketika komponen gagal dirender. */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary tertangkap:', error, errorInfo);
  }

  handleReload = () => {
    clearAllChunkReloadMarks();
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const chunkError = isChunkLoadError(this.state.error);
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-slate-900 dark:text-slate-100 font-sans">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6  text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {chunkError ? 'Pembaruan Tampilan Diperlukan' : 'Terjadi Kendala Tampilan'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {chunkError
                  ? 'Modul halaman gagal dimuat karena pembaruan aplikasi atau gangguan koneksi sementara. Silakan muat ulang halaman.'
                  : 'Sistem mengalami kesalahan sementara saat merender tampilan. Silakan muat ulang halaman.'}
              </p>
            </div>
            {this.state.error?.message && (
              <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-left text-xs font-mono text-rose-600 dark:text-rose-400 break-all max-h-24 overflow-y-auto">
                {this.state.error.message}
              </div>
            )}
            <div className="flex gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold  transition-colors cursor-pointer"
              >
                Muat Ulang Halaman
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
