import { type ComponentRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';

import { ScreenLayout } from '@/components/layout/ScreenLayout';
import {
  Button,
  Card,
  InputField,
  RadioGroup,
  StatusMessage,
} from '@/components/ui';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { OrderSuccessModal } from '@/features/checkout/components/OrderSuccessModal';
import { OrderSummaryCard } from '@/features/checkout/components/OrderSummaryCard';
import {
  type CheckoutFormData,
  type FormErrors,
  SHIPPING_OPTIONS,
  SHIPPING_RATES,
} from '@/features/checkout/types/checkout';
import {
  type CheckoutTextField,
  trimCheckoutFormData,
  validateCheckoutField,
  validateCheckoutForm,
} from '@/features/checkout/utils/validateCheckout';
import { formatPrice } from '@/utils/format';

const INITIAL_FORM_DATA: CheckoutFormData = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  phone: '',
  shippingMethod: 'standard',
};

export default function CheckoutScreen() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { cartCount, totalPrice, clearCart } = useCart();

  // 1. Consolidated Form & Validation State (pre-filled from signed-in user)
  const [prevUserId, setPrevUserId] = useState<string | null>(user?.id ?? null);
  const [formData, setFormData] = useState<CheckoutFormData>(() =>
    user
      ? {
          ...INITIAL_FORM_DATA,
          fullName: user.savedAddress.recipientName,
          email: user.email,
          address: user.savedAddress.street,
          city: user.savedAddress.city,
          postalCode: user.savedAddress.postalCode,
          phone: user.savedAddress.phone,
        }
      : INITIAL_FORM_DATA
  );

  if ((user?.id ?? null) !== prevUserId) {
    setPrevUserId(user?.id ?? null);
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.savedAddress.recipientName,
        email: prev.email || user.email,
        address: prev.address || user.savedAddress.street,
        city: prev.city || user.savedAddress.city,
        postalCode: prev.postalCode || user.savedAddress.postalCode,
        phone: prev.phone || user.savedAddress.phone,
      }));
    }
  }
  const [errors, setErrors] = useState<FormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);

  // 2. Local Input Refs for Fast Mobile Keyboard Next-Chaining
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const addressRef = useRef<ComponentRef<typeof TextInput>>(null);
  const cityRef = useRef<ComponentRef<typeof TextInput>>(null);
  const postalCodeRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // 3. Dynamic Price Calculation
  const shippingCost = SHIPPING_RATES[formData.shippingMethod];
  const grandTotal = totalPrice + shippingCost;
  const selectedShippingOption = SHIPPING_OPTIONS.find(
    (o) => o.value === formData.shippingMethod
  );

  // 4. Unified Field Updater, Gentle onBlur Validator & Binding Helper
  const updateField = <K extends keyof CheckoutFormData>(
    field: K,
    value: CheckoutFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFieldBlur = (field: CheckoutTextField) => {
    const value = formData[field];
    // Validate on blur if user typed something, or once they attempted submit
    if (!value.trim() && !hasAttemptedSubmit) return;

    const fieldError = validateCheckoutField(field, value);
    setErrors((prev) => ({ ...prev, [field]: fieldError }));
  };

  const bindField = (field: CheckoutTextField) => ({
    value: formData[field],
    onChangeText: (text: string) => updateField(field, text),
    onBlur: () => handleFieldBlur(field),
    onClear: () => updateField(field, ''),
    error: errors[field],
    required: true,
  });

  // 5. Submit Order Handler
  const handlePlaceOrder = () => {
    Keyboard.dismiss();
    const trimmedData = trimCheckoutFormData(formData);
    const validationErrors = validateCheckoutForm(trimmedData);

    if (Object.keys(validationErrors).length > 0) {
      setHasAttemptedSubmit(true);
      setErrors(validationErrors);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setFormData(trimmedData);
    const randomId = `#TRD-${Math.floor(10000 + Math.random() * 90000)}`;
    setConfirmedTotal(grandTotal);
    setConfirmedOrderId(randomId);
    setOrderConfirmed(true);
    clearCart();
  };

  const handleFinishShopping = () => {
    setOrderConfirmed(false);
    router.replace('/(tabs)/products');
  };

  if (cartCount === 0 && !orderConfirmed) {
    return (
      <ScreenLayout title="Checkout" showBack edges={['top', 'bottom']}>
        <StatusMessage
          variant="empty"
          title="Your Cart is Empty"
          message="Add items to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          onAction={() => router.replace('/(tabs)/products')}
          style={styles.keyboardView}
        />
      </ScreenLayout>
    );
  }

  if (authLoading) {
    return (
      <ScreenLayout title="Checkout" showBack edges={['top', 'bottom']}>
        <View style={styles.authLoadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      </ScreenLayout>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/login?redirect=/checkout" />;
  }

  return (
    <ScreenLayout title="Checkout" showBack edges={['top', 'bottom']}>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Section 1: Delivery Address Form */}
          <Card variant="elevated" style={styles.cardSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shipping Address</Text>
              <Text style={styles.sectionSubtitle}>
                Where should we deliver your order?
              </Text>
            </View>

            <InputField
              label="Full Name"
              placeholder="e.g. Bhumika Deshmukh"
              {...bindField('fullName')}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
            />

            <InputField
              ref={emailRef}
              label="Email Address"
              placeholder="e.g. bhumika@example.com"
              {...bindField('email')}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => addressRef.current?.focus()}
            />

            <InputField
              ref={addressRef}
              label="Street Address"
              placeholder="e.g. 123 Park Avenue, Apt 4B"
              {...bindField('address')}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => cityRef.current?.focus()}
            />

            <View style={styles.row}>
              <View style={styles.col}>
                <InputField
                  ref={cityRef}
                  label="City"
                  placeholder="e.g. Mumbai"
                  {...bindField('city')}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => postalCodeRef.current?.focus()}
                />
              </View>

              <View style={styles.col}>
                <InputField
                  ref={postalCodeRef}
                  label="Postal / ZIP Code"
                  placeholder="e.g. 400001"
                  {...bindField('postalCode')}
                  keyboardType="numeric"
                  maxLength={10}
                  returnKeyType="next"
                  onSubmitEditing={() => phoneRef.current?.focus()}
                />
              </View>
            </View>

            <InputField
              ref={phoneRef}
              label="Phone Number"
              placeholder="e.g. 9876543210"
              {...bindField('phone')}
              keyboardType="phone-pad"
              maxLength={18}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
          </Card>

          {/* Section 2: Delivery Speed Selection */}
          <Card variant="elevated" style={styles.cardSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shipping Method</Text>
              <Text style={styles.sectionSubtitle}>
                Select your preferred delivery speed
              </Text>
            </View>

            <RadioGroup
              options={SHIPPING_OPTIONS}
              selectedValue={formData.shippingMethod}
              onSelect={(val) => updateField('shippingMethod', val)}
            />
          </Card>

          {/* Section 3: Price Breakdown */}
          <OrderSummaryCard
            cartCount={cartCount}
            subtotal={totalPrice}
            shippingCost={shippingCost}
            grandTotal={grandTotal}
          />

          {/* Place Order CTA */}
          <Button
            title={`Place Order • ${formatPrice(grandTotal)}`}
            variant="primary"
            size="lg"
            onPress={handlePlaceOrder}
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Order Confirmed Success Popup */}
      <OrderSuccessModal
        visible={orderConfirmed}
        orderId={confirmedOrderId}
        fullName={formData.fullName}
        email={formData.email}
        city={formData.city}
        postalCode={formData.postalCode}
        shippingTitle={selectedShippingOption?.title ?? 'Standard Delivery'}
        grandTotal={confirmedTotal}
        onDismiss={handleFinishShopping}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  authLoadingContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  cardSection: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  sectionHeader: {
    gap: Spacing.xxs,
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
  },
  sectionSubtitle: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  col: {
    flex: 1,
  },
  submitButton: {
    width: '100%',
    marginTop: Spacing.xs,
  },
});
