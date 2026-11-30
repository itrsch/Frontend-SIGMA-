
import { HOW_IT_WORKS_STEPS } from '../../constants/landingData';

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 md:py-20 bg-white dark:bg-slate-950 border-y border-slate-200/80 dark:border-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3.5 mb-16 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white pb-1.5 leading-snug max-md:text-ui-title">
            Bagaimana Sistem <span className="text-blue-600 dark:text-blue-400">Bekerja?</span>
          </h2>

          <div className="w-20 h-1 bg-blue-600 mx-auto rounded-full" />

          <p className="text-slate-700 dark:text-slate-300 font-medium text-xs md:text-sm max-w-xl mx-auto leading-relaxed pt-1 max-md:text-ui-body">
            Sistem mengumpulkan data dari sensor, mengolahnya menjadi informasi, kemudian menampilkan kondisi dan peringatan kepada petugas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 relative">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col items-center text-center justify-between h-full"
            >
              <div>
                <span className="inline-block text-[10px] font-bold tracking-wider uppercase text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 mb-3">
                  {item.badge}
                </span>

                <div className="w-11 h-11 rounded-md bg-blue-600 text-white flex items-center justify-center mb-4 mx-auto">
                  {item.icon}
                </div>

                <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-2 leading-snug max-md:text-ui-subtitle">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-md:text-ui-body">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 w-full text-center">
                <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500">
                  Langkah {item.step} dari 5
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
