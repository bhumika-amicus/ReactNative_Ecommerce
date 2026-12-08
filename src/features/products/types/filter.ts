export const ALL_CATEGORY = 'All' as const;

const SLUG_WORD_MAP: Record<string, string> = {
  mens: "Men's",
  womens: "Women's",
};

/**
 * Formats hyphenated DummyJSON category slugs (e.g. "mens-shirts") into
 * clean UI labels ("Men's Shirts") while preserving the raw slug for filtering.
 */
export function formatCategoryLabel(category: string): string {
  if (category === ALL_CATEGORY) return ALL_CATEGORY;
  return category
    .split('-')
    .filter(Boolean)
    .map(
      (word) =>
        SLUG_WORD_MAP[word.toLowerCase()] ??
        word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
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
