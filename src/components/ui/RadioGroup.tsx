import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertCircle } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface RadioOption<T extends string = string> {
  value: T;
  title: string;
  subtitle?: string;
  price?: string;
  badge?: string;
}

export interface RadioGroupProps<T extends string = string> {
  label?: string;
  options: RadioOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  error?: string | null;
}

/**
 * Reusable, touch-friendly radio button group designed as selectable cards.
 * Ideal for checkout shipping methods, payment methods, or preference lists.
 */
export function RadioGroup<T extends string = string>({
  label,
  options,
  selectedValue,
  onSelect,
  error,
}: RadioGroupProps<T>) {
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      {/* Optional Section Label */}
      {label && <Text style={styles.label}>{label}</Text>}

      {/* Options List */}
      <View style={styles.optionsList}>
        {options.map((option) => {
          const isSelected = selectedValue === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() => onSelect(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${option.title}${option.price ? `, ${option.price}` : ''}`}
              style={({ pressed }) => [
                styles.card,
                isSelected && styles.cardSelected,
                pressed && styles.cardPressed,
              ]}
            >
              {/* Radio Indicator Circle */}
              <View
                style={[
                  styles.outerCircle,
                  isSelected && styles.outerCircleSelected,
                ]}
              >
                {isSelected && <View style={styles.innerDot} />}
              </View>

              {/* Title & Subtitle */}
              <View style={styles.infoContainer}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.title, isSelected && styles.titleSelected]}
                  >
                    {option.title}
                  </Text>
                  {option.badge && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{option.badge}</Text>
                    </View>
                  )}
                </View>

                {option.subtitle && (
                  <Text style={styles.subtitle}>{option.subtitle}</Text>
                )}
              </View>

              {/* Price Tag */}
              {option.price && (
                <Text
                  style={[
                    styles.price,
                    option.price.toLowerCase() === 'free'
                      ? styles.priceFree
                      : styles.pricePaid,
                  ]}
                >
                  {option.price}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Validation Error Message */}
      {hasError && (
        <View style={styles.errorRow}>
          <AlertCircle size={14} color={Colors.light.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  label: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.text,
  },
  optionsList: {
    gap: Spacing.two,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.button,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  cardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.promos.blue.bg,
  },
  cardPressed: {
    opacity: 0.85,
  },
  outerCircle: {
    width: 20,
    height: 20,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Colors.light.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerCircleSelected: {
    borderColor: Colors.light.primary,
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.primary,
  },
  infoContainer: {
    flex: 1,
    gap: Spacing.xxs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    fontSize: Typography.regular,
    fontWeight: '500',
    color: Colors.light.text,
  },
  titleSelected: {
    fontWeight: '700',
    color: Colors.light.text,
  },
  badge: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.xxs,
    borderRadius: Radius.small,
  },
  badgeText: {
    fontSize: Typography.micro,
    fontWeight: '700',
    color: Colors.light.textInverse,
  },
  subtitle: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  price: {
    fontSize: Typography.regular,
    fontWeight: '700',
  },
  priceFree: {
    color: Colors.light.success,
  },
  pricePaid: {
    color: Colors.light.text,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xxs,
  },
  errorText: {
    fontSize: Typography.caption,
    color: Colors.light.danger,
    fontWeight: '500',
  },
});
