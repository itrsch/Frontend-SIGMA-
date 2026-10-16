/**
 * @file LandingCTA.jsx
 * @description Seksi Call To Action (CTA) bagian bawah Landing Page dengan gaya banner terinspirasi referensi
 */

import { AnimatedLoginButton } from '../ui/AnimatedLoginButton';

export const LandingCTA = () => {
  return (
    <section className="py-16 md:py-20 bg-white dark:bg-slate-950 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 sm:p-12 text-center text-white">
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
              Siap Memantau Kondisi Ruang Server?
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Akses sistem untuk melihat kondisi sensor, peringatan, dan informasi terbaru ruang server.
            </p>

            <div className="pt-3 flex justify-center">
              <AnimatedLoginButton
                size="lg"
                text="Masuk ke Sistem"
                className="border-indigo-400 text-indigo-300 dark:border-indigo-400 dark:text-indigo-300"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
