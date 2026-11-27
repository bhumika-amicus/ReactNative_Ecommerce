import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { getFriendlyErrorMessage } from '@/services/apiClient';
import { fetchProducts } from '../services/productService';
import type { Product } from '../types/product';

/**
 * Manages fetching, error handling, retry, and pull-to-refresh for the product catalog.
 * Automatically aborts any in-flight requests when unmounted and keeps existing items
 * visible if a pull-to-refresh fails.
 */
export function useCatalogProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const hasDataRef = useRef<boolean>(false);
  const reloadControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitial() {
      try {
        const data = await fetchProducts(controller.signal);
        hasDataRef.current = data.length > 0;
        setProducts(data);
        setError(null);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(getFriendlyErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadInitial();

    return () => {
      controller.abort();
      reloadControllerRef.current?.abort();
    };
  }, []);

  const reload = useCallback(async (isPullToRefresh: boolean) => {
    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      if (!isPullToRefresh) {
        setLoading(true);
        setError(null);
      }

      const data = await fetchProducts(controller.signal);
      hasDataRef.current = data.length > 0;
      setProducts(data);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;

      const message = getFriendlyErrorMessage(err);
      if (isPullToRefresh && hasDataRef.current) {
        Alert.alert('Refresh Failed', message);
      } else {
        setError(message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    void reload(true);
  }, [reload]);

  const retry = useCallback(() => {
    void reload(false);
  }, [reload]);

  return {
    products,
    loading,
    error,
    refreshing,
    refresh,
    retry,
  };
}
