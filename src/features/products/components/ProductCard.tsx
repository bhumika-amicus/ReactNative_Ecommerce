import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Check, ShoppingCart, Star } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Button, Card } from '@/components/ui';
import {
  Colors,
  LineHeight,
  Radius,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/features/products/types/product';
import { useTransientFlag } from '@/hooks/useTransientFlag';
import { formatPrice } from '@/utils/format';

type ProductCardProps = {
  product: Product;
  style?: StyleProp<ViewStyle>;
};

export const ProductCard = memo(function ProductCard({
  product,
  style,
}: ProductCardProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { active: isAdded, trigger: triggerAddedFeedback } = useTransientFlag();

  const handleCardPress = () => {
    router.push({
      pathname: '/product/[id]',
      params: { id: product.id },
    });
  };

  const handleQuickAdd = () => {
    addToCart(product, 1);
    triggerAddedFeedback();
  };

  return (
    <Card variant="elevated" padding="none" style={[styles.card, style]}>
      {/* Zone 1: Navigation Touch Target (Image + Title + Rating) */}
      <Pressable
        onPress={handleCardPress}
        style={({ pressed }) => [
          styles.navZone,
          pressed && styles.navZonePressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${product.title}`}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />

          {/* Floating Rating Badge in Top-Left (Leaves Top-Right free for Wishlist) */}
          <View style={styles.floatingRatingBadge}>
            <Star
              size={10}
              color={Colors.light.star}
              fill={Colors.light.star}
            />
            <Text style={styles.ratingScore}>{product.rating}</Text>
          </View>
        </View>

        <View style={styles.infoWrapper}>
          <Text style={styles.title} numberOfLines={2}>
            {product.title}
          </Text>
        </View>
      </Pressable>

      {/* Zone 2: Independent Action Row (Price + Add Button - Completely decoupled) */}
      <View style={styles.bottomRow}>
        <Text style={styles.totalPrice} numberOfLines={1}>
          {formatPrice(product.price)}
        </Text>

        <Button
          title={isAdded ? 'Added' : 'Add'}
          variant={isAdded ? 'success' : 'primary'}
          size="sm"
          icon={({ color, size }) =>
            isAdded ? (
              <Check size={size} color={color} strokeWidth={2.5} />
            ) : (
              <ShoppingCart size={size} color={color} />
            )
          }
          onPress={handleQuickAdd}
          accessibilityLabel={
            isAdded
              ? `${product.title} added to cart`
              : `Add ${product.title} to cart`
          }
          style={styles.addBtn}
        />
      </View>
    </Card>
  );
});

export default ProductCard;

const styles = StyleSheet.create({
  card: {
    maxWidth: '48.5%',
    flex: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  navZone: {
    flex: 1,
  },
  navZonePressed: {
    opacity: 0.9,
  },
  imageContainer: {
    width: '100%',
    height: 170,
    backgroundColor: Colors.light.backgroundElement,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  infoWrapper: {
    paddingHorizontal: Spacing.compact,
    paddingTop: Spacing.two,
  },
  title: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.xs,
    minHeight: 36, // Ensures 1-line and 2-line titles occupy identical space for grid symmetry
    lineHeight: LineHeight.tight,
  },
  floatingRatingBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: Colors.light.surface,
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  ratingScore: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: Colors.light.text,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.compact,
    paddingBottom: Spacing.compact,
    paddingTop: Spacing.one,
  },
  totalPrice: {
    flexShrink: 1,
    fontSize: Typography.body,
    fontWeight: '800',
    color: Colors.light.text,
  },
  addBtn: {
    height: Spacing.xxl,
    paddingVertical: Spacing.none,
    paddingHorizontal: Spacing.compact,
    borderRadius: Radius.button,
  },
});
