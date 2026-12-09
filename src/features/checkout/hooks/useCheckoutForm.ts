import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import {
  type CheckoutFormData,
  type FormErrors,
  SHIPPING_OPTIONS,
  SHIPPING_RATES,
} from '../types/checkout';
import {
  type CheckoutTextField,
  trimCheckoutFormData,
  validateCheckoutField,
  validateCheckoutForm,
} from '../utils/validateCheckout';

const INITIAL_FORM_DATA: CheckoutFormData = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  phone: '',
  shippingMethod: 'standard',
};

/**
 * Encapsulates checkout form state, signed-in user pre-fill, field binding,
 * validation, shipping calculations, and order submission.
 */
export function useCheckoutForm() {
  const router = useRouter();
  const { user, addOrder } = useAuth();
  const { items, cartCount, totalPrice, clearCart } = useCart();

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

  const shippingCost = SHIPPING_RATES[formData.shippingMethod];
  const grandTotal = totalPrice + shippingCost;
  const selectedShippingOption = SHIPPING_OPTIONS.find(
    (o) => o.value === formData.shippingMethod
  );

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

  const handlePlaceOrder = (onValidationError?: () => void) => {
    Keyboard.dismiss();
    const trimmedData = trimCheckoutFormData(formData);
    const validationErrors = validateCheckoutForm(trimmedData);

    if (Object.keys(validationErrors).length > 0) {
      setHasAttemptedSubmit(true);
      setErrors(validationErrors);
      onValidationError?.();
      return;
    }

    setFormData(trimmedData);
    const orderNumber = `TRD-${Math.floor(10000 + Math.random() * 90000)}`;
    const orderDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    void addOrder({
      id: orderNumber,
      date: orderDate,
      status: 'Processing',
      itemCount: cartCount,
      shippingMethod: selectedShippingOption?.title ?? 'Standard Delivery',
      total: grandTotal,
      items,
    });

    setConfirmedTotal(grandTotal);
    setConfirmedOrderId(`#${orderNumber}`);
    setOrderConfirmed(true);
    clearCart();
  };

  const handleFinishShopping = () => {
    setOrderConfirmed(false);
    router.replace('/(tabs)/products');
  };

  const handleViewOrders = () => {
    setOrderConfirmed(false);
    router.replace('/orders');
  };

  return {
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
  };
}
