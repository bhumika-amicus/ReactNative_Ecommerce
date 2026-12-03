import { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {
  FeaturedProductsSection,
  HeroBanner,
  ShopByCategorySection,
} from '@/features/home/components';
import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { Colors, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  /**
   * Home Screen Pull-to-Refresh:
   * Increments refreshTrigger to notify child widgets (FeaturedProductsSection)
   * to reload fresh data, and clears the spinner when the real request finishes.
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const handleRefreshComplete = useCallback(() => {
    setRefreshing(false);
  }, []);

  return (
    <ScreenLayout title="Trendify" showSearch>
      {/* Responsive Scrollable Home Feed with Pull-to-Refresh */}
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.light.primary}
            colors={[Colors.light.primary]}
            progressBackgroundColor={Colors.light.surface}
          />
        }
      >
        {/* Section 1: Hero Banner */}
        <HeroBanner />

        {/* Section 2: Shop by Category (Quick 4-icon strip above Featured) */}
        <ShopByCategorySection />

        {/* Section 3: Featured Products (Live API items with inline retry) */}
        <FeaturedProductsSection
          refreshTrigger={refreshTrigger}
          onRefreshComplete={handleRefreshComplete}
        />
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.xl,
  },
});

