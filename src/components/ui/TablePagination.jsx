import { paginationWindow } from '../../utils/pagination';

export function TablePagination({ page, totalPages, onPageChange, disabled = false, className = '' }) {
  const { pages, showFirst, hasPreviousGap, hasNextGap, showLast } = paginationWindow(page, totalPages);
  const buttonClass = 'flex h-8 min-w-8 items-center justify-center rounded-lg border px-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  const inactiveClass = 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800';
  const ellipsis = <span aria-hidden="true" className="px-0.5 text-slate-500 dark:text-slate-400">&hellip;</span>;
  const renderPageButton = (number) => (
    <button
      key={number}
      type="button"
      aria-label={`Halaman ${number}`}
      aria-current={page === number ? 'page' : undefined}
      disabled={disabled}
      onClick={() => onPageChange(number)}
      className={`${buttonClass} ${page === number ? 'border-blue-600 bg-blue-600 text-white' : inactiveClass}`}
    >
      {number}
    </button>
  );

  return (
    <nav aria-label="Paginasi tabel" className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <button type="button" aria-label="Halaman sebelumnya" disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)} className={`${buttonClass} ${inactiveClass}`}>
        <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      {showFirst && renderPageButton(1)}
      {hasPreviousGap && ellipsis}
      {pages.map(renderPageButton)}
      {hasNextGap && ellipsis}
      {showLast && renderPageButton(totalPages)}
      <button type="button" aria-label="Halaman berikutnya" disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)} className={`${buttonClass} ${inactiveClass}`}>
        <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </nav>
  );
}
