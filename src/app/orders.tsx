import { Redirect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  type ListRenderItemInfo,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { CategoryCard, StatusMessage } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import {
  type OrderRecord,
  type OrderStatus,
  useAuth,
} from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { OrderCard } from '@/features/orders/components/OrderCard';

const ALL_STATUS = 'All' as const;
type StatusFilter = typeof ALL_STATUS | OrderStatus;

const STATUS_FILTERS: StatusFilter[] = [
  ALL_STATUS,
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export default function OrdersScreen() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, cancelOrder } = useAuth();
  const { addToCart } = useCart();
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>(ALL_STATUS);

  const orders = useMemo(() => user?.recentOrders ?? [], [user]);

  const filteredOrders = useMemo(() => {
    if (selectedStatus === ALL_STATUS) return orders;
    return orders.filter((order) => order.status === selectedStatus);
  }, [orders, selectedStatus]);

  const handleReorder = useCallback(
    (order: OrderRecord) => {
      order.items.forEach(({ product, quantity }) => {
        addToCart(product, quantity);
      });
    },
    [addToCart]
  );

  const confirmCancelOrder = useCallback(
    (order: OrderRecord) => {
      Alert.alert(
        'Cancel Order',
        `Are you sure you want to cancel Order #${order.id}?`,
        [
          { text: 'Keep Order', style: 'cancel' },
          {
            text: 'Cancel Order',
            style: 'destructive',
            onPress: () => {
              void cancelOrder(order.id);
            },
          },
        ]
      );
    },
    [cancelOrder]
  );

  const renderOrder = useCallback(
    ({ item }: ListRenderItemInfo<OrderRecord>) => (
      <OrderCard
        order={item}
        onReorder={handleReorder}
        onCancel={confirmCancelOrder}
      />
    ),
    [handleReorder, confirmCancelOrder]
  );

  const keyExtractor = useCallback((item: OrderRecord) => item.id, []);

  if (isLoading) {
    return (
      <ScreenLayout title="My Orders" showBack showCart edges={['top', 'bottom']}>
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      </ScreenLayout>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/login?redirect=/orders" />;
  }

  const isFilteredEmpty = orders.length > 0 && filteredOrders.length === 0;

  return (
    <ScreenLayout title="My Orders" showBack showCart edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContent}
          >
            {STATUS_FILTERS.map((status) => (
              <CategoryCard
                key={status}
                name={status}
                isSelected={selectedStatus === status}
                onSelect={() => setSelectedStatus(status)}
              />
            ))}
          </ScrollView>
        </View>

        <FlatList
          data={filteredOrders}
          keyExtractor={keyExtractor}
          renderItem={renderOrder}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            filteredOrders.length === 0 && styles.emptyListContent,
          ]}
          ListEmptyComponent={
            <StatusMessage
              variant="empty"
              title={isFilteredEmpty ? `No ${selectedStatus} orders` : 'No orders yet'}
              message={
                isFilteredEmpty
                  ? `You don't have any orders marked as ${selectedStatus}.`
                  : "You haven't placed any orders yet. Explore our catalog to place your first order!"
              }
              actionLabel={isFilteredEmpty ? 'Show All Orders' : 'Start Shopping'}
              onAction={() => {
                if (isFilteredEmpty) {
                  setSelectedStatus(ALL_STATUS);
                } else {
                  router.navigate('/products');
                }
              }}
            />
          }
        />
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  filterBar: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.xs,
  },
  filterContent: {
    paddingVertical: Spacing.half,
  },
  listContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
