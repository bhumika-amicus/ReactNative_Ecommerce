import { Modal, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Package, ShoppingBag } from 'lucide-react-native';

import { Button, Card } from '@/components/ui';
import {
  Colors,
  LineHeight,
  Radius,
  Spacing,
  Typography,
} from '@/constants/theme';
import { formatPrice } from '@/utils/format';

export interface OrderSuccessModalProps {
  visible: boolean;
  orderId: string;
  fullName: string;
  email: string;
  city: string;
  postalCode: string;
  shippingTitle: string;
  grandTotal: number;
  onDismiss: () => void;
  onViewOrders?: () => void;
}

/**
 * Self-contained order confirmation modal displayed upon successful checkout submission.
 */
export function OrderSuccessModal({
  visible,
  orderId,
  fullName,
  email,
  city,
  postalCode,
  shippingTitle,
  grandTotal,
  onDismiss,
  onViewOrders,
}: OrderSuccessModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.modalOverlay}>
        <Card variant="elevated" style={styles.modalCard}>
          <View style={styles.successIconCircle}>
            <CheckCircle2 size={48} color={Colors.light.success} />
          </View>

          <Text style={styles.modalTitle}>Order Confirmed!</Text>
          <Text style={styles.orderIdText}>{orderId}</Text>

          <Text style={styles.modalMessage}>
            Thank you, {fullName}! We have received your order and will send
            shipping updates to {email}.
          </Text>

          <View style={styles.modalSummaryBox}>
            <View style={styles.modalSummaryRow}>
              <Text style={styles.modalSummaryLabel}>Paid Total:</Text>
              <Text style={styles.modalSummaryValue}>
                {formatPrice(grandTotal)}
              </Text>
            </View>
            <View style={styles.modalSummaryRow}>
              <Text style={styles.modalSummaryLabel}>Shipping Speed:</Text>
              <Text style={styles.modalSummaryValue}>{shippingTitle}</Text>
            </View>
            <View style={styles.modalSummaryRow}>
              <Text style={styles.modalSummaryLabel}>Delivery To:</Text>
              <Text style={styles.modalSummaryValue} numberOfLines={1}>
                {city}, {postalCode}
              </Text>
            </View>
          </View>

          <Button
            title="Continue Shopping"
            variant="primary"
            size="lg"
            icon={({ color, size }) => (
              <ShoppingBag size={size} color={color} />
            )}
            onPress={onDismiss}
            style={styles.continueButton}
          />

          {onViewOrders && (
            <Button
              title="View Order History"
              variant="outline"
              size="md"
              icon={({ color, size }) => <Package size={size} color={color} />}
              onPress={onViewOrders}
              style={styles.ordersButton}
            />
          )}
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.light.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  successIconCircle: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.promos.blue.bg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  modalTitle: {
    fontSize: Typography.heading,
    fontWeight: '800',
    color: Colors.light.text,
  },
  orderIdText: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.primary,
    letterSpacing: 0.5,
  },
  modalMessage: {
    fontSize: Typography.regular,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: LineHeight.body,
    marginTop: Spacing.xs,
  },
  modalSummaryBox: {
    width: '100%',
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: Radius.button,
    padding: Spacing.three,
    gap: Spacing.two,
    marginVertical: Spacing.two,
  },
  modalSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalSummaryLabel: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  modalSummaryValue: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: Colors.light.text,
    maxWidth: '60%',
  },
  continueButton: {
    width: '100%',
    marginTop: Spacing.xs,
  },
  ordersButton: {
    width: '100%',
  },
});
