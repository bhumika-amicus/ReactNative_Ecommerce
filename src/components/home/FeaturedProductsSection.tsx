import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';

import { StatusMessage } from '@/components/ui';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { ProductCard } from '@/features/products/components/ProductCard';
import { fetchProducts } from '@/features/products/services/productService';
import type { Product } from '@/features/products/types/product';
import { getFriendlyErrorMessage } from '@/services/apiClient';

const FEATURED_LIMIT = 6;
const TOP_RATING_THRESHOLD = 4.0;

/**
 * Fetches catalog products and selects the top-rated featured subset.
 */
async function fetchFeaturedProducts(signal?: AbortSignal): Promise<Product[]> {
  const data = await fetchProducts(signal);
  const topRated = data
    .filter((p) => p.rating >= TOP_RATING_THRESHOLD)
    .slice(0, FEATURED_LIMIT);
  return topRated.length > 0 ? topRated : data.slice(0, FEATURED_LIMIT);
}

type FeaturedProductsSectionProps = {
  refreshTrigger?: number;
};

export function FeaturedProductsSection({
  refreshTrigger,
}: FeaturedProductsSectionProps) {
  const router = useRouter();

  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Initial Mount & Home Refresh Lifecycle:
   * Uses a local async runner with AbortController to avoid cascading setState in effects.
   */
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        const items = await fetchFeaturedProducts(controller.signal);
        setFeatured(items);
        setError(null);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(getFriendlyErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    void loadData();

    return () => {
      controller.abort();
    };
  }, [refreshTrigger]);

  /**
   * User-triggered inline retry handler
   */
  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchFeaturedProducts();
      setFeatured(items);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Featured Products</Text>
          <Text style={styles.subtitle}>Top rated picks customers love</Text>
        </View>

        <Pressable
          onPress={() => router.push('/products')}
          hitSlop={8}
          style={styles.seeAllBtn}
          accessibilityRole="button"
        >
          <Text style={styles.seeAllText}>See All</Text>
          <ArrowRight size={14} color={Colors.light.primary} />
        </Pressable>
      </View>

      {/* State A: Loading Indicator */}
      {loading && featured.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Colors.light.primary} />
        </View>
      ) : error && featured.length === 0 ? (
        /* State B: Graceful Inline Retry (Never leave an awkward blank void on Home) */
        <StatusMessage
          variant="error"
          compact
          message={error}
          actionLabel="Retry"
          onAction={handleRetry}
        />
      ) : (
        /* State C: Horizontal Carousel */
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              style={styles.productCard}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export default FeaturedProductsSection;

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.gap,
  },
  title: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xxs,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  seeAllText: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  scrollContent: {
    paddingRight: Spacing.two,
    paddingVertical: Spacing.one,
    gap: Spacing.two,
  },
  productCard: {
    width: 190,
    maxWidth: 190,
  },
  loadingContainer: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
