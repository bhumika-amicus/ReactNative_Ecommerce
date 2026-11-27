import type { ComponentType, ReactNode } from 'react';
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import {
  AlertCircle,
  AlertTriangle,
  Info,
  RotateCcw,
  SearchX,
} from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Button, type ButtonVariant } from './Button';

export type StatusMessageVariant = 'error' | 'warning' | 'empty' | 'info';

export interface StatusMessageProps {
  variant?: StatusMessageVariant;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

type VariantConfig = {
  Icon: ComponentType<{ size: number; color: string }>;
  iconColor: string;
  circleBg: string;
  defaultTitle: string;
  buttonVariant: ButtonVariant;
};

const VARIANT_CONFIG: Record<StatusMessageVariant, VariantConfig> = {
  error: {
    Icon: AlertCircle,
    iconColor: Colors.light.danger,
    circleBg: Colors.light.promos.rose.bg,
    defaultTitle: 'Something went wrong',
    buttonVariant: 'primary',
  },
  warning: {
    Icon: AlertTriangle,
    iconColor: Colors.light.promos.amber.accent,
    circleBg: Colors.light.promos.amber.bg,
    defaultTitle: 'Attention needed',
    buttonVariant: 'secondary',
  },
  info: {
    Icon: Info,
    iconColor: Colors.light.primary,
    circleBg: Colors.light.promos.blue.bg,
    defaultTitle: 'Heads up',
    buttonVariant: 'secondary',
  },
  empty: {
    Icon: SearchX,
    iconColor: Colors.light.textSecondary,
    circleBg: Colors.light.backgroundElement,
    defaultTitle: 'Nothing found',
    buttonVariant: 'secondary',
  },
};

/**
 * Unified reusable status feedback component for errors, warnings, info notices,
 * and empty states. Supports both full-area layout and compact inline section cards.
 */
export function StatusMessage({
  variant = 'info',
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
  icon,
  style,
}: StatusMessageProps) {
  const config = VARIANT_CONFIG[variant];
  const { Icon } = config;
  const resolvedTitle = title ?? config.defaultTitle;

  if (compact) {
    return (
      <View style={[styles.compactContainer, style]}>
        {icon ?? <Icon size={Typography.subtitle} color={config.iconColor} />}
        <Text style={styles.compactMessage}>{message}</Text>
        {onAction && actionLabel && (
          <Pressable
            onPress={onAction}
            hitSlop={8}
            style={({ pressed }) => [
              styles.compactActionBtn,
              pressed && styles.compactActionPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
          >
            <RotateCcw size={Typography.sub} color={Colors.light.primary} />
            <Text style={styles.compactActionText}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconCircle, { backgroundColor: config.circleBg }]}>
        {icon ?? <Icon size={Spacing.xxl} color={config.iconColor} />}
      </View>

      <Text style={styles.title}>{resolvedTitle}</Text>
      <Text style={styles.message}>{message}</Text>

      {onAction && actionLabel && (
        <Button
          title={actionLabel}
          variant={config.buttonVariant}
          size="md"
          onPress={onAction}
          style={styles.actionButton}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
  },
  iconCircle: {
    width: Spacing.massive,
    height: Spacing.massive,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  message: {
    fontSize: Typography.small,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.title,
    marginBottom: Spacing.four,
  },
  actionButton: {
    paddingHorizontal: Spacing.four,
  },
  compactContainer: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.three,
  },
  compactMessage: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  compactActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.backgroundElement,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.gap,
    borderRadius: Radius.pill,
  },
  compactActionPressed: {
    opacity: 0.7,
  },
  compactActionText: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: Colors.light.primary,
  },
});
