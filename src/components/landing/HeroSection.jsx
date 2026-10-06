/**
 * @file HeroSection.jsx
 * @description Hero Section Landing Page RS Citra Husada dengan struktur visual terinspirasi referensi
 */

import { AnimatedLoginButton } from '../ui/AnimatedLoginButton';
import { RotatingHeroText } from './RotatingHeroText';

export const HeroSection = () => {
  return (
    <section id="overview" className="relative py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          {/* 1. Kicker / Eyebrow Text */}
          <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Kenali Sistem Monitoring
          </span>

          {/* 2. Headline Utama */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Sistem Monitoring <br className="hidden sm:inline" />
            <span className="text-indigo-600 dark:text-indigo-400">
              Ruang Server
            </span>
          </h1>

          {/* 3. Accent Line */}
          <div className="w-16 h-1 bg-indigo-600 dark:bg-indigo-500 rounded-full mx-auto my-3" />

          {/* 4. Dynamic Supporting Text */}
          <RotatingHeroText />

          {/* 5. Fixed Description Paragraph */}
          <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 font-normal max-w-2xl mx-auto leading-relaxed pt-1">
            Sistem ini membantu memantau kondisi ruang server melalui sensor yang memeriksa suhu, kelembapan, asap, pintu, gerakan, getaran, dan kebocoran air.
          </p>

          {/* 6. CTA Button */}
          <div className="pt-4 flex justify-center">
            <AnimatedLoginButton size="lg" text="Masuk ke Sistem" />
          </div>
        </div>
      </div>
    </section>
  );
};
