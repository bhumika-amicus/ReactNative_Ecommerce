import { type ComponentRef, useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  FlatListProps,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors, Spacing, Typography } from '@/constants/theme';
import { ProductCard } from '@/features/products/components/ProductCard';
import type { Product } from '@/features/products/types/product';

type ProductGridProps = {
  products: Product[];
  refreshing?: boolean;
  onRefresh?: () => void;
  ListEmptyComponent?: FlatListProps<Product>['ListEmptyComponent'];
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  scrollResetKey?: string;
};

export function ProductGrid({
  products,
  refreshing = false,
  onRefresh,
  ListEmptyComponent,
  onLoadMore,
  isLoadingMore = false,
  hasMore = false,
  scrollResetKey,
}: ProductGridProps) {
  const listRef = useRef<ComponentRef<typeof FlatList<Product>>>(null);

  useEffect(() => {
    if (scrollResetKey === undefined) return;
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [scrollResetKey]);
  /**
   * Day 6 Optimization: Memoize renderItem to prevent re-allocating a new anonymous
   * function on every parent render or scroll tick, allowing FlatList to recycle cells smoothly.
   */
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Product>) => <ProductCard product={item} />,
    []
  );

  /**
   * KeyExtractor guarantees a stable, unique string ID for FlatList virtualization.
   */
  const keyExtractor = useCallback((item: Product) => item.id, []);

  /**
   * Assignment 12: Mobile-First Pagination Footer.
   * - Shows a spinner while fetching the next batch.
   * - Shows a subtle completion divider when all products have loaded.
   */
  const renderFooter = useCallback(() => {
    if (products.length === 0) return null;

    if (isLoadingMore) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color={Colors.light.primary} />
          <Text style={styles.footerLoadingText}>Loading more products...</Text>
        </View>
      );
    }

    if (!hasMore && products.length > 0) {
      return (
        <View style={styles.footerContainer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerEndText}>
            {"You've reached the end of the catalog"}
          </Text>
          <View style={styles.footerLine} />
        </View>
      );
    }

    return null;
  }, [products.length, isLoadingMore, hasMore]);

  return (
    <FlatList
      ref={listRef}
      data={products}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={2}
      columnWrapperStyle={products.length > 0 ? styles.row : undefined}
      contentContainerStyle={[
        styles.content,
        products.length === 0 && styles.emptyContent,
      ]}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={renderFooter}
      onEndReached={hasMore && !isLoadingMore ? onLoadMore : undefined}
      onEndReachedThreshold={0.4}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={4}
      maxToRenderPerBatch={4}
      windowSize={5}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.light.primary}
            colors={[Colors.light.primary]}
            progressBackgroundColor={Colors.light.surface}
          />
        ) : undefined
      }
    />
  );
}

export default ProductGrid;

const styles = StyleSheet.create({
  row: {
    gap: Spacing.gap,
  },
  content: {
    gap: Spacing.gap,
    paddingBottom: Spacing.five,
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.four,
    gap: Spacing.two,
  },
  footerLoadingText: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  footerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.light.border,
  },
  footerEndText: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    fontWeight: '500',
    paddingHorizontal: Spacing.xs,
  },
});
