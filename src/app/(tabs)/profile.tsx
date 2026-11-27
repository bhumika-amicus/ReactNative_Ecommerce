import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Mail,
  MapPin,
  Package,
  Phone,
  User as UserIcon,
} from 'lucide-react-native';

import { AppHeader } from '@/components/layout/AppHeader';
import { Card } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="My Account" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section 1: User Card */}
        <Card variant="elevated" style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <UserIcon size={32} color={Colors.light.primary} />
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>Bhumika Deshmukh</Text>

            <View style={styles.detailRow}>
              <Mail size={14} color={Colors.light.textSecondary} />
              <Text style={styles.detailText}>bhumika@example.com</Text>
            </View>

            <View style={styles.detailRow}>
              <Phone size={14} color={Colors.light.textSecondary} />
              <Text style={styles.detailText}>+91 98765 43210</Text>
            </View>
          </View>
        </Card>

        {/* Section 2: Saved Address */}
        <Card variant="elevated" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <MapPin size={18} color={Colors.light.primary} />
              <Text style={styles.sectionTitle}>Saved Address</Text>
            </View>
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>Default</Text>
            </View>
          </View>

          <View style={styles.addressBox}>
            <Text style={styles.recipientName}>Bhumika Deshmukh</Text>
            <Text style={styles.addressLine}>123 Park Avenue, Apt 4B</Text>
            <Text style={styles.addressLine}>Mumbai, Maharashtra 400001</Text>
            <Text style={styles.addressPhone}>Phone: +91 98765 43210</Text>
          </View>
        </Card>

        {/* Section 3: Recent Orders */}
        <Card variant="elevated" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Package size={18} color={Colors.light.primary} />
              <Text style={styles.sectionTitle}>Recent Orders</Text>
            </View>
          </View>

          <View style={styles.orderBox}>
            <View style={styles.orderTopRow}>
              <Text style={styles.orderIdText}>Order #TRD-84920</Text>
              <Text style={styles.orderDateText}>Nov 26, 2026</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.orderBottomRow}>
              <View style={styles.orderItemsInfo}>
                <Text style={styles.orderItemsCount}>2 Items</Text>
                <Text style={styles.orderShippingText}>Standard Delivery</Text>
              </View>

              <Text style={styles.orderTotalText}>$149.95</Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.promos.blue.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
    gap: Spacing.xxs,
  },
  userName: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  detailText: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  sectionCard: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  sectionTitle: {
    fontSize: Typography.regular,
    fontWeight: '700',
    color: Colors.light.text,
  },
  defaultBadge: {
    backgroundColor: Colors.light.promos.blue.bg,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.xxs,
    borderRadius: Radius.pill,
  },
  defaultBadgeText: {
    fontSize: Typography.micro,
    fontWeight: '700',
    color: Colors.light.primary,
  },
  addressBox: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: Radius.button,
    padding: Spacing.three,
    gap: Spacing.xxs,
  },
  recipientName: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.text,
  },
  addressLine: {
    fontSize: Typography.small,
    color: Colors.light.textSecondary,
  },
  addressPhone: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  orderBox: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: Radius.button,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderIdText: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.text,
  },
  orderDateText: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
  },
  orderBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderItemsInfo: {
    gap: Spacing.xxs,
  },
  orderItemsCount: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.text,
  },
  orderShippingText: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  orderTotalText: {
    fontSize: Typography.subtitle,
    fontWeight: '800',
    color: Colors.light.primary,
  },
});
