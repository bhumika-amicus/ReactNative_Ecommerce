import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { OrderStatus } from '@/context/AuthContext';

const STATUS_STYLE_MAP: Record<OrderStatus, { bg: string; text: string }> = {
  Processing: {
    bg: Colors.light.promos.amber.bg,
    text: Colors.light.promos.amber.accent,
  },
  Shipped: {
    bg: Colors.light.promos.blue.bg,
    text: Colors.light.promos.blue.accent,
  },
  Delivered: {
    bg: Colors.light.successSoft,
    text: Colors.light.success,
  },
  Cancelled: {
    bg: Colors.light.promos.rose.bg,
    text: Colors.light.promos.rose.accent,
  },
};

type OrderStatusBadgeProps = {
  status: OrderStatus;
};

/**
 * Semantic status pill shared across Profile and Order History screens.
 */
export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const palette = STATUS_STYLE_MAP[status];

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.label, { color: palette.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
  },
  label: {
    fontSize: Typography.micro,
    fontWeight: '700',
  },
});
