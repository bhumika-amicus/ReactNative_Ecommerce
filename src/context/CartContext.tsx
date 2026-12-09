import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';

import type { Product } from '@/features/products/types/product';

export const MAX_CART_ITEM_QUANTITY = 99;
const CART_STORAGE_KEY = '@trendify/cart_items';

export type CartItem = {
  product: Product;
  quantity: number;
};

/**
 * Runtime guard validating persisted cart entries read from AsyncStorage
 * so corrupted or outdated disk payloads never crash the UI.
 */
function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false;
  if (!('quantity' in value) || !('product' in value)) return false;
  if (typeof value.quantity !== 'number' || value.quantity <= 0) return false;

  const { product } = value;
  if (typeof product !== 'object' || product === null) return false;

  return (
    'id' in product &&
    typeof product.id === 'string' &&
    'title' in product &&
    typeof product.title === 'string' &&
    'price' in product &&
    typeof product.price === 'number' &&
    'rating' in product &&
    typeof product.rating === 'number' &&
    'reviewsCount' in product &&
    typeof product.reviewsCount === 'number' &&
    'image' in product &&
    typeof product.image === 'string' &&
    'category' in product &&
    typeof product.category === 'string'
  );
}

function parseStoredCart(raw: string): CartItem[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isValidCartItem);
}

type CartAction =
  | { type: 'HYDRATE'; payload: CartItem[] }
  | { type: 'ADD_ITEM'; payload: { product: Product; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' };

/**
 * Pure reducer handling all cart state transitions in one predictable switch.
 */
function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'HYDRATE':
      return action.payload;

    case 'ADD_ITEM': {
      const { product, quantity } = action.payload;
      if (quantity <= 0) return state;

      const existingIndex = state.findIndex(
        (item) => item.product.id === product.id
      );

      //checks if product.id already exists in state:
      //Already in cart: adds the quantity to the existing item (capped at MAX_CART_ITEM_QUANTITY = 99).
      //New item: appends { product, quantity } to the items array.

      if (existingIndex > -1) {
        return state.map((item, index) =>
          index === existingIndex
            ? {
              ...item,
              quantity: Math.min(
                MAX_CART_ITEM_QUANTITY,
                item.quantity + quantity
              ),
            }
            : item
        );
      }

      return [
        ...state,
        { product, quantity: Math.min(MAX_CART_ITEM_QUANTITY, quantity) },
      ];
    }

    case 'REMOVE_ITEM':
      return state.filter(
        (item) => item.product.id !== action.payload.productId
      );

    case 'UPDATE_QUANTITY': {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        return state.filter((item) => item.product.id !== productId);
      }

      const clampedQuantity = Math.min(MAX_CART_ITEM_QUANTITY, quantity);
      return state.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: clampedQuantity }
          : item
      );
    }

    case 'CLEAR_CART':
      return [];
  }
}

export type CartContextType = {
  items: CartItem[];
  cartCount: number;
  totalPrice: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: PropsWithChildren) {
  const [items, dispatch] = useReducer(cartReducer, []);
  //isHydrated simply means "Do not write to disk until we finish reading from disk!
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate saved cart items from AsyncStorage once on app launch
  useEffect(() => {
    let isMounted = true;

    async function hydrateCart() {
      try {
        const stored = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (stored && isMounted) {
          const savedItems = parseStoredCart(stored);
          if (savedItems.length > 0) {
            dispatch({ type: 'HYDRATE', payload: savedItems });
          }
        }
      } catch (err: unknown) {
        if (__DEV__) {
          console.warn('Failed to hydrate cart from AsyncStorage:', err);
        }
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    }

    void hydrateCart();

    return () => {
      isMounted = false;
    };
  }, []);

  // Persist cart changes to disk only AFTER initial hydration finishes
  useEffect(() => {
    if (!isHydrated) return;

    async function persistCart() {
      try {
        await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (err: unknown) {
        if (__DEV__) {
          console.warn('Failed to persist cart to AsyncStorage:', err);
        }
      }
    }

    void persistCart();
  }, [items, isHydrated]);

  // Derived state: total count of all units in cart
  const cartCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  // Derived state: grand total price of all items in cart
  const totalPrice = useMemo(() => {
    return items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  }, [items]);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    dispatch({ type: 'ADD_ITEM', payload: { product, quantity } });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { productId } });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const value = useMemo(
    () => ({
      items,
      cartCount,
      totalPrice,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      cartCount,
      totalPrice,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
