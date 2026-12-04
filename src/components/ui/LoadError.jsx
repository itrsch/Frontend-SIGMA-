export function LoadError({ title, message, onRetry }) {
  return (
    <div className="mx-auto max-w-lg space-y-3 px-3 py-3 text-center text-xs max-lg:text-ui-body">
      <div role="alert">
        <p className="font-semibold text-slate-900 dark:text-slate-100">{title}</p>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          {message || 'Silakan coba lagi beberapa saat lagi.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
      >
        Coba lagi
      </button>
    </div>
  );
}
