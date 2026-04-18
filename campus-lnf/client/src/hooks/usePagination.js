/**
 * hooks/usePagination.js
 * Generic client-side pagination hook.
 *
 * Usage:
 *   const { page, totalPages, paginated, goTo, next, prev } = usePagination(items, 12);
 */

import { useState, useMemo, useEffect } from 'react';

export function usePagination(items = [], pageSize = 12) {
  const [page, setPage] = useState(1);

  // Reset to page 1 whenever the item list changes (e.g. filter applied)
  useEffect(() => { setPage(1); }, [items]);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const goTo  = (n) => setPage(Math.min(Math.max(1, n), totalPages));
  const next  = () => goTo(page + 1);
  const prev  = () => goTo(page - 1);

  return { page, totalPages, paginated, goTo, next, prev };
}
