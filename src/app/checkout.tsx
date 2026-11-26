import { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';

import { AppHeader } from '@/components/layout/AppHeader';
import {
  Button,
  Card,
  InputField,
  RadioGroup,
  SwitchRow,
} from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { OrderSuccessModal } from '@/features/checkout/components/OrderSuccessModal';
import {
  type CheckoutFormData,
  type FormErrors,
  SHIPPING_OPTIONS,
  SHIPPING_RATES,
} from '@/features/checkout/types/checkout';
import { validateCheckoutForm } from '@/features/checkout/utils/validateCheckout';

const INITIAL_FORM_DATA: CheckoutFormData = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  phone: '',
  shippingMethod: 'standard',
  saveAddress: true,
  sameAsBilling: true,
};

export default function CheckoutScreen() {
  const router = useRouter();
  const { cartCount, totalPrice, clearCart } = useCart();

  // 1. Consolidated Form & Validation State
  const [formData, setFormData] = useState<CheckoutFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState('');

  // 2. Local Input Refs for Fast Mobile Keyboard Next-Chaining (Zero Prop-Drilling)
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

  // 4. Unified Field Updater (Updates State + Clears Field Error Automatically)
  const updateField = <K extends keyof CheckoutFormData>(
    field: K,
    value: CheckoutFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // 5. Submit Order Handler
  const handlePlaceOrder = () => {
    const validationErrors = validateCheckoutForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    const randomId = `#TRD-${Math.floor(10000 + Math.random() * 90000)}`;
    setConfirmedOrderId(randomId);
    setOrderConfirmed(true);
    clearCart();
  };

  const handleFinishShopping = () => {
    setOrderConfirmed(false);
    router.replace('/(tabs)/products');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Checkout" showBack />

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
              value={formData.fullName}
              onChangeText={(text) => updateField('fullName', text)}
              onClear={() => updateField('fullName', '')}
              error={errors.fullName}
              required
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
            />

            <InputField
              ref={emailRef}
              label="Email Address"
              placeholder="e.g. bhumika@example.com"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
              onClear={() => updateField('email', '')}
              error={errors.email}
              required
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
              value={formData.address}
              onChangeText={(text) => updateField('address', text)}
              onClear={() => updateField('address', '')}
              error={errors.address}
              required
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
                  value={formData.city}
                  onChangeText={(text) => updateField('city', text)}
                  onClear={() => updateField('city', '')}
                  error={errors.city}
                  required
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
                  value={formData.postalCode}
                  onChangeText={(text) => updateField('postalCode', text)}
                  onClear={() => updateField('postalCode', '')}
                  error={errors.postalCode}
                  required
                  keyboardType="numeric"
                  returnKeyType="next"
                  onSubmitEditing={() => phoneRef.current?.focus()}
                />
              </View>
            </View>

            <InputField
              ref={phoneRef}
              label="Phone Number"
              placeholder="e.g. 9876543210"
              value={formData.phone}
              onChangeText={(text) => updateField('phone', text)}
              onClear={() => updateField('phone', '')}
              error={errors.phone}
              required
              keyboardType="phone-pad"
              returnKeyType="done"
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

          {/* Section 3: Delivery Preferences */}
          <Card variant="elevated" style={styles.cardSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Preferences</Text>
            </View>

            <SwitchRow
              title="Save address for future purchases"
              subtitle="Securely stored in your local account"
              value={formData.saveAddress}
              onValueChange={(val) => updateField('saveAddress', val)}
            />

            <SwitchRow
              title="Billing address same as shipping"
              subtitle="Charges billed to delivery location"
              value={formData.sameAsBilling}
              onValueChange={(val) => updateField('sameAsBilling', val)}
            />
          </Card>

          {/* Section 4: Price Breakdown */}
          <Card variant="elevated" style={styles.cardSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Items Subtotal ({cartCount}{' '}
                {cartCount === 1 ? 'item' : 'items'})
              </Text>
              <Text style={styles.summaryValue}>${totalPrice.toFixed(2)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping & Handling</Text>
              <Text
                style={[
                  styles.summaryValue,
                  shippingCost === 0 && styles.freeShippingText,
                ]}
              >
                {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
            </View>

            <View style={styles.trustBadge}>
              <ShieldCheck size={16} color={Colors.light.success} />
              <Text style={styles.trustBadgeText}>
                Encrypted & Secure 256-bit Checkout
              </Text>
            </View>
          </Card>

          {/* Place Order CTA */}
          <Button
            title={`Place Order • $${grandTotal.toFixed(2)}`}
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
        grandTotal={grandTotal}
        onDismiss={handleFinishShopping}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  keyboardView: {
    flex: 1,
    backgroundColor: Colors.light.background,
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: Typography.regular,
    color: Colors.light.textSecondary,
  },
  summaryValue: {
    fontSize: Typography.regular,
    fontWeight: '600',
    color: Colors.light.text,
  },
  freeShippingText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.xs,
  },
  totalLabel: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: Colors.light.text,
  },
  totalValue: {
    fontSize: Typography.heading,
    fontWeight: '800',
    color: Colors.light.primary,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.promos.blue.bg,
    paddingVertical: Spacing.two,
    borderRadius: Radius.small,
    marginTop: Spacing.xs,
  },
  trustBadgeText: {
    fontSize: Typography.micro,
    color: Colors.light.promos.blue.accent,
    fontWeight: '600',
  },
  submitButton: {
    width: '100%',
    marginTop: Spacing.xs,
  },
});
