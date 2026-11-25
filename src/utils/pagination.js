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
