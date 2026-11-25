
import { useNavigate } from 'react-router-dom';

export const AnimatedLoginButton = ({
  text = 'Masuk ke Sistem',
  className = '',
  showArrow = true,
  onClick,
  size = 'md',
}) => {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else {
      navigate('/login');
    }
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-6 py-2.5 text-xs sm:text-sm gap-2.5',
    lg: 'px-8 py-3.5 text-xs sm:text-sm gap-2.5',
    xl: 'px-8 py-4 text-xs sm:text-sm gap-2.5',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`
        relative inline-flex items-center justify-center font-semibold rounded-full overflow-hidden group
        bg-transparent border border-blue-600 dark:border-blue-500
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900
        active:scale-[0.98] transition-transform duration-150 motion-reduce:transform-none cursor-pointer
        ${sizeClasses[size] || sizeClasses.md}
        ${className}
      `}
      aria-label={text}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 bg-blue-600 dark:bg-blue-500 transition-transform duration-200 ease-out motion-reduce:transition-none pointer-events-none z-0"
      />

      <span className="relative z-10 flex items-center justify-center gap-2 text-blue-600 dark:text-blue-400 group-hover:text-white group-focus-visible:text-white transition-colors duration-200 motion-reduce:transition-none">
        <span>{text}</span>
        {showArrow && (
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </span>
        )}
      </span>
    </button>
  );
};

export default AnimatedLoginButton;
