/**
 * @file LandingPage.jsx
 * @description Halaman Utama Publik (Landing Page) Sistem Monitoring Ruang Server RS Citra Husada
 */

import { useState } from 'react';
import { SplashScreen } from '../../components/landing/SplashScreen';
import { BackgroundSlider } from '../../components/auth/BackgroundSlider';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { HeroSection } from '../../components/landing/HeroSection';
import { MonitoringOverview } from '../../components/landing/MonitoringOverview';
import { SystemBenefits } from '../../components/landing/SystemBenefits';
import { HowItWorks } from '../../components/landing/HowItWorks';
import { LandingCTA } from '../../components/landing/LandingCTA';
import { LandingFooter } from '../../components/landing/LandingFooter';

export const LandingPage = () => {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  return (
    <>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      
      <div className={`relative min-h-screen text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300 ${showSplash ? 'overflow-hidden max-h-screen' : ''}`}>
        {/* Full-screen Background Slideshow (Sama seperti Halaman Login) */}
        <BackgroundSlider />

        <div className="relative z-10 flex flex-col min-h-screen">
          <LandingNavbar />

          <main className="flex-1">
            <HeroSection />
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
