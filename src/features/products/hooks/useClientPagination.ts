import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const DEFAULT_PAGE_SIZE = 8;
const LOAD_MORE_DELAY_MS = 350;

/**
 * Slices an in-memory catalog into mobile infinite-scroll batches and resets
 * back to the first page whenever the filterKey changes.
 */
export function useClientPagination<T>(
  items: T[],
  filterKey: string,
  pageSize: number = DEFAULT_PAGE_SIZE
) {
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  const [displayLimit, setDisplayLimit] = useState<number>(pageSize);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const loadMoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setDisplayLimit(pageSize);
  }

  useEffect(() => {
    return () => {
      if (loadMoreTimerRef.current) {
        clearTimeout(loadMoreTimerRef.current);
      }
    };
  }, []);

  const paginatedItems = useMemo(() => {
    return items.slice(0, displayLimit);
  }, [items, displayLimit]);

  const hasMore = displayLimit < items.length;

  const loadMore = useCallback(() => {
    if (isLoadingMore || displayLimit >= items.length) return;
    setIsLoadingMore(true);
    loadMoreTimerRef.current = setTimeout(() => {
      setDisplayLimit((prev) => prev + pageSize);
      setIsLoadingMore(false);
    }, LOAD_MORE_DELAY_MS);
  }, [isLoadingMore, displayLimit, items.length, pageSize]);

  const resetPagination = useCallback(() => {
    setDisplayLimit(pageSize);
  }, [pageSize]);

  return {
    paginatedItems,
    hasMore,
    isLoadingMore,
    loadMore,
    resetPagination,
  };
}
