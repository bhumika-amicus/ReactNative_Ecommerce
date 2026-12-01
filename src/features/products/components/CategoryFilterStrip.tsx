import { X } from 'lucide-react-native';
import { type ComponentRef, useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CategoryCard } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface CategoryFilterStripProps {
  categories: string[];
  selectedCategory: string;
  isFiltered: boolean;
  onSelectCategory: (category: string) => void;
  onResetFilters: () => void;
}

/**
 * Horizontally scrollable category chip bar with a leading "Clear All" pill
 * and automatic scroll-into-view when categories mount or are selected.
 */
export function CategoryFilterStrip({
  categories,
  selectedCategory,
  isFiltered,
  onSelectCategory,
  onResetFilters,
}: CategoryFilterStripProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const categoryOffsets = useRef<Record<string, number>>({});

  const scrollToCategory = useCallback((category: string) => {
    const x = categoryOffsets.current[category.toLowerCase()];
    if (x !== undefined && scrollRef.current) {
      scrollRef.current.scrollTo({
        x: Math.max(0, x - Spacing.three),
        animated: true,
      });
    }
  }, []);

  const handleReset = () => {
    onResetFilters();
    scrollRef.current?.scrollTo({ x: 0, animated: true });
  };

  if (categories.length <= 1) return null;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {isFiltered && (
          <Pressable
            onPress={handleReset}
            style={({ pressed }) => [
              styles.clearAllPill,
              pressed && styles.clearAllPillPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Clear all filters"
          >
            <X size={Typography.sub} color={Colors.light.textSecondary} />
            <Text style={styles.clearAllText}>Clear All</Text>
          </Pressable>
        )}

        {categories.map((category) => {
          const isSelected =
            selectedCategory.toLowerCase() === category.toLowerCase();

          return (
            <View
              key={category}
              onLayout={(e) => {
                const x = e.nativeEvent.layout.x;
                categoryOffsets.current[category.toLowerCase()] = x;

                //for scrolling to category when selected from homepage
                if (isSelected && x > 0) {
                  scrollRef.current?.scrollTo({
                    x: Math.max(0, x - Spacing.three),
                    animated: true,
                  });
                }
              }}
            >
              <CategoryCard
                name={category}
                isSelected={isSelected}
                onSelect={(cat) => {
                  onSelectCategory(cat);
                  scrollToCategory(cat);
                }}
              />
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.two,
  },
  list: {
    paddingVertical: Spacing.half,
  },
  clearAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.backgroundElement,
    borderWidth: 1,
    borderColor: Colors.light.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    marginRight: Spacing.two,
  },
  clearAllPillPressed: {
    opacity: 0.7,
  },
  clearAllText: {
    color: Colors.light.text,
    fontSize: Typography.caption,
    fontWeight: '600',
  },
});
