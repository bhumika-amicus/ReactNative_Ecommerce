import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { StatusMessage } from '@/components/ui';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { ProductCard } from '@/features/products/components/ProductCard';
import { ProductCardSkeleton } from '@/features/products/components/ProductCardSkeleton';
import { fetchProducts } from '@/features/products/services/productService';
import { ALL_CATEGORY } from '@/features/products/types/filter';
import type { Product } from '@/features/products/types/product';
import { useFetch } from '@/hooks/useFetch';

const FEATURED_LIMIT = 6;
const TOP_RATING_THRESHOLD = 4.0;
const EMPTY_PRODUCTS: Product[] = [];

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
  onRefreshComplete?: () => void;
};

export function FeaturedProductsSection({
  refreshTrigger = 0,
  onRefreshComplete,
}: FeaturedProductsSectionProps) {
  const router = useRouter();

  const {
    data: featured,
    loading,
    error,
    retry: handleRetry,
  } = useFetch<Product[]>(fetchFeaturedProducts, {
    initialData: EMPTY_PRODUCTS,
    refreshTrigger,
    onRefreshComplete,
  });

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Featured Products</Text>
          <Text style={styles.subtitle}>Top rated picks customers love</Text>
        </View>

        <Pressable
          onPress={() =>
            router.navigate({
              pathname: '/products',
              params: { category: ALL_CATEGORY },
            })
          }
          hitSlop={8}
          style={styles.seeAllBtn}
          accessibilityRole="button"
        >
          <Text style={styles.seeAllText}>See All</Text>
          <ArrowRight size={14} color={Colors.light.primary} />
        </Pressable>
      </View>

      {/* State A: Horizontal Skeleton Placeholder */}
      {loading && featured.length === 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEnabled={false}
          contentContainerStyle={styles.scrollContent}
        >
          <ProductCardSkeleton style={styles.productCard} />
          <ProductCardSkeleton style={styles.productCard} />
        </ScrollView>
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
  container: {},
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
});
