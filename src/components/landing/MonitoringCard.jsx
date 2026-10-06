/**
 * @file MonitoringCard.jsx
 * @description Card Reusable parameter monitoring dengan karakter visual terinspirasi dari referensi
 */

export const MonitoringCard = ({ name, tag, description, icon, actionText }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between text-left h-full">
      <div className="flex-1 flex flex-col">
        {/* Card Header Tag */}
        {tag && (
          <span className="inline-block self-start text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 mb-3">
            {tag}
          </span>
        )}

        {/* Icon & Parameter Name Header */}
        <div className="flex items-center gap-3 mb-2.5">
          <div className="w-9 h-9 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            {icon}
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {name}
          </h3>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
          {description}
        </p>
      </div>

      {/* Card Footer Status Indicator Line */}
      <div className="pt-3 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
        <span>Parameter Utama</span>
        <span className="text-indigo-600 dark:text-indigo-400 font-semibold inline-flex items-center gap-1">
          <span>{actionText || 'Terintegrasi →'}</span>
        </span>
      </div>
    </div>
  );
};
