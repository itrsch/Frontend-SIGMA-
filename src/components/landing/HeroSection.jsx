
import { AnimatedLoginButton } from '../ui/AnimatedLoginButton';
import { RotatingHeroText } from './RotatingHeroText';

export const HeroSection = ({ active = true }) => {
  return (
    <section id="overview" className="scroll-mt-20 relative py-16 md:py-24 lg:py-28 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-full lg:w-3/5 bg-gradient-to-r from-white/95 via-white/80 to-transparent dark:from-slate-950/95 dark:via-slate-950/80 dark:to-transparent pointer-events-none transition-colors duration-300 z-0"
      />

      <div
        aria-hidden="true"
        className="absolute bottom-0 inset-x-0 h-16 sm:h-24 bg-gradient-to-b from-transparent to-white dark:to-slate-950 pointer-events-none transition-colors duration-300 z-0"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 xl:col-span-6 flex flex-col items-start text-left space-y-4 sm:space-y-5">
            <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Kenali Sistem Monitoring
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-black dark:text-white tracking-tight leading-tight">
              Sistem Monitoring <br className="hidden sm:inline" />
              <span className="text-blue-600 dark:text-blue-400">
                Ruang Server
              </span>
            </h1>

            <div className="w-16 h-1 bg-blue-600 dark:bg-blue-500 rounded-full" />

            <RotatingHeroText align="left" active={active} />

            <p className="text-xs sm:text-sm md:text-base text-black dark:text-slate-200 font-medium sm:font-semibold max-w-xl leading-relaxed pt-1 max-md:text-ui-body">
              Sistem ini membantu memantau kondisi ruang server melalui sensor yang memeriksa suhu, kelembapan, asap, pintu, gerakan, getaran, dan kebocoran air.
            </p>

            <div className="pt-2 sm:pt-4 flex justify-start">
              <AnimatedLoginButton size="lg" text="Masuk ke Sistem" />
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 min-h-[380px] items-center justify-end pointer-events-none" />
        </div>
      </div>
    </section>
  );
};
