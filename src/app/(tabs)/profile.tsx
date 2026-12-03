import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  User as UserIcon,
} from 'lucide-react-native';

import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { Button, Card } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { formatPrice } from '@/utils/format';

export default function ProfileScreen() {
  const { user, isLoading, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          void logout();
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <ScreenLayout title="My Account">
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      </ScreenLayout>
    );
  }

  if (!user) {
    return (
      <ScreenLayout title="My Account">
        <LoginForm />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout title="My Account">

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
            <Text style={styles.userName}>{user.name}</Text>

            <View style={styles.detailRow}>
              <Mail size={14} color={Colors.light.textSecondary} />
              <Text style={styles.detailText}>{user.email}</Text>
            </View>

            <View style={styles.detailRow}>
              <Phone size={14} color={Colors.light.textSecondary} />
              <Text style={styles.detailText}>{user.phone}</Text>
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
            <Text style={styles.recipientName}>
              {user.savedAddress.recipientName}
            </Text>
            <Text style={styles.addressLine}>{user.savedAddress.street}</Text>
            <Text style={styles.addressLine}>
              {user.savedAddress.city}, {user.savedAddress.state}{' '}
              {user.savedAddress.postalCode}
            </Text>
            <Text style={styles.addressPhone}>
              Phone: {user.savedAddress.phone}
            </Text>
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

          {user.recentOrders.length === 0 ? (
            <Text style={styles.emptyOrdersText}>No recent orders yet.</Text>
          ) : (
            user.recentOrders.map((order) => (
              <View key={order.id} style={styles.orderBox}>
                <View style={styles.orderTopRow}>
                  <Text style={styles.orderIdText}>Order #{order.id}</Text>
                  <Text style={styles.orderDateText}>{order.date}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.orderBottomRow}>
                  <View style={styles.orderItemsInfo}>
                    <Text style={styles.orderItemsCount}>
                      {order.itemCount}{' '}
                      {order.itemCount === 1 ? 'Item' : 'Items'}
                    </Text>
                    <Text style={styles.orderShippingText}>
                      {order.shippingMethod}
                    </Text>
                  </View>

                  <Text style={styles.orderTotalText}>
                    {formatPrice(order.total)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </Card>

        <Button
          title="Log Out"
          variant="outline"
          size="md"
          icon={({ color, size }) => <LogOut size={size} color={color} />}
          onPress={handleLogout}
        />
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  emptyOrdersText: {
    fontSize: Typography.small,
    color: Colors.light.textSecondary,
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
