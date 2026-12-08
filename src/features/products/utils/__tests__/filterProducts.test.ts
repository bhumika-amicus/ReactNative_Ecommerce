import { ALL_CATEGORY } from '../../types/filter';
import type { Product } from '../../types/product';
import { filterAndSortProducts } from '../filterProducts';

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Essence Mascara',
    price: 9.99,
    rating: 4.2,
    reviewsCount: 3,
    image: 'https://example.com/1.webp',
    category: 'beauty',
    brand: 'Essence',
    tags: ['beauty', 'mascara'],
    description: 'Volumizing formula',
  },
  {
    id: '2',
    title: 'iPhone Case',
    price: 29.99,
    rating: 4.8,
    reviewsCount: 5,
    image: 'https://example.com/2.webp',
    category: 'mobile-accessories',
    brand: 'Apple',
    tags: ['phone', 'case'],
    description: 'Protective cover',
  },
  {
    id: '3',
    title: 'Powder Canister',
    price: 14.99,
    rating: 3.9,
    reviewsCount: 2,
    image: 'https://example.com/3.webp',
    category: 'beauty',
    brand: 'Velvet Touch',
    tags: ['face powder'],
    description: 'Matte finish setting powder',
  },
];

describe('filterAndSortProducts', () => {
  it('filters by selected category and returns all for ALL_CATEGORY', () => {
    const beautyOnly = filterAndSortProducts(MOCK_PRODUCTS, {
      searchQuery: '',
      category: 'beauty',
      sortBy: null,
    });
    expect(beautyOnly.map((p) => p.id)).toEqual(['1', '3']);

    const all = filterAndSortProducts(MOCK_PRODUCTS, {
      searchQuery: '',
      category: ALL_CATEGORY,
      sortBy: null,
    });
    expect(all).toHaveLength(3);
  });

  it('matches search queries across title, brand, and tags', () => {
    expect(
      filterAndSortProducts(MOCK_PRODUCTS, {
        searchQuery: 'apple',
        category: ALL_CATEGORY,
        sortBy: null,
      }).map((p) => p.id)
    ).toEqual(['2']);

    expect(
      filterAndSortProducts(MOCK_PRODUCTS, {
        searchQuery: 'face powder',
        category: ALL_CATEGORY,
        sortBy: null,
      }).map((p) => p.id)
    ).toEqual(['3']);
  });

  it('sorts by price and rating without mutating the source array', () => {
    const snapshot = [...MOCK_PRODUCTS];

    const lowToHigh = filterAndSortProducts(MOCK_PRODUCTS, {
      searchQuery: '',
      category: ALL_CATEGORY,
      sortBy: 'price-asc',
    });
    expect(lowToHigh.map((p) => p.id)).toEqual(['1', '3', '2']);

    const topRated = filterAndSortProducts(MOCK_PRODUCTS, {
      searchQuery: '',
      category: ALL_CATEGORY,
      sortBy: 'rating-desc',
    });
    expect(topRated.map((p) => p.id)).toEqual(['2', '1', '3']);
    expect(MOCK_PRODUCTS).toEqual(snapshot);
  });
});
