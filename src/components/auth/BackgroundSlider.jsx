/**
 * @file BackgroundSlider.jsx
 * @description Full-screen background slideshow dengan transisi fade halus & slow zoom effect untuk Landing Page & Login Page
 */

import { useState, useEffect } from 'react';
import bg1 from '../../assets/images/depan-rs.png';
import bg2 from '../../assets/images/patung-rs.png';

const backgrounds = [bg1, bg2];

export const BackgroundSlider = ({ className = '', overlayClassName = '', fixed = true, active = true }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-slideshow interval 5 detik per gambar
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % backgrounds.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [active]);

  return (
    <div
      aria-hidden="true"
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 z-0 overflow-hidden w-full h-full pointer-events-none select-none ${className}`}
    >
      {backgrounds.map((bgUrl, index) => {
        const isActive = index === currentIndex;

        return (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <div
              className={`w-full h-full bg-cover bg-center transform transition-transform duration-[7000ms] ease-out ${
                isActive ? 'scale-110' : 'scale-100'
              }`}
              style={{
                backgroundImage: `url(${bgUrl})`,
              }}
            />
          </div>
        );
      })}

      {/* Layer overlay gelap adaptif khusus dark mode agar teks tetap kontras, tanpa overlay putih dan blur di mode terang agar transisi gambar animasi terlihat jelas */}
      <div className={`absolute inset-0 z-20 dark:bg-slate-950/75 transition-colors duration-300 ${overlayClassName}`} />
    </div>
  );
};

export default BackgroundSlider;
