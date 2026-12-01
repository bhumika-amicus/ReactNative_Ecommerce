import { useLocalSearchParams } from 'expo-router';
import { ChevronDown } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/layout/AppHeader';
import { SearchBar, StatusMessage } from '@/components/ui';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { CategoryFilterStrip } from '@/features/products/components/CategoryFilterStrip';
import { ProductGrid } from '@/features/products/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/products/components/ProductGridSkeleton';
import { SortModal } from '@/features/products/components/SortModal';
import { useClientPagination } from '@/features/products/hooks/useClientPagination';
import { useProductFilters } from '@/features/products/hooks/useProductFilters';
import { fetchProducts } from '@/features/products/services/productService';
import { ALL_CATEGORY, getSortLabel } from '@/features/products/types/filter';
import type { Product } from '@/features/products/types/product';
import { useFetch } from '@/hooks/useFetch';

const EMPTY_PRODUCTS: Product[] = [];

export default function ProductsScreen() {
  const params = useLocalSearchParams<{ autoFocus?: string }>();
  const [sortModalOpen, setSortModalOpen] = useState<boolean>(false);

  // 1. Live catalog data + pull-to-refresh + error recovery
  const {
    data: products,
    loading,
    error,
    refreshing,
    refresh,
    retry,
  } = useFetch<Product[]>(fetchProducts, { initialData: EMPTY_PRODUCTS });

  // 2. Combined search, category, and sort state (synced with route params)
  const {
    searchQuery,
    debouncedSearchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    resetFilters,
    isFiltered,
    filteredProducts,
  } = useProductFilters(products);

  // 3. Mobile infinite scroll batching (resets when debounced filterKey changes)
  const filterKey = `${selectedCategory}-${debouncedSearchQuery}-${sortBy}`;
  const {
    paginatedItems: paginatedProducts,
    hasMore,
    isLoadingMore,
    loadMore,
    resetPagination,
  } = useClientPagination(filteredProducts, filterKey);

  const handleRefresh = useCallback(() => {
    resetPagination();
    refresh();
  }, [resetPagination, refresh]);

  // 4. Derive unique categories from live catalog products
  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return [ALL_CATEGORY, ...unique];
  }, [products]);

  const activeSortLabel = getSortLabel(sortBy);

  // ─── STATE A: Full-Page Error (Only if initial load fails and 0 products exist) ───
  if (error && !loading && products.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AppHeader title="All Products" showBack />
        <StatusMessage
          variant="error"
          title="Something went wrong"
          message={error}
          actionLabel="Try Again"
          onAction={retry}
          style={styles.centeredContainer}
        />
      </SafeAreaView>
    );
  }

  // ─── STATE B: Main Catalog View (Persistent shell keeps keyboard focus stable) ───
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="All Products" showBack />

      <View style={styles.content}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search products..."
          autoFocus={params.autoFocus === 'true'}
          style={styles.searchBar}
        />

        <CategoryFilterStrip
          categories={categories}
          selectedCategory={selectedCategory}
          isFiltered={isFiltered}
          onSelectCategory={setSelectedCategory}
          onResetFilters={resetFilters}
        />

        <View style={styles.metaRow}>
          <Text style={styles.resultsCount}>
            <Text style={styles.resultsCountBold}>{filteredProducts.length}</Text>{' '}
            {filteredProducts.length === 1 ? 'result' : 'results'} sorted by{' '}
          </Text>

          <Pressable
            onPress={() => setSortModalOpen(true)}
            hitSlop={8}
            style={styles.sortTrigger}
            accessibilityRole="button"
            accessibilityLabel={`Sorted by ${activeSortLabel}. Tap to change.`}
          >
            <Text style={styles.sortHighlight}>{activeSortLabel}</Text>
            <ChevronDown size={Typography.small} color={Colors.light.primary} />
          </Pressable>
        </View>

        {loading && !refreshing ? (
          <ProductGridSkeleton count={6} />
        ) : (
          <ProductGrid
            products={paginatedProducts}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            onLoadMore={loadMore}
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            ListEmptyComponent={
              <StatusMessage
                variant="empty"
                title="No products found"
                message={
                  debouncedSearchQuery.trim()
                    ? `No products matching "${debouncedSearchQuery}"${
                        selectedCategory !== ALL_CATEGORY
                          ? ` in ${selectedCategory}`
                          : ''
                      }.`
                    : `No products available in ${selectedCategory}.`
                }
                actionLabel="Reset All Filters"
                onAction={resetFilters}
              />
            }
          />
        )}
      </View>

      <SortModal
        visible={sortModalOpen}
        activeSort={sortBy}
        onSelectSort={setSortBy}
        onClose={() => setSortModalOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.light.background,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  searchBar: {
    marginBottom: Spacing.two,
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.two,
    paddingVertical: Spacing.xs,
  },
  resultsCount: {
    fontSize: Typography.small,
    color: Colors.light.textSecondary,
    fontWeight: '500',
  },
  resultsCountBold: {
    fontWeight: '700',
    color: Colors.light.text,
  },
  sortTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  sortHighlight: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.primary,
  },
});
