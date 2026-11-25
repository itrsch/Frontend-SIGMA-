import Wave from './Wave';

export const LoadingSpinner = ({ label, size = 36, className = '' }) => {
  return (
    <div className={`grid min-h-40 place-items-center ${className}`}>
      <Wave label={label} size={size} />
    </div>
  );
};

export function PageLoading({ label }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="sticky top-16 grid h-[calc(100dvh-4rem)] place-items-center">
        <div className="grid size-16 place-items-center rounded-2xl bg-slate-50 dark:bg-slate-950">
          <Wave size={36} label={label} />
        </div>
      </div>
    </div>
  );
}
