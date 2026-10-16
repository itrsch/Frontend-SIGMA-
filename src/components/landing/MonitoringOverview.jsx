/**
 * @file MonitoringOverview.jsx
 * @description Seksi Pemantauan Kondisi Ruang Server (6 Parameter) dengan desain terinspirasi referensi
 */

import { MONITORING_PARAMETERS } from '../../constants/landingData';
import { MonitoringCard } from './MonitoringCard';

export const MonitoringOverview = () => {
  return (
    <section id="monitoring" className="scroll-mt-20 py-16 md:py-20 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-3.5 mb-16 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white pb-1.5 leading-snug">
            Pemantauan Kondisi <span className="text-indigo-600 dark:text-indigo-400">Ruang Server</span>
          </h2>

          <div className="w-20 h-1 bg-indigo-600 mx-auto rounded-full" />

          <p className="text-slate-700 dark:text-slate-300 font-medium text-xs md:text-sm max-w-xl mx-auto leading-relaxed pt-1">
            Sistem memantau tujuh kondisi utama ruang server untuk membantu mengetahui perubahan kondisi sejak dini.
          </p>
        </div>

        {/* 7 Reusable Parameter Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7 items-stretch">
          {MONITORING_PARAMETERS.map((item) => (
            <MonitoringCard
              key={item.id}
              name={item.name}
              tag={item.tag}
              description={item.description}
              actionText={item.actionText}
              icon={item.icon}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
