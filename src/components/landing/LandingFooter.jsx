/**
 * @file LandingFooter.jsx
 * @description Komponen Footer sederhana untuk Landing Page RS Citra Husada dengan gaya terinspirasi referensi
 */

import logoImg from '../../assets/images/media_1789701912967.png';

export const LandingFooter = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 pb-10 border-b border-slate-800/80 text-center md:text-left">
          {/* Brand Info */}
          <div className="space-y-3 max-w-md">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <img
                src={logoImg}
                alt="Logo RS Citra Husada"
                className="h-8 w-auto object-contain"
              />
              <span className="text-base font-extrabold text-white tracking-wide">
                RS Citra Husada Jember
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Sistem untuk membantu memantau kondisi ruang server melalui tujuh parameter utama: suhu, kelembapan, asap, pintu, gerakan, getaran, dan kebocoran air.
            </p>
          </div>

          {/* Quick System Identity Badge */}
          <div className="text-center md:text-right space-y-1">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-400">
              SIGMA IoT — Sistem Monitoring Ruang Server
            </h4>
            <p className="text-xs text-slate-400 font-medium">
              Sistem Monitoring Ruang Server v1.0
            </p>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© 2026 RS Citra Husada Jember</p>
          <div className="flex items-center gap-2">
            <span>Sistem Monitoring Ruang Server</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
