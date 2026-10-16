/**
 * @file LandingNavbar.jsx
 * @description Header / Top bar navigasi publik Landing Page RS Citra Husada
 */

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../../assets/images/media_1789701912967.png';
import { ThemeToggle } from '../ui/ThemeToggle';
import { AnimatedLoginButton } from '../ui/AnimatedLoginButton';

const navItems = [
  { id: 'overview', label: 'Tentang Sistem' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'benefits', label: 'Keunggulan' },
  { id: 'how-it-works', label: 'Alur Kerja' },
];

export const LandingNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  const isClickScrollingRef = useRef(false);
  const clickTimeoutRef = useRef(null);
  const navigate = useNavigate();

  // Scroll spy effect akurat menggunakan deteksi posisi focal point dalam viewport
  useEffect(() => {
    const handleScroll = () => {
      // Jika pengguna baru saja mengklik menu navigasi, jangan timpa garis aktif saat smooth scroll sedang berlangsung
      if (isClickScrollingRef.current) {
        return;
      }

      // 1. Jika pengguna berada di bagian paling atas halaman (Hero / Overview)
      if (window.scrollY < 80) {
        setActiveSection('overview');
        return;
      }

      // 2. Jika scroll sudah benar-benar mencapai ujung paling bawah halaman (CTA / Footer)
      const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 20;
      if (isAtBottom) {
        setActiveSection('how-it-works');
        return;
      }

      // 3. Focal point garis pandang baca pengguna di layar (200px dari atas viewport, tepat di bawah header 72px)
      const focalPoint = 200;
      let matchedSection = '';

      for (const item of navItems) {
        const element = document.getElementById(item.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= focalPoint && rect.bottom > focalPoint) {
            matchedSection = item.id;
            break;
          }
        }
      }

      if (matchedSection) {
        setActiveSection(matchedSection);
      } else {
        // Fallback jika sudah melewati batas bawah seksi terakhir (Alur Kerja) ke area CTA/Footer
        const lastEl = document.getElementById('how-it-works');
        if (lastEl && lastEl.getBoundingClientRect().bottom <= focalPoint) {
          setActiveSection('how-it-works');
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
    };
  }, []);

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setActiveSection(sectionId);
    setMobileMenuOpen(false);

    // Kunci scroll spy sementara (1000ms) agar animasi smooth scroll tidak melompatkan garis indikator saat melintasi seksi lain
    isClickScrollingRef.current = true;
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }
    clickTimeoutRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 1000);

    if (sectionId === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      // Header sticky setinggi 72px (h-18) diberi offset 72px agar pas di bawah navbar
      const headerOffset = 72;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Hospital Brand & System Title */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src={logoImg}
            alt="Logo RS Citra Husada"
            className="h-9 w-auto object-contain transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col text-left">
            <span className="text-sm font-extrabold text-slate-900 dark:text-white tracking-wide flex items-center gap-1.5">
              <span>SIGMA</span>
              <span className="text-indigo-600 dark:text-indigo-400">IoT</span>
            </span>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              RS Citra Husada Jember
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links dengan Garis Indikator Navigasi Aktif */}
        <nav className="hidden md:flex items-center space-x-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`font-semibold text-xs px-4 py-2 relative transition-all duration-300 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-extrabold'
                    : 'text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                <span>{item.label}</span>
                {/* Garis indikator bawah untuk seksi aktif */}
                <span
                  className={`absolute left-1/2 bottom-0 h-[3px] bg-indigo-600 dark:bg-indigo-400 rounded-full transition-all duration-300 -translate-x-1/2 ${
                    isActive ? 'w-[75%]' : 'w-0 hover:w-[40%]'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Right Actions: Theme Toggle & Login CTA */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle className="!w-9 !h-9 !rounded-lg" />
          
          <AnimatedLoginButton size="sm" text="Masuk" />
        </div>

        {/* Mobile Buttons */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle className="!w-9 !h-9 !rounded-lg" />

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle Menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 pt-3 pb-5 space-y-2 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`block px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border-l-4 border-indigo-600 dark:border-indigo-400'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <AnimatedLoginButton
              size="md"
              text="Masuk ke Sistem"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/login');
              }}
            />
          </div>
        </div>
      )}
    </header>
  );
};
