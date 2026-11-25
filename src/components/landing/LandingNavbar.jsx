
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../../assets/images/media_1789701912967.png';
import { ThemeToggle } from '../ui/ThemeToggle';

const navItems = [
  { id: 'overview', label: 'Tentang' },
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

  // Tentukan menu aktif dari bagian yang melintasi titik acuan di layar.
  useEffect(() => {
    const handleScroll = () => {
      if (isClickScrollingRef.current) return;

      if (window.scrollY < 80) {
        setActiveSection('overview');
        return;
      }

      const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 20;
      if (isAtBottom) {
        setActiveSection('how-it-works');
        return;
      }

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
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
        
        <Link to="/" className="flex items-center gap-3 sm:gap-3.5 group shrink-0">
          <img
            src={logoImg}
            alt="Logo RS Citra Husada"
            className="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col text-left">
            <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-wide flex items-center gap-1.5 leading-tight">
              <span>SIGMA</span>
              <span className="text-blue-600 dark:text-blue-400">IoT</span>
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 leading-tight">
              RS Citra Husada Jember
            </span>
          </div>
        </Link>

        <div className="hidden md:flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#1f4bd0] pl-4 pr-3 text-white shadow-[0_4px_10px_rgba(15,45,110,0.28)] lg:gap-3 lg:pl-12 lg:pr-4">
          <nav aria-label="Navigasi landing page" className="flex items-center gap-1 lg:gap-1.5">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex h-[30px] items-center rounded-full px-3 text-xs font-medium whitespace-nowrap transition-colors lg:px-4 lg:text-sm ${
                    isActive
                      ? 'bg-white text-[#2563eb]'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div aria-hidden="true" className="h-5 w-px bg-white/20" />

          <div className="flex items-center gap-2">
            <ThemeToggle className="!size-9 !rounded-full !border-[3px] !border-[#3978f4] !bg-white/10 !text-white hover:!bg-white/20" />

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="flex h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-xs font-semibold text-[#2563eb] transition-colors hover:bg-blue-50 lg:text-sm"
            >
              <span>Masuk</span>
              <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle className="!w-9 !h-9 !rounded-xl" />

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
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

      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 pt-3 pb-5 space-y-2  animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 bg-blue-50 dark:bg-slate-800/60 rounded-2xl mb-3">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`block px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#2563eb] text-white font-bold '
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/login');
              }}
              className="w-full py-2.5 px-4 text-xs font-bold rounded-xl bg-[#2563eb] text-white hover:bg-[#1d4ed8] active:scale-95 transition-all  flex items-center justify-center gap-2"
            >
              <span>Masuk ke Sistem</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
