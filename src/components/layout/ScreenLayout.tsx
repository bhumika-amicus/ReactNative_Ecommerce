import type { PropsWithChildren, ReactNode } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { AppHeader } from './AppHeader';

export type ScreenLayoutProps = PropsWithChildren<{
  title: string;
  showBack?: boolean;
  showCart?: boolean;
  showSearch?: boolean;
  rightAction?: ReactNode;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}>;

/**
 * Shared screen shell combining SafeAreaView (with configurable edges for tab vs. stack
 * screens) and AppHeader so screens stay free of repeated top-bar scaffolding.
 */
export function ScreenLayout({
  title,
  showBack = false,
  showCart = false,
  showSearch = false,
  rightAction,
  edges = ['top'],
  style,
  children,
}: ScreenLayoutProps) {
  return (
    <SafeAreaView style={[styles.safeArea, style]} edges={edges}>
      <AppHeader
        title={title}
        showBack={showBack}
        showCart={showCart}
        showSearch={showSearch}
        rightAction={rightAction}
      />
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
});
