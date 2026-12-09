import { Redirect, useRouter } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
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
import { useCheckoutForm } from '@/features/checkout/hooks/useCheckoutForm';
import { SHIPPING_OPTIONS } from '@/features/checkout/types/checkout';
import { formatPrice } from '@/utils/format';

export default function CheckoutScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { cartCount, totalPrice } = useCart();

  const {
    formData,
    shippingCost,
    grandTotal,
    selectedShippingOption,
    orderConfirmed,
    confirmedOrderId,
    confirmedTotal,
    updateField,
    bindField,
    handlePlaceOrder,
    handleFinishShopping,
    handleViewOrders,
  } = useCheckoutForm();

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const addressRef = useRef<ComponentRef<typeof TextInput>>(null);
  const cityRef = useRef<ComponentRef<typeof TextInput>>(null);
  const postalCodeRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const handleSubmit = () => {
    handlePlaceOrder(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
  };

  // Check auth before cart state so unauthenticated users are always redirected first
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

  return (
    <ScreenLayout title="Checkout" showBack edges={['top', 'bottom']}>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
            onPress={handleSubmit}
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
        onViewOrders={handleViewOrders}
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
