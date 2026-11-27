import { type ErrorBoundaryProps, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StatusMessage } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { CartProvider } from '@/context/CartContext';

/**
 * Global ErrorBoundary exported from the root layout.
 * Expo Router automatically wraps routes in a React Error Boundary using this component
 * to catch unexpected render/runtime crashes instead of showing a blank crash screen.
 */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaView style={styles.errorSafeArea}>
      <StatusMessage
        variant="error"
        title="Something went wrong"
        message={
          error.message || 'An unexpected error occurred. Please try again.'
        }
        actionLabel="Try Again"
        onAction={() => {
          void retry();
        }}
        style={styles.errorContainer}
      />
    </SafeAreaView>
  );
}

export default function RootLayout() {
  return (
    <CartProvider>
      <StatusBar style="dark" />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: Colors.light.background,
          },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="checkout" />
      </Stack>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  errorSafeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  errorContainer: {
    flex: 1,
  },
});
