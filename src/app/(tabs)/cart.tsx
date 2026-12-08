import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useCallback } from 'react';
import {
  Alert,
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { Button, Card, QuantitySelector, StatusMessage } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import {
  type CartItem,
  MAX_CART_ITEM_QUANTITY,
  useCart,
} from '@/context/CartContext';
import { formatCategoryLabel } from '@/features/products/types/filter';
import { formatPrice } from '@/utils/format';

export default function CartScreen() {
  const router = useRouter();
  const {
    items,
    cartCount,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const handleCheckout = () => {
    router.push('/checkout');
  };

  const confirmClearCart = () => {
    Alert.alert(
      'Clear Cart',
      `Remove all ${cartCount} ${cartCount === 1 ? 'item' : 'items'} from your cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearCart },
      ]
    );
  };

  const confirmRemove = useCallback(
    (item: CartItem) => {
      Alert.alert(
        'Remove Item',
        `Remove "${item.product.title}" from your cart?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => removeFromCart(item.product.id),
          },
        ]
      );
    },
    [removeFromCart]
  );

  const renderCartItem = useCallback(
    ({ item }: ListRenderItemInfo<CartItem>) => {
      const itemSubtotal = item.product.price * item.quantity;

      return (
        <Card variant="elevated" padding="none" style={styles.itemCard}>
          <View style={styles.itemCardContent}>
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: item.product.image }}
                style={styles.thumbnail}
                contentFit="contain"
                transition={200}
              />
            </View>

            <View style={styles.itemDetails}>
              <View style={styles.itemHeaderRow}>
                <Text style={styles.itemCategory}>
                  {formatCategoryLabel(item.product.category)}
                </Text>
                <Pressable
                  onPress={() => confirmRemove(item)}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.removeButton,
                    pressed && styles.removeButtonPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.product.title} from cart`}
                >
                  <Trash2 size={16} color={Colors.light.danger} />
                </Pressable>
              </View>

              <Text style={styles.itemTitle} numberOfLines={2}>
                {item.product.title}
              </Text>

              <View style={styles.itemBottomRow}>
                <Text style={styles.itemPrice}>{formatPrice(itemSubtotal)}</Text>

                <QuantitySelector
                  quantity={item.quantity}
                  onIncrease={() =>
                    updateQuantity(item.product.id, item.quantity + 1)
                  }
                  onDecrease={() =>
                    updateQuantity(item.product.id, item.quantity - 1)
                  }
                  min={1}
                  max={MAX_CART_ITEM_QUANTITY}
                />
              </View>
            </View>
          </View>
        </Card>
      );
    },
    [confirmRemove, updateQuantity]
  );

  const keyExtractor = useCallback((item: CartItem) => item.product.id, []);

  const clearAllButton =
    items.length > 0 ? (
      <Pressable
        onPress={confirmClearCart}
        hitSlop={8}
        style={({ pressed }) => [
          styles.clearAllButton,
          pressed && styles.clearAllButtonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Clear all items from cart"
      >
        <Text style={styles.clearAllText}>Clear All</Text>
      </Pressable>
    ) : undefined;

  return (
    <ScreenLayout title="My Cart" rightAction={clearAllButton}>
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <StatusMessage
            variant="empty"
            title="Your Cart is Empty"
            message="Looks like you haven't added anything to your cart yet. Explore our latest products and find something you love!"
            actionLabel="Start Shopping"
            onAction={() => router.push('/products')}
          />
        </View>
      ) : (
        <View style={styles.container}>
          <FlatList
            data={items}
            keyExtractor={keyExtractor}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          {/* Sticky Order Summary Footer */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Total ({cartCount} {cartCount === 1 ? 'item' : 'items'})
              </Text>
              <Text style={styles.summaryPrice}>{formatPrice(totalPrice)}</Text>
            </View>

            <Text style={styles.shippingNotice}>
              Free standard shipping applied
            </Text>

            <Button
              title="Proceed to Checkout"
              variant="primary"
              size="lg"
              onPress={handleCheckout}
              style={styles.checkoutButton}
            />
          </View>
        </View>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  clearAllButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.small,
  },
  clearAllButtonPressed: {
    backgroundColor: Colors.light.backgroundElement,
  },
  clearAllText: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.danger,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  listContent: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  itemCard: {
    overflow: 'hidden',
  },
  itemCardContent: {
    flexDirection: 'row',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  removeButtonPressed: {
    opacity: 0.55,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.surface,
    padding: Spacing.one,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemCategory: {
    fontSize: Typography.micro,
    color: Colors.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  removeButton: {
    padding: Spacing.xs,
  },
  itemTitle: {
    fontSize: Typography.small,
    color: Colors.light.text,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
  itemBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  itemPrice: {
    fontSize: Typography.body,
    fontWeight: '700',
    color: Colors.light.primary,
  },
  summaryCard: {
    backgroundColor: Colors.light.surface,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: Spacing.two,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: Typography.regular,
    color: Colors.light.textSecondary,
  },
  summaryPrice: {
    fontSize: Typography.title,
    fontWeight: '700',
    color: Colors.light.text,
  },
  shippingNotice: {
    fontSize: Typography.caption,
    color: Colors.light.success,
    fontWeight: '500',
  },
  checkoutButton: {
    width: '100%',
    marginTop: Spacing.xs,
  },
});
