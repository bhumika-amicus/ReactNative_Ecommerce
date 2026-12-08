import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import type { Product } from '@/features/products/types/product';
import {
  CartProvider,
  MAX_CART_ITEM_QUANTITY,
  useCart,
} from '../CartContext';

const ITEM_A: Product = {
  id: '10',
  title: 'Cotton Shirt',
  price: 25,
  rating: 4.5,
  reviewsCount: 10,
  image: 'https://example.com/shirt.webp',
  category: 'mens-shirts',
};

const ITEM_B: Product = {
  id: '11',
  title: 'Leather Bag',
  price: 50,
  rating: 4.8,
  reviewsCount: 4,
  image: 'https://example.com/bag.webp',
  category: 'womens-bags',
};

function wrapper({ children }: PropsWithChildren) {
  return <CartProvider>{children}</CartProvider>;
}

describe('CartContext', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('adds items, merges duplicate products, and computes cartCount and totalPrice', async () => {
    const { result } = await renderHook(() => useCart(), { wrapper });

    await waitFor(() => expect(result.current.items).toEqual([]));

    await act(async () => {
      result.current.addToCart(ITEM_A, 2);
      result.current.addToCart(ITEM_B, 1);
      result.current.addToCart(ITEM_A, 1);
    });

    expect(result.current.items).toHaveLength(2);
    expect(result.current.cartCount).toBe(4);
    expect(result.current.totalPrice).toBe(125);
  });

  it('clamps item quantity at MAX_CART_ITEM_QUANTITY and removes when updated to 0', async () => {
    const { result } = await renderHook(() => useCart(), { wrapper });

    await act(async () => {
      result.current.addToCart(ITEM_A, 150);
    });

    expect(result.current.items[0]?.quantity).toBe(MAX_CART_ITEM_QUANTITY);

    await act(async () => {
      result.current.updateQuantity(ITEM_A.id, 0);
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.cartCount).toBe(0);
  });

  it('clears all items and syncs empty cart to AsyncStorage', async () => {
    const { result } = await renderHook(() => useCart(), { wrapper });

    await act(async () => {
      result.current.addToCart(ITEM_A, 1);
      result.current.clearCart();
    });

    expect(result.current.items).toEqual([]);
    await waitFor(async () => {
      const stored = await AsyncStorage.getItem('@trendify/cart_items');
      expect(stored).toBe('[]');
    });
  });

  it('hydrates valid persisted items from AsyncStorage on mount', async () => {
    await AsyncStorage.setItem(
      '@trendify/cart_items',
      JSON.stringify([{ product: ITEM_B, quantity: 3 }])
    );

    const { result } = await renderHook(() => useCart(), { wrapper });

    await waitFor(() => expect(result.current.items).toHaveLength(1));
    expect(result.current.cartCount).toBe(3);
    expect(result.current.totalPrice).toBe(150);
  });
});
