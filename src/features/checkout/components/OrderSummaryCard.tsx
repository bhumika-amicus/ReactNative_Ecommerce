import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { formatPrice } from '@/utils/format';

type OrderSummaryCardProps = {
  cartCount: number;
  subtotal: number;
  shippingCost: number;
  grandTotal: number;
};

/**
 * Reusable price breakdown card for Checkout.
 */
export function OrderSummaryCard({
  cartCount,
  subtotal,
  shippingCost,
  grandTotal,
}: OrderSummaryCardProps) {
  return (
    <Card variant="elevated" style={styles.card}>
      <Text style={styles.sectionTitle}>Order Summary</Text>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>
          Items Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'})
        </Text>
        <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Shipping & Handling</Text>
        <Text
          style={[
            styles.summaryValue,
            shippingCost === 0 && styles.freeShippingText,
          ]}
        >
          {shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.summaryRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatPrice(grandTotal)}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  sectionTitle: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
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
  summaryValue: {
    fontSize: Typography.regular,
    fontWeight: '600',
    color: Colors.light.text,
  },
  freeShippingText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.xs,
  },
  totalLabel: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
  },
  totalValue: {
    fontSize: Typography.heading,
    fontWeight: '800',
    color: Colors.light.primary,
  },
});
