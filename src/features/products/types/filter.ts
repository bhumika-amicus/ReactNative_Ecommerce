export const ALL_CATEGORY = 'All' as const;

export const CATEGORY_LABELS: Record<string, string> = {
  electronics: 'Electronics',
  jewelery: 'Jewelry',
  "men's clothing": "Men's Fashion",
  "women's clothing": "Women's Fashion",
};

/**
 * Formats raw API category keys into polished UI display labels while preserving
 * the raw key for filtering and API matching.
 */
export function formatCategoryLabel(category: string): string {
  const mapped = CATEGORY_LABELS[category.toLowerCase()];
  if (mapped) return mapped;
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export const DEFAULT_SORT_LABEL = 'Recommended' as const;

/**
 * Sorting keys supported by our client-side catalog.
 * Null represents the natural, unsorted API order.
 */
export type ProductSortOption = 'price-asc' | 'price-desc' | 'rating-desc';

/**
 * Exhaustive display labels mapped to each sort option.
 */
export const SORT_LABELS: Record<ProductSortOption, string> = {
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  'rating-desc': 'Top Rated',
};

export type SortChoice = {
  label: string;
  value: ProductSortOption | null;
};

/**
 * Shared ordered list of sort options displayed in the Sort Modal.
 */
export const SORT_OPTIONS: SortChoice[] = [
  { label: DEFAULT_SORT_LABEL, value: null },
  { label: SORT_LABELS['price-asc'], value: 'price-asc' },
  { label: SORT_LABELS['price-desc'], value: 'price-desc' },
  { label: SORT_LABELS['rating-desc'], value: 'rating-desc' },
];

/**
 * Returns the human-readable label for the currently active sort selection.
 */
export function getSortLabel(sortBy: ProductSortOption | null): string {
  return sortBy ? SORT_LABELS[sortBy] : DEFAULT_SORT_LABEL;
}

/**
 * Encapsulates the entire combined filter state for the catalog.
 */
export interface ProductFilterState {
  searchQuery: string;
  category: string;
  sortBy: ProductSortOption | null;
}
