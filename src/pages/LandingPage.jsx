
import { useCallback, useLayoutEffect, useState } from 'react';
import { SplashScreen } from '../components/landing/SplashScreen';
import { BackgroundSlider } from '../components/auth/BackgroundSlider';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { MonitoringOverview } from '../components/landing/MonitoringOverview';
import { SystemBenefits } from '../components/landing/SystemBenefits';
import { HowItWorks } from '../components/landing/HowItWorks';
import { LandingCTA } from '../components/landing/LandingCTA';
import { LandingFooter } from '../components/landing/LandingFooter';

export const LandingPage = () => {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashFinish = useCallback(() => setShowSplash(false), []);

  useLayoutEffect(() => {
    if (!showSplash) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => { root.style.overflow = previousOverflow; };
  }, [showSplash]);

  return (
    <>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      <div inert={showSplash} className="relative min-h-screen text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300 bg-white dark:bg-slate-950">
        <LandingNavbar />

        <div className="relative z-0 overflow-hidden">
          <BackgroundSlider fixed={false} active={!showSplash} />
          <HeroSection active={!showSplash} />
        </div>

        <div className="relative z-10 bg-white dark:bg-slate-950 transition-colors duration-300 flex-1">
          <main>
            <MonitoringOverview />
            <SystemBenefits />
            <HowItWorks />
            <LandingCTA />
          </main>

          <LandingFooter />
        </div>
      </div>
    </>
  );
};
