import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';

import { ALL_CATEGORY, type ProductSortOption } from '../types/filter';
import type { Product } from '../types/product';
import { filterAndSortProducts } from '../utils/filterProducts';


export function useProductFilters(products: Product[]) {
  const params = useLocalSearchParams<{ category?: string; search?: string }>();

  // 1. Filter States (initialized from route params if user navigated with them)
  const [searchQuery, setSearchQuery] = useState<string>(params.search ?? '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.category ?? ALL_CATEGORY
  );
  const [sortBy, setSortBy] = useState<ProductSortOption | null>(null);

  const [prevParams, setPrevParams] = useState({
    category: params.category,
    search: params.search,
  });

  if (
    params.category !== prevParams.category ||
    params.search !== prevParams.search
  ) {
    setPrevParams({ category: params.category, search: params.search });
    if (params.category !== undefined) {
      setSelectedCategory(params.category);
    }
    if (params.search !== undefined) {
      setSearchQuery(params.search);
    }
  }

  const debouncedSearch = useDebounce(searchQuery);
  // Reset filtering immediately when search is cleared; debounce active typing
  const effectiveSearchQuery = searchQuery.trim() === '' ? '' : debouncedSearch;

  // 3. Resets all filters back to the default catalog view
  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory(ALL_CATEGORY);
    setSortBy(null);
  }, []);

  // 4. Flag indicating whether any non-default filter is currently active
  const isFiltered =
    searchQuery.trim() !== '' ||
    selectedCategory !== ALL_CATEGORY ||
    sortBy !== null;

  // 5. Memoized filter and sort execution (runs on debounced query, not every keystroke)
  const filteredProducts = useMemo(() => {
    return filterAndSortProducts(products, {
      searchQuery: effectiveSearchQuery,
      category: selectedCategory,
      sortBy,
    });
  }, [products, effectiveSearchQuery, selectedCategory, sortBy]);

  return {
    searchQuery,
    debouncedSearchQuery: effectiveSearchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    resetFilters,
    isFiltered,
    filteredProducts,
  };
}

