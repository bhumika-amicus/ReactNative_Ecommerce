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

import mockUsers from '@/data/users.json';

const AUTH_STORAGE_KEY = '@trendify/auth_user';
const AUTH_DELAY_MS = 450;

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
  itemCount: number;
  shippingMethod: string;
  total: number;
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
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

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
    Array.isArray(value.recentOrders)
  );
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
            setUser(parsed);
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

    const { password: _omittedPassword, ...authenticatedUser } = matchedUser;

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

      await AsyncStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify(updatedUser)
      );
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
    }),
    [user, isLoading, login, logout, updateAvatar]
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
