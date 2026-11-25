import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Card, EmptyState, QuantitySelector } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { type CartItem, useCart } from '@/context/CartContext';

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
    Alert.alert(
      'Checkout',
      `Ready to checkout ${cartCount} items totaling $${totalPrice.toFixed(2)}. Checkout processing will be available in the upcoming checkout release!`,
      [
        { text: 'Clear Cart', style: 'destructive', onPress: clearCart },
        { text: 'OK', style: 'default' },
      ]
    );
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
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
              <Text style={styles.itemCategory}>{item.product.category}</Text>
              <Pressable
                onPress={() => removeFromCart(item.product.id)}
                hitSlop={8}
                style={styles.removeButton}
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
              <Text style={styles.itemPrice}>${itemSubtotal.toFixed(2)}</Text>

              <QuantitySelector
                quantity={item.quantity}
                onIncrease={() =>
                  updateQuantity(item.product.id, item.quantity + 1)
                }
                onDecrease={() =>
                  updateQuantity(item.product.id, item.quantity - 1)
                }
                min={1}
                max={99}
              />
            </View>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="My Cart" />

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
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
            keyExtractor={(item) => item.product.id}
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
              <Text style={styles.summaryPrice}>${totalPrice.toFixed(2)}</Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.surface,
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
