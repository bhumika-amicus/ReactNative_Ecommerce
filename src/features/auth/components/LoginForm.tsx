import { Eye, EyeOff, Lock } from 'lucide-react-native';
import { type ComponentRef, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button, InputField } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { DEMO_USER_CREDENTIALS, useAuth } from '@/context/AuthContext';

type LoginErrors = {
  email?: string;
  password?: string;
};

type LoginFormProps = {
  onSuccess?: () => void;
};

/**
 * Clean, unboxed mobile sign-in form shared by the Login modal/route
 * and the logged-out Account tab.
 */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const { login } = useAuth();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: LoginErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.trim().length < 4) {
      nextErrors.password = 'Password must be at least 4 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async () => {
    Keyboard.dismiss();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(email, password);
      onSuccess?.();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setEmail(DEMO_USER_CREDENTIALS.email);
    setPassword(DEMO_USER_CREDENTIALS.password);
    setErrors({});
    setFormError(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <View style={styles.badgeCircle}>
            <Lock size={24} color={Colors.light.primary} />
          </View>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.subheading}>
            Sign in to access your saved address, orders, and fast checkout.
          </Text>
        </View>

        <View style={styles.form}>
          <InputField
            label="Email Address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
              if (formError) setFormError(null);
            }}
            onClear={() => setEmail('')}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <InputField
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }));
              }
              if (formError) setFormError(null);
            }}
            error={errors.password}
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={() => {
              void handleLogin();
            }}
            rightElement={
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
                style={styles.eyeButton}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                {showPassword ? (
                  <EyeOff size={18} color={Colors.light.textSecondary} />
                ) : (
                  <Eye size={18} color={Colors.light.textSecondary} />
                )}
              </Pressable>
            }
          />

          {formError && <Text style={styles.formError}>{formError}</Text>}

          <View style={styles.actions}>
            <Button
              title="Sign In"
              variant="primary"
              size="lg"
              loading={submitting}
              onPress={() => {
                void handleLogin();
              }}
            />

            <Button
              title="Fill Demo Account"
              variant="outline"
              size="md"
              disabled={submitting}
              onPress={handleFillDemo}
            />

            <Text style={styles.demoHint}>
              Demo: {DEMO_USER_CREDENTIALS.email} /{' '}
              {DEMO_USER_CREDENTIALS.password}
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  headerBlock: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  badgeCircle: {
    width: Spacing.massive,
    height: Spacing.massive,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.promos.blue.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  heading: {
    fontSize: Typography.heading,
    fontWeight: '800',
    color: Colors.light.text,
  },
  subheading: {
    fontSize: Typography.small,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.two,
  },
  form: {
    gap: Spacing.base,
  },
  eyeButton: {
    paddingLeft: Spacing.sm,
  },
  formError: {
    fontSize: Typography.caption,
    fontWeight: '600',
    color: Colors.light.danger,
  },
  actions: {
    marginTop: Spacing.xs,
    gap: Spacing.gap,
  },
  demoHint: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
});
