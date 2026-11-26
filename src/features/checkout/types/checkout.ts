import type { RadioOption } from '@/components/ui';

export type ShippingMethodId = 'standard' | 'express' | 'overnight';

export interface CheckoutFormData {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  shippingMethod: ShippingMethodId;
  saveAddress: boolean;
  sameAsBilling: boolean;
}

export type FormErrors = Partial<Record<keyof CheckoutFormData, string>>;

export const SHIPPING_OPTIONS: RadioOption<ShippingMethodId>[] = [
  {
    value: 'standard',
    title: 'Standard Delivery',
    subtitle: 'Estimated 3–5 business days',
    price: 'FREE',
  },
  {
    value: 'express',
    title: 'Express Shipping',
    subtitle: 'Estimated 1–2 business days',
    price: '$9.99',
    badge: 'Popular',
  },
  {
    value: 'overnight',
    title: 'Overnight Priority',
    subtitle: 'Guaranteed next business day',
    price: '$19.99',
    badge: 'Fastest',
  },
];

export const SHIPPING_RATES: Record<ShippingMethodId, number> = {
  standard: 0,
  express: 9.99,
  overnight: 19.99,
};
