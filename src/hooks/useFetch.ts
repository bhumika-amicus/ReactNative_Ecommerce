import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { getFriendlyErrorMessage } from '@/services/apiClient';

export interface UseFetchOptions<T> {
  initialData: T;
  enabled?: boolean;
  refreshTrigger?: number;
  onRefreshComplete?: () => void;
}

function hasValue<T>(data: T): boolean {
  if (Array.isArray(data)) return data.length > 0;
  return data !== null && data !== undefined;
}

type FetchExecutionParams<T> = {
  fetcher: (signal: AbortSignal) => Promise<T>;
  signal: AbortSignal;
  isPullToRefresh: boolean;
  hasExistingData: () => boolean;
  onSuccess: (result: T) => void;
  onError: (message: string) => void;
  onComplete: () => void;
};

/**
 * Shared async request runner handling AbortError filtering and non-destructive refresh errors.
 */
async function executeFetchRequest<T>({
  fetcher,
  signal,
  isPullToRefresh,
  hasExistingData,
  onSuccess,
  onError,
  onComplete,
}: FetchExecutionParams<T>): Promise<void> {
  try {
    const result = await fetcher(signal);
    onSuccess(result);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') return;

    const message = getFriendlyErrorMessage(err);
    if (isPullToRefresh && hasExistingData()) {
      Alert.alert('Refresh Failed', message);
    } else {
      onError(message);
    }
  } finally {
    if (!signal.aborted) {
      onComplete();
    }
  }
}

/**
 * Reusable async data-fetching hook with AbortController cleanup, retry,
 * pull-to-refresh handling, and non-destructive refresh failure alerts.
 */
export function useFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  options: UseFetchOptions<T>
) {
  const {
    initialData,
    enabled = true,
    refreshTrigger = 0,
    onRefreshComplete,
  } = options;

  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const hasDataRef = useRef<boolean>(hasValue(initialData));
  const manualControllerRef = useRef<AbortController | null>(null);

  const buildRequestParams = useCallback(
    (signal: AbortSignal, isPullToRefresh: boolean): FetchExecutionParams<T> => ({
      fetcher,
      signal,
      isPullToRefresh,
      hasExistingData: () => hasDataRef.current,
      onSuccess: (result) => {
        hasDataRef.current = hasValue(result);
        setData(result);
        setError(null);
      },
      onError: setError,
      onComplete: () => {
        setLoading(false);
        setRefreshing(false);
        if (isPullToRefresh) {
          onRefreshComplete?.();
        }
      },
    }),
    [fetcher, onRefreshComplete]
  );

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    void executeFetchRequest(
      buildRequestParams(controller.signal, refreshTrigger > 0)
    );

    return () => {
      controller.abort();
      manualControllerRef.current?.abort();
    };
  }, [enabled, refreshTrigger, buildRequestParams]);

  const runManualFetch = useCallback(
    (isPullToRefresh: boolean) => {
      if (!enabled) return;

      manualControllerRef.current?.abort();
      const controller = new AbortController();
      manualControllerRef.current = controller;

      if (!isPullToRefresh) {
        setLoading(true);
        setError(null);
      }

      void executeFetchRequest(
        buildRequestParams(controller.signal, isPullToRefresh)
      );
    },
    [enabled, buildRequestParams]
  );

  const refresh = useCallback(() => {
    setRefreshing(true);
    runManualFetch(true);
  }, [runManualFetch]);

  const retry = useCallback(() => {
    runManualFetch(false);
  }, [runManualFetch]);

  return {
    data,
    loading,
    error,
    refreshing,
    refresh,
    retry,
  };
}
