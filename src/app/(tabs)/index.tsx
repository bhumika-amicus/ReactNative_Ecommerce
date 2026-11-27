import { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/layout/AppHeader';
import {
  FeaturedProductsSection,
  HeroBanner,
  ShopByCategorySection,
} from '@/components/home';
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
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* 1. Header with Search Icon Button & Cart Counter */}
      <AppHeader title="Trendify" showSearch />

      {/* 2. Responsive Scrollable Home Feed with Pull-to-Refresh */}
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

        {/* Section 2: Featured Products (Live API items with inline retry) */}
        <FeaturedProductsSection
          refreshTrigger={refreshTrigger}
          onRefreshComplete={handleRefreshComplete}
        />

        {/* Section 3: Shop by Category (Interactive filter navigation) */}
        <ShopByCategorySection />
      </ScrollView>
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
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
    gap: Spacing.four,
  },
});

