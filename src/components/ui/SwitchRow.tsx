import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface SwitchRowProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (newValue: boolean) => void;
  disabled?: boolean;
}

/**
 * Reusable mobile toggle row combining a title/subtitle with React Native's native Switch.
 * Tapping anywhere on the row toggles the switch for an effortless mobile touch experience.
 */
export function SwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps) {
  const handleToggle = () => {
    if (!disabled) {
      onValueChange(!value);
    }
  };

  return (
    <Pressable
      onPress={handleToggle}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={`${title}${subtitle ? `, ${subtitle}` : ''}`}
      style={({ pressed }) => [
        styles.container,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.textContainer}>
        <Text style={[styles.title, disabled && styles.textDisabled]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.subtitle, disabled && styles.textDisabled]}>
            {subtitle}
          </Text>
        )}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{
          false: Colors.light.border,
          true: Colors.light.primary,
        }}
        thumbColor={Colors.light.surface}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.button,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: Colors.light.backgroundElement,
  },
  textContainer: {
    flex: 1,
    gap: Spacing.xxs,
  },
  title: {
    fontSize: Typography.regular,
    fontWeight: '600',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  textDisabled: {
    color: Colors.light.textSecondary,
  },
});
