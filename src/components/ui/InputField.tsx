import { type ComponentRef, type ReactNode, type Ref, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { AlertCircle, X } from 'lucide-react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface InputFieldProps extends TextInputProps {
  label: string;
  error?: string | null;
  helperText?: string;
  required?: boolean;
  onClear?: () => void;
  rightElement?: ReactNode;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

/**
 * Reusable, theme-compliant mobile text input with label, clear button,
 * focus highlights, error messaging, and ref chaining support.
 */
export function InputField({
  label,
  error,
  helperText,
  required = false,
  value,
  onChangeText,
  onClear,
  rightElement,
  onFocus,
  onBlur,
  style,
  editable = true,
  ref,
  ...restProps
}: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus: TextInputProps['onFocus'] = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur: TextInputProps['onBlur'] = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const hasError = Boolean(error);
  const showClearButton = Boolean(
    onClear && value && value.length > 0 && editable
  );

  return (
    <View style={styles.container}>
      {/* Label Row */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.requiredStar}>*</Text>}
      </View>

      {/* Input Wrapper */}
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          hasError && styles.inputWrapperError,
          !editable && styles.inputWrapperDisabled,
        ]}
      >
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={editable}
          placeholderTextColor={Colors.light.textSecondary}
          style={[styles.input, style]}
          {...restProps}
        />

        {showClearButton && (
          <Pressable
            onPress={onClear}
            hitSlop={8}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
          >
            <X size={16} color={Colors.light.textSecondary} />
          </Pressable>
        )}

        {rightElement}
      </View>

      {/* Error or Helper Message */}
      {hasError ? (
        <View style={styles.messageRow}>
          <AlertCircle size={14} color={Colors.light.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  label: {
    fontSize: Typography.small,
    fontWeight: '600',
    color: Colors.light.text,
  },
  requiredStar: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.danger,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.button,
    paddingHorizontal: Spacing.three,
    minHeight: 48,
  },
  inputWrapperFocused: {
    borderColor: Colors.light.primary,
  },
  inputWrapperError: {
    borderColor: Colors.light.danger,
  },
  inputWrapperDisabled: {
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
  },
  input: {
    flex: 1,
    fontSize: Typography.regular,
    color: Colors.light.text,
    paddingVertical: Spacing.two,
  },
  clearButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  messageRow: {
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
  helperText: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xxs,
  },
});
