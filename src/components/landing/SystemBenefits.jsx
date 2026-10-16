/**
 * @file SystemBenefits.jsx
 * @description Seksi Manfaat Sistem Monitoring Terintegrasi RS Citra Husada dengan karakter visual terinspirasi referensi
 */

import { SYSTEM_BENEFITS } from '../../constants/landingData';

export const SystemBenefits = () => {
  return (
    <section id="benefits" className="scroll-mt-20 py-20 md:py-24 bg-white dark:bg-slate-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3.5 mb-16 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white pb-1.5 leading-snug">
            Monitoring yang <span className="text-indigo-600 dark:text-indigo-400">Terintegrasi</span>
          </h2>

          <div className="w-20 h-1 bg-indigo-600 mx-auto rounded-full" />

          <p className="text-slate-700 dark:text-slate-300 font-medium text-xs md:text-sm max-w-xl mx-auto leading-relaxed pt-1">
            Semua informasi penting tentang kondisi ruang server dapat dipantau melalui satu sistem.
          </p>
        </div>

        {/* 4 Benefits Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {SYSTEM_BENEFITS.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-lg p-6 border border-slate-200 dark:border-slate-800 text-left grid grid-rows-subgrid row-span-4 gap-y-3 content-start"
            >
              {/* Upper Portion (Icon + Title + Description) */}
              <div className="contents">
                {/* Header Icon */}
                <div className="w-10 h-10 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  {item.icon || (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-5 self-start">
                  {item.title}
                </h3>

                {/* Description */}
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-5">
                  {item.description}
                </p>
              </div>

              {/* Bottom Portion: Feature Highlights List (Aligned Border Top) */}
              <div className="flex flex-col gap-2 self-start pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-5">
                  {item.highlightsHeader || 'Informasi yang tersedia:'}
                </p>
                <ul className="flex flex-col gap-1">
                  {item.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                        <svg className="w-2 h-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="leading-[18px]">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
