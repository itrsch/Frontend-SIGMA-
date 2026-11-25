
import { cn } from '../../utils/cn';

export const Footer = ({ className = '' }) => {
  return (
    <footer
      className={cn(
        'text-[9px] sm:text-[10px] font-semibold text-slate-600 dark:text-slate-400 text-center tracking-tighter leading-none select-none whitespace-nowrap',
        className
      )}
    >
      © 2026 Tim 2 SIGMA IoT RS Citra Husada v1.0
    </footer>
  );
};
