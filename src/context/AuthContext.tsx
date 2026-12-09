import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { CartItem } from '@/context/CartContext';
import mockUsers from '@/data/users.json';

const AUTH_STORAGE_KEY = '@trendify/auth_user';
const AUTH_DELAY_MS = 450;

function getOrdersStorageKey(userId: string): string {
  return `@trendify/orders_${userId}`;
}

function getAvatarStorageKey(userId: string): string {
  return `@trendify/avatar_${userId}`;
}

export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type SavedAddress = {
  recipientName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
};

export type OrderRecord = {
  id: string;
  date: string;
  status: OrderStatus;
  itemCount: number;
  shippingMethod: string;
  total: number;
  items: CartItem[];
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUri?: string;
  savedAddress: SavedAddress;
  recentOrders: OrderRecord[];
};

const primaryDemoUser = mockUsers[0];

export const DEMO_USER_CREDENTIALS = {
  email: primaryDemoUser.email,
  password: primaryDemoUser.password,
} as const;

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateAvatar: (uri: string | null) => Promise<void>;
  addOrder: (order: OrderRecord) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === 'Processing' ||
    value === 'Shipped' ||
    value === 'Delivered' ||
    value === 'Cancelled'
  );
}

function toOrderStatus(value: string): OrderStatus {
  return isOrderStatus(value) ? value : 'Processing';
}

function isValidOrderRecord(value: unknown): value is OrderRecord {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'date' in value &&
    typeof value.date === 'string' &&
    'status' in value &&
    isOrderStatus(value.status) &&
    'itemCount' in value &&
    typeof value.itemCount === 'number' &&
    'shippingMethod' in value &&
    typeof value.shippingMethod === 'string' &&
    'total' in value &&
    typeof value.total === 'number' &&
    'items' in value &&
    Array.isArray(value.items)
  );
}

/**
 * Runtime guard validating persisted auth user payloads read from AsyncStorage.
 */
function isValidAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'email' in value &&
    typeof value.email === 'string' &&
    'phone' in value &&
    typeof value.phone === 'string' &&
    'savedAddress' in value &&
    typeof value.savedAddress === 'object' &&
    value.savedAddress !== null &&
    'recentOrders' in value &&
    Array.isArray(value.recentOrders) &&
    value.recentOrders.every(isValidOrderRecord)
  );
}

async function readSavedOrders(userId: string): Promise<OrderRecord[] | null> {
  const raw = await AsyncStorage.getItem(getOrdersStorageKey(userId));
  if (!raw) return null;

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return null;

  return parsed.filter(isValidOrderRecord);
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrateAuth() {
      try {
        const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (stored && isMounted) {
          const parsed: unknown = JSON.parse(stored);
          if (isValidAuthUser(parsed)) {
            const [persistedOrders, persistedAvatar] = await Promise.all([
              readSavedOrders(parsed.id),
              AsyncStorage.getItem(getAvatarStorageKey(parsed.id)),
            ]);
            setUser({
              ...parsed,
              avatarUri: persistedAvatar ?? parsed.avatarUri,
              recentOrders: persistedOrders ?? parsed.recentOrders,
            });
          }
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('Failed to hydrate auth session:', error);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void hydrateAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const trimmedEmail = email.trim().toLowerCase();

    await new Promise((resolve) => setTimeout(resolve, AUTH_DELAY_MS));

    const matchedUser = mockUsers.find(
      (candidate) =>
        candidate.email.toLowerCase() === trimmedEmail &&
        candidate.password === password
    );

    if (!matchedUser) {
      throw new Error(
        'Invalid email or password. Try the demo credentials below.'
      );
    }

    const seededOrders: OrderRecord[] = matchedUser.recentOrders.map(
      (order) => ({
        ...order,
        status: toOrderStatus(order.status),
      })
    );
    const [savedOrders, savedAvatar] = await Promise.all([
      readSavedOrders(matchedUser.id),
      AsyncStorage.getItem(getAvatarStorageKey(matchedUser.id)),
    ]);

    const authenticatedUser: AuthUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      phone: matchedUser.phone,
      avatarUri: savedAvatar ?? undefined,
      savedAddress: matchedUser.savedAddress,
      recentOrders: savedOrders ?? seededOrders,
    };

    await AsyncStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify(authenticatedUser)
    );
    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const updateAvatar = useCallback(
    async (uri: string | null) => {
      if (!user) return;

      const updatedUser: AuthUser = {
        ...user,
        avatarUri: uri ?? undefined,
      };

      const avatarKey = getAvatarStorageKey(user.id);
      await Promise.all([
        uri
          ? AsyncStorage.setItem(avatarKey, uri)
          : AsyncStorage.removeItem(avatarKey),
        AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser)),
      ]);
      setUser(updatedUser);
    },
    [user]
  );

  const addOrder = useCallback(
    async (order: OrderRecord) => {
      if (!user) return;

      const nextOrders = [order, ...user.recentOrders];
      const updatedUser: AuthUser = {
        ...user,
        recentOrders: nextOrders,
      };

      await Promise.all([
        AsyncStorage.setItem(
          getOrdersStorageKey(user.id),
          JSON.stringify(nextOrders)
        ),
        AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser)),
      ]);
      setUser(updatedUser);
    },
    [user]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      if (!user) return;

      const nextOrders = user.recentOrders.map((order) =>
        order.id === orderId && order.status === 'Processing'
          ? { ...order, status: 'Cancelled' as const }
          : order
      );
      const updatedUser: AuthUser = {
        ...user,
        recentOrders: nextOrders,
      };

      await Promise.all([
        AsyncStorage.setItem(
          getOrdersStorageKey(user.id),
          JSON.stringify(nextOrders)
        ),
        AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser)),
      ]);
      setUser(updatedUser);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      updateAvatar,
      addOrder,
      cancelOrder,
    }),
    [user, isLoading, login, logout, updateAvatar, addOrder, cancelOrder]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
