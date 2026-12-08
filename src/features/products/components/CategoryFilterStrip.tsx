import { useFocusEffect } from 'expo-router';
import { type ComponentRef, useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { CategoryCard } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { formatCategoryLabel } from '../types/filter';

export interface CategoryFilterStripProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

/**
 * Horizontally scrollable category chip bar with automatic scroll-into-view
 * when categories mount or the active category changes.
 */
export function CategoryFilterStrip({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterStripProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const categoryOffsets = useRef<Record<string, number>>({});
  const [contentWidth, setContentWidth] = useState(0);

  //Replaced useEffect with useFocusEffect (useCallback), so returning from Home always brings the
  //  active category chip back into view — even if the same category is selected again after scrolling manually.
  useFocusEffect(
    useCallback(() => {
      const x = categoryOffsets.current[selectedCategory.toLowerCase()];
      if (contentWidth === 0 || x === undefined) return;

      const frameId = requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({
          x: Math.max(0, x - Spacing.three),
          animated: true,
        });
      });

      return () => cancelAnimationFrame(frameId);
    }, [selectedCategory, contentWidth])
  );

  if (categories.length <= 1) return null;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onContentSizeChange={(width) => setContentWidth(width)}
      >
        {categories.map((category) => {
          const isSelected =
            selectedCategory.toLowerCase() === category.toLowerCase();

          return (
            <View
              key={category}
              onLayout={(e) => {
                categoryOffsets.current[category.toLowerCase()] =
                  e.nativeEvent.layout.x;
              }}
            >
              <CategoryCard
                name={category}
                label={formatCategoryLabel(category)}
                isSelected={isSelected}
                onSelect={onSelectCategory}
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
});
