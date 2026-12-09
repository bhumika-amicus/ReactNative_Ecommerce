import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowRight,
  Camera,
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
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import { useImagePicker } from '@/hooks/useImagePicker';
import { formatPrice } from '@/utils/format';

const PROFILE_RECENT_ORDERS_LIMIT = 2;

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isLoading, logout, updateAvatar } = useAuth();
  const { isPicking, takePhoto, pickFromLibrary } = useImagePicker();

  const handleAvatarPress = () => {
    if (!user || isPicking) return;

    const handlePick = async (picker: () => Promise<string | null>) => {
      const uri = await picker();
      if (uri) {
        await updateAvatar(uri);
      }
    };

    const options: {
      text: string;
      style?: 'cancel' | 'default' | 'destructive';
      onPress?: () => void;
    }[] = [
      {
        text: 'Take Photo',
        onPress: () => {
          void handlePick(takePhoto);
        },
      },
      {
        text: 'Choose from Library',
        onPress: () => {
          void handlePick(pickFromLibrary);
        },
      },
    ];

    if (user.avatarUri) {
      options.push({
        text: 'Remove Photo',
        style: 'destructive',
        onPress: () => {
          void updateAvatar(null);
        },
      });
    }

    options.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert(
      'Profile Photo',
      'Choose how you would like to update your profile picture.',
      options
    );
  };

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
          <Pressable
            onPress={handleAvatarPress}
            disabled={isPicking}
            style={({ pressed }) => [
              styles.avatarPressable,
              pressed && styles.avatarPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
          >
            <View style={styles.avatarCircle}>
              {user.avatarUri ? (
                <Image
                  source={{ uri: user.avatarUri }}
                  style={styles.avatarImage}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <UserIcon size={32} color={Colors.light.primary} />
              )}
            </View>
            <View style={styles.cameraBadge}>
              <Camera size={12} color={Colors.light.textInverse} />
            </View>
          </Pressable>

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
            {user.recentOrders.length > 0 && (
              <Pressable
                onPress={() => router.push('/orders')}
                hitSlop={8}
                style={styles.viewAllBtn}
                accessibilityRole="button"
                accessibilityLabel="View all orders"
              >
                <Text style={styles.viewAllText}>View All</Text>
                <ArrowRight size={14} color={Colors.light.primary} />
              </Pressable>
            )}
          </View>

          {user.recentOrders.length === 0 ? (
            <Text style={styles.emptyOrdersText}>No recent orders yet.</Text>
          ) : (
            user.recentOrders
              .slice(0, PROFILE_RECENT_ORDERS_LIMIT)
              .map((order) => (
                <Pressable
                  key={order.id}
                  onPress={() => router.push('/orders')}
                  style={({ pressed }) => [
                    styles.orderBox,
                    pressed && styles.orderBoxPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`View Order #${order.id}`}
                >
                  <View style={styles.orderTopRow}>
                    <View>
                      <Text style={styles.orderIdText}>Order #{order.id}</Text>
                      <Text style={styles.orderDateText}>{order.date}</Text>
                    </View>
                    <OrderStatusBadge status={order.status} />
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
                </Pressable>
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
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  viewAllText: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.primary,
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
  avatarPressable: {
    position: 'relative',
  },
  avatarPressed: {
    opacity: 0.85,
  },
  avatarCircle: {
    width: Spacing.massive,
    height: Spacing.massive,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.promos.blue.bg,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: Spacing.xl,
    height: Spacing.xl,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.primary,
    borderWidth: 2,
    borderColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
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
  orderBoxPressed: {
    opacity: 0.8,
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
