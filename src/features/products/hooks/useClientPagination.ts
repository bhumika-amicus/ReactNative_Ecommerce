import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_PAGE_SIZE = 8;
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
    setIsLoadingMore(false);
  }

  // Cancel any in-flight batch timer whenever filters change or the hook unmounts
  useEffect(() => {
    return () => {
      if (loadMoreTimerRef.current) {
        clearTimeout(loadMoreTimerRef.current);
        loadMoreTimerRef.current = null;
      }
    };
  }, [filterKey]);

  const paginatedItems = useMemo(() => {
    return items.slice(0, displayLimit);
  }, [items, displayLimit]);

  const hasMore = displayLimit < items.length;

  const loadMore = useCallback(() => {
    if (isLoadingMore || displayLimit >= items.length) return;
    setIsLoadingMore(true);
    loadMoreTimerRef.current = setTimeout(() => {
      loadMoreTimerRef.current = null;
      // Increase the display limit by the page size after a short delay to simulate loading until displayLimit >= items.length (hasMore = false).
      setDisplayLimit((prev) => prev + pageSize);
      setIsLoadingMore(false);
    }, LOAD_MORE_DELAY_MS);
  }, [isLoadingMore, displayLimit, items.length, pageSize]);

  const resetPagination = useCallback(() => {
    if (loadMoreTimerRef.current) {
      clearTimeout(loadMoreTimerRef.current);
      loadMoreTimerRef.current = null;
    }
    setIsLoadingMore(false);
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
