import { useLocalSearchParams } from 'expo-router';
import {
  Check,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react-native';
import { type ComponentRef, useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { Button, QuantitySelector, StatusMessage } from '@/components/ui';
import {
  Colors,
  LineHeight,
  Radius,
  Spacing,
  Typography,
} from '@/constants/theme';
import { MAX_CART_ITEM_QUANTITY, useCart } from '@/context/CartContext';
import { ProductDetailSkeleton } from '@/features/products/components/ProductDetailSkeleton';
import { ProductImageGallery } from '@/features/products/components/ProductImageGallery';
import { ProductReviewsSection } from '@/features/products/components/ProductReviewsSection';
import { fetchProductById } from '@/features/products/services/productService';
import { formatCategoryLabel } from '@/features/products/types/filter';
import type { Product } from '@/features/products/types/product';
import { useFetch } from '@/hooks/useFetch';
import { useTransientFlag } from '@/hooks/useTransientFlag';
import { formatPrice } from '@/utils/format';

const POLICY_CONFIG = [
  { key: 'shippingInformation', icon: Truck },
  { key: 'warrantyInformation', icon: ShieldCheck },
  { key: 'returnPolicy', icon: RotateCcw },
] as const;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const reviewsOffsetRef = useRef(0);
  const { active: isAdded, trigger: triggerAddedFeedback } = useTransientFlag();

  const fetchDetail = useCallback(
    (signal: AbortSignal) => fetchProductById(id, signal),
    [id]
  );

  const {
    data: product,
    loading,
    error,
    retry: handleRetry,
  } = useFetch<Product | null>(fetchDetail, {
    initialData: null,
    enabled: Boolean(id),
  });

  if (loading) {
    return (
      <ScreenLayout title="Product Details" showBack showCart>
        <ProductDetailSkeleton />
      </ScreenLayout>
    );
  }

  if (error || !product) {
    const isNotFound =
      error?.toLowerCase().includes('not find') || error?.includes('404');

    return (
      <ScreenLayout title="Product Details" showBack showCart>
        <StatusMessage
          variant="error"
          title={isNotFound ? 'Product Not Found' : 'Something went wrong'}
          message={
            error ?? "We couldn't load the product you're looking for."
          }
          actionLabel="Try Again"
          onAction={handleRetry}
          style={styles.centeredContainer}
        />
      </ScreenLayout>
    );
  }

  const totalPrice = product.price * quantity;
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];
  const isLowStock =
    product.availabilityStatus?.toLowerCase().includes('low') ||
    product.availabilityStatus?.toLowerCase().includes('out');

  const handleAddToCart = () => {
    addToCart(product, quantity);
    triggerAddedFeedback();
  };

  const handleReviewsExpand = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, reviewsOffsetRef.current - Spacing.three),
        animated: true,
      });
    });
  };

  return (
    <ScreenLayout
      title="Product Details"
      showBack
      showCart
      edges={['top', 'bottom']}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ProductImageGallery images={gallery} />

        <View style={styles.infoSection}>
          <View style={styles.metaRow}>
            <View style={styles.badgeGroup}>
              <View style={styles.categoryPill}>
                <Text style={styles.categoryText}>
                  {formatCategoryLabel(product.category)}
                </Text>
              </View>
              {product.brand && (
                <Text style={styles.brandText}>{product.brand}</Text>
              )}
            </View>

            <View style={styles.ratingBadge}>
              <Star
                size={14}
                color={Colors.light.star}
                fill={Colors.light.star}
              />
              <Text style={styles.ratingScore}>{product.rating}</Text>
            </View>
          </View>

          <Text style={styles.title}>{product.title}</Text>

          <View style={styles.priceContainer}>
            <View style={styles.priceRow}>
              <Text style={styles.price}>{formatPrice(product.price)}</Text>
              {product.availabilityStatus && (
                <View
                  style={[
                    styles.stockBadge,
                    isLowStock ? styles.stockBadgeWarn : styles.stockBadgeOk,
                  ]}
                >
                  <Text
                    style={[
                      styles.stockText,
                      isLowStock ? styles.stockTextWarn : styles.stockTextOk,
                    ]}
                  >
                    {product.availabilityStatus}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.taxInclusive}>Inclusive of all taxes</Text>
          </View>

          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionHeading}>About this product</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {POLICY_CONFIG.some(({ key }) => Boolean(product[key])) && (
            <View style={styles.policyContainer}>
              {POLICY_CONFIG.map(({ key, icon: Icon }) => {
                const text = product[key];
                if (!text) return null;

                return (
                  <View key={key} style={styles.policyRow}>
                    <Icon size={15} color={Colors.light.primary} />
                    <Text style={styles.policyText}>{text}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View
          onLayout={(e) => {
            reviewsOffsetRef.current = e.nativeEvent.layout.y;
          }}
        >
          <ProductReviewsSection
            reviews={product.reviews}
            averageRating={product.rating}
            onExpand={handleReviewsExpand}
          />
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.stepperWrapper}>
          <Text style={styles.stepperLabel}>Qty:</Text>
          <QuantitySelector
            quantity={quantity}
            onIncrease={() =>
              setQuantity((q) => Math.min(MAX_CART_ITEM_QUANTITY, q + 1))
            }
            onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
            min={1}
            max={MAX_CART_ITEM_QUANTITY}
          />
        </View>

        <View style={styles.ctaButtonWrapper}>
          <Button
            title={isAdded ? 'Added' : `Add • ${formatPrice(totalPrice)}`}
            variant={isAdded ? 'success' : 'primary'}
            size="md"
            icon={({ color, size }) =>
              isAdded ? (
                <Check size={size} color={color} />
              ) : (
                <ShoppingBag size={size} color={color} />
              )
            }
            onPress={handleAddToCart}
          />
        </View>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.four,
  },
  infoSection: {
    marginTop: Spacing.three,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.card,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
    gap: Spacing.two,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  categoryPill: {
    backgroundColor: Colors.light.backgroundElement,
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
  },
  categoryText: {
    fontSize: Typography.badge,
    fontWeight: '700',
    color: Colors.light.primary,
    textTransform: 'uppercase',
  },
  brandText: {
    fontSize: Typography.caption,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  ratingScore: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.text,
  },
  title: {
    fontSize: Typography.heading,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.two,
  },
  priceContainer: {
    marginBottom: Spacing.three,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  price: {
    fontSize: Typography.heading,
    fontWeight: '700',
    color: Colors.light.primary,
  },
  stockBadge: {
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
  },
  stockBadgeOk: {
    backgroundColor: Colors.light.promos.blue.bg,
  },
  stockBadgeWarn: {
    backgroundColor: Colors.light.promos.amber.bg,
  },
  stockText: {
    fontSize: Typography.micro,
    fontWeight: '700',
  },
  stockTextOk: {
    color: Colors.light.primary,
  },
  stockTextWarn: {
    color: Colors.light.promos.amber.accent,
  },
  taxInclusive: {
    fontSize: Typography.micro,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xxs,
  },
  descriptionContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.three,
  },
  sectionHeading: {
    fontSize: Typography.body,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.one,
  },
  description: {
    fontSize: Typography.small,
    color: Colors.light.textSecondary,
    lineHeight: LineHeight.body,
  },
  policyContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    marginTop: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.sm,
  },
  policyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  policyText: {
    fontSize: Typography.caption,
    color: Colors.light.text,
    fontWeight: '500',
  },
  bottomBar: {
    backgroundColor: Colors.light.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  stepperWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepperLabel: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  ctaButtonWrapper: {
    flex: 1,
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
});
