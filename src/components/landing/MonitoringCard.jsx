
export const MonitoringCard = ({ name, description, icon }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col text-left h-full">
      <div className="flex-1 flex flex-col">
        <div className="flex items-center gap-3 mb-2.5">
          <div className="w-9 h-9 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            {icon}
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug max-md:text-ui-subtitle">
            {name}
          </h3>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1 max-md:text-ui-body">
          {description}
        </p>
      </div>
    </div>
  );
};
