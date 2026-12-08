import { ALL_CATEGORY, type ProductFilterState } from '../types/filter';
import type { Product } from '../types/product';

export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilterState
): Product[] {
  const { searchQuery, category, sortBy } = filters;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // 1. Combined Filtering (Category + Search Query)
  const filtered = products.filter((item) => {
    // Check Category Match (O(1) short-circuit)
    const matchesCategory =
      category === ALL_CATEGORY ||
      item.category.toLowerCase() === category.toLowerCase();

    if (!matchesCategory) return false;

    // Check Search Query Match (matches title, brand, tags, OR description)
    if (!normalizedQuery) return true;

    const matchesTitle = item.title.toLowerCase().includes(normalizedQuery);
    const matchesBrand =
      item.brand?.toLowerCase().includes(normalizedQuery) ?? false;
    const matchesTags =
      item.tags?.some((tag) => tag.toLowerCase().includes(normalizedQuery)) ??
      false;
    const matchesDescription =
      item.description?.toLowerCase().includes(normalizedQuery) ?? false;

    return matchesTitle || matchesBrand || matchesTags || matchesDescription;
  });

  // 2. Sorting (Only sort if a sort option is actively selected)
  if (!sortBy) {
    return filtered;
  }

  // Use a shallow copy to prevent mutating the source array
  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating-desc':
        return b.rating - a.rating;
      default:
        return 0;
    }
  });
}

