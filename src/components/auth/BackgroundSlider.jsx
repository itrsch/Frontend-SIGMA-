/**
 * @file BackgroundSlider.jsx
 * @description Full-screen background slideshow dengan transisi fade halus & slow zoom effect
 * untuk Halaman Login Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { useState, useEffect } from 'react';
import bg1 from '../../assets/images/depan-rs.png';
import bg2 from '../../assets/images/patung-rs.png';

/**
 * Array 2 gambar background utama RS Citra Husada
 */
const backgrounds = [
  bg1,
  bg2,
];

export const BackgroundSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-slideshow interval 5 detik per gambar
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % backgrounds.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden w-full h-full pointer-events-none select-none"
    >
      {/* Background Images Layer */}
      {backgrounds.map((bgUrl, index) => {
        const isActive = index === currentIndex;

        return (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Inner div with bg-cover, bg-center, subtle blur & slow scale zoom */}
            <div
              className={`w-full h-full bg-cover bg-center filter blur-[2px] transform transition-transform duration-[7000ms] ease-out ${
                isActive ? 'scale-110' : 'scale-100'
              }`}
              style={{
                backgroundImage: `url('${bgUrl}')`,
              }}
            />
          </div>
        );
      })}

      {/* Dynamic Light/Dark Overlay Layer untuk Keterbacaan Teks & Focus Form */}
      <div className="absolute inset-0 z-20 bg-slate-100/50 dark:bg-slate-950/70 backdrop-blur-[1px] transition-colors duration-300" />
    </div>
  );
};
