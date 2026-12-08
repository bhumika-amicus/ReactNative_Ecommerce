import { useRouter } from 'expo-router';
import {
  ArrowRight,
  type LucideIcon,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { formatCategoryLabel } from '@/features/products/types/filter';

export type CategoryItem = {
  id: string | number;
  name: string;
  label?: string;
};

const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: '1', name: 'smartphones', label: 'Phones' },
  { id: '2', name: 'beauty', label: 'Beauty' },
  { id: '3', name: 'mens-shirts', label: 'Men' },
  { id: '4', name: 'womens-dresses', label: 'Women' },
];

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  smartphones: Smartphone,
  beauty: Sparkles,
  'mens-shirts': Shirt,
  'womens-dresses': ShoppingBag,
};

type ShopByCategorySectionProps = {
  categories?: CategoryItem[];
};

export function ShopByCategorySection({
  categories = DEFAULT_CATEGORIES,
}: ShopByCategorySectionProps) {
  const router = useRouter();

  const handleSelect = (categoryName: string) => {
    router.push({
      pathname: '/products',
      params: { category: categoryName },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>

        <Pressable
          onPress={() => router.push('/products')}
          hitSlop={8}
          style={styles.seeAllBtn}
          accessibilityRole="button"
          accessibilityLabel="See all categories"
        >
          <Text style={styles.seeAllText}>See All</Text>
          <ArrowRight size={14} color={Colors.light.primary} />
        </Pressable>
      </View>

      <View style={styles.strip}>
        {categories.map((cat) => {
          const displayLabel = cat.label ?? formatCategoryLabel(cat.name);
          const Icon = CATEGORY_ICONS[cat.name.toLowerCase()] ?? Tag;

          return (
            <Pressable
              key={cat.id}
              onPress={() => handleSelect(cat.name)}
              style={({ pressed }) => [
                styles.item,
                pressed && styles.itemPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Category ${displayLabel}`}
            >
              <View style={styles.iconBox}>
                <Icon size={20} color={Colors.light.primary} strokeWidth={2} />
              </View>
              <Text style={styles.categoryName} numberOfLines={1}>
                {displayLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default ShopByCategorySection;

const styles = StyleSheet.create({
  container: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.gap,
  },
  sectionTitle: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  seeAllText: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  strip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  iconBox: {
    width: Spacing.huge,
    height: Spacing.huge,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.promos.blue.bg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: Typography.caption,
    fontWeight: '600',
    color: Colors.light.text,
    textAlign: 'center',
  },
});
