import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Check, RotateCcw, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { OrderRecord } from '@/context/AuthContext';
import { useTransientFlag } from '@/hooks/useTransientFlag';
import { formatPrice } from '@/utils/format';
import { OrderStatusBadge } from './OrderStatusBadge';

const MAX_PREVIEW_ITEMS = 2;

type OrderCardProps = {
  order: OrderRecord;
  onReorder: (order: OrderRecord) => void;
  onCancel?: (order: OrderRecord) => void;
};

/**
 * Order summary card displaying status badge, item previews, total,
 * and status-appropriate action (Reorder for closed orders, Cancel for Processing).
 */
export function OrderCard({ order, onReorder, onCancel }: OrderCardProps) {
  const router = useRouter();
  const [showAllItems, setShowAllItems] = useState(false);
  const { active: reordered, trigger: triggerReordered } = useTransientFlag();
  const visibleItems = showAllItems
    ? order.items
    : order.items.slice(0, MAX_PREVIEW_ITEMS);
  const remainingCount = Math.max(0, order.items.length - MAX_PREVIEW_ITEMS);
  const canReorder =
    order.status === 'Delivered' || order.status === 'Cancelled';
  const canCancel = order.status === 'Processing' && Boolean(onCancel);

  const handleReorder = () => {
    if (reordered) return;
    onReorder(order);
    triggerReordered();
  };

  return (
    <Card variant="elevated" style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.orderId}>Order #{order.id}</Text>
          <Text style={styles.orderDate}>{order.date}</Text>
        </View>
        <OrderStatusBadge status={order.status} />
      </View>

      <View style={styles.itemsList}>
        {visibleItems.map(({ product, quantity }) => (
          <Pressable
            key={product.id}
            onPress={() =>
              router.push({
                pathname: '/product/[id]',
                params: { id: product.id },
              })
            }
            style={({ pressed }) => [
              styles.itemRow,
              pressed && styles.itemRowPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`View details for ${product.title}`}
          >
            <View style={styles.thumbnailWrap}>
              <Image
                source={{ uri: product.image }}
                style={styles.thumbnail}
                contentFit="contain"
                transition={200}
              />
            </View>
            <View style={styles.itemMeta}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {product.title}
              </Text>
              <Text style={styles.itemSub}>
                Qty: {quantity} • {formatPrice(product.price * quantity)}
              </Text>
            </View>
          </Pressable>
        ))}

        {remainingCount > 0 && (
          <Pressable
            onPress={() => setShowAllItems((prev) => !prev)}
            hitSlop={6}
            style={({ pressed }) => pressed && styles.moreItemsPressed}
            accessibilityRole="button"
            accessibilityLabel={
              showAllItems
                ? 'Show fewer items'
                : `Show ${remainingCount} more items`
            }
          >
            <Text style={styles.moreItemsText}>
              {showAllItems
                ? 'Show less'
                : `+${remainingCount} more ${remainingCount === 1 ? 'item' : 'items'}`}
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.divider} />

      <View style={styles.footerRow}>
        <View>
          <Text style={styles.shippingLabel}>{order.shippingMethod}</Text>
          <Text style={styles.totalAmount}>{formatPrice(order.total)}</Text>
        </View>

        {canReorder ? (
          <Button
            title={reordered ? 'Added to Cart' : 'Reorder'}
            variant={reordered ? 'success' : 'outline'}
            size="sm"
            icon={({ color, size }) =>
              reordered ? (
                <Check size={size} color={color} />
              ) : (
                <RotateCcw size={size} color={color} />
              )
            }
            onPress={handleReorder}
            disabled={order.items.length === 0}
          />
        ) : canCancel && onCancel ? (
          <Button
            title="Cancel Order"
            variant="danger"
            size="sm"
            icon={({ color, size }) => <XCircle size={size} color={color} />}
            onPress={() => onCancel(order)}
          />
        ) : (
          <Text style={styles.inTransitText}>In transit</Text>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    gap: Spacing.compact,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  orderId: {
    fontSize: Typography.regular,
    fontWeight: '700',
    color: Colors.light.text,
  },
  orderDate: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xxs,
  },
  itemsList: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.compact,
  },
  itemRowPressed: {
    opacity: 0.75,
  },
  thumbnailWrap: {
    width: Spacing.huge,
    height: Spacing.huge,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
    padding: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  itemMeta: {
    flex: 1,
    gap: Spacing.xxs,
  },
  itemTitle: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.text,
  },
  itemSub: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  moreItemsText: {
    fontSize: Typography.caption,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  moreItemsPressed: {
    opacity: 0.7,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.xxs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  shippingLabel: {
    fontSize: Typography.micro,
    color: Colors.light.textSecondary,
  },
  totalAmount: {
    fontSize: Typography.subtitle,
    fontWeight: '800',
    color: Colors.light.text,
  },
  inTransitText: {
    fontSize: Typography.caption,
    fontWeight: '600',
    color: Colors.light.primary,
  },
});
