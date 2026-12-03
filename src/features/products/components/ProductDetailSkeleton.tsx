import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

/**
 * Lightweight skeleton placeholder matching the Product Detail layout
 * so loading transitions smoothly without layout jump.
 */
export function ProductDetailSkeleton() {
  const [opacity] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacity]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.heroPlaceholder, { opacity }]} />

      <View style={styles.infoCard}>
        <View style={styles.metaRow}>
          <Animated.View style={[styles.pillPlaceholder, { opacity }]} />
          <Animated.View style={[styles.ratingPlaceholder, { opacity }]} />
        </View>

        <Animated.View style={[styles.titleLine1, { opacity }]} />
        <Animated.View style={[styles.titleLine2, { opacity }]} />
        <Animated.View style={[styles.pricePlaceholder, { opacity }]} />

        <View style={styles.divider} />

        <Animated.View style={[styles.descLine, { opacity }]} />
        <Animated.View style={[styles.descLine, { opacity }]} />
        <Animated.View style={[styles.descLineShort, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  heroPlaceholder: {
    width: '100%',
    height: 300,
    borderRadius: Radius.card,
    backgroundColor: Colors.light.backgroundElement,
  },
  infoCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.card,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  pillPlaceholder: {
    width: 84,
    height: 20,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundElement,
  },
  ratingPlaceholder: {
    width: 96,
    height: 18,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
  },
  titleLine1: {
    width: '90%',
    height: 18,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
  },
  titleLine2: {
    width: '60%',
    height: 18,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
  },
  pricePlaceholder: {
    width: 100,
    height: 24,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
    marginTop: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.sm,
  },
  descLine: {
    width: '100%',
    height: 14,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
  },
  descLineShort: {
    width: '72%',
    height: 14,
    borderRadius: Radius.small,
    backgroundColor: Colors.light.backgroundElement,
  },
});
