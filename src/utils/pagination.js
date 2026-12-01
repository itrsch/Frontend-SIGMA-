export function normalizePagination(meta = {}, fallbackPage = 1, fallbackLimit = 8) {
  const number = (value, fallback, minimum) => {
    const parsed = Number(value);
    return value != null && Number.isInteger(parsed) && parsed >= minimum ? parsed : fallback;
  };
  const totalRecords = number(meta.total_records ?? meta.totalRecords, 0, 0);
  const perPage = number(meta.per_page ?? meta.perPage ?? meta.limit, fallbackLimit, 1);
  return {
    currentPage: number(meta.current_page ?? meta.currentPage ?? meta.page, fallbackPage, 1),
    perPage,
    totalRecords,
    totalPages: Math.max(1, number(meta.total_pages ?? meta.totalPages, Math.ceil(totalRecords / perPage), 0)),
  };
}

export function paginationWindow(page, totalPages) {
  const count = Math.min(3, Math.max(0, totalPages));
  const start = Math.max(1, Math.min(page - 1, totalPages - count + 1));
  const end = start + count - 1;
  return {
    pages: Array.from({ length: count }, (_, index) => start + index),
    showFirst: start > 1,
    hasPreviousGap: start > 2,
    hasNextGap: end < totalPages - 1,
    showLast: end < totalPages,
  };
}
