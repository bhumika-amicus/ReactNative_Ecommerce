import type { CheckoutFormData, FormErrors } from '../types/checkout';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HAS_LETTER_REGEX = /[a-zA-Z]/;
const POSTAL_CODE_REGEX = /^[A-Za-z0-9\s-]{4,10}$/;
const PHONE_CHARS_REGEX = /^[+\d\s()-]+$/;

export type CheckoutTextField = Exclude<keyof CheckoutFormData, 'shippingMethod'>;

const TEXT_FIELDS: readonly CheckoutTextField[] = [
  'fullName',
  'email',
  'address',
  'city',
  'postalCode',
  'phone',
];

const FIELD_VALIDATORS: Record<CheckoutTextField, (value: string) => string | undefined> = {
  fullName: (raw) => {
    const val = raw.trim();
    if (!val) return 'Full name is required';
    if (val.length < 2 || !HAS_LETTER_REGEX.test(val)) {
      return 'Please enter a valid full name';
    }
    return undefined;
  },
  email: (raw) => {
    const val = raw.trim();
    if (!val) return 'Email address is required';
    if (!EMAIL_REGEX.test(val)) return 'Please enter a valid email address';
    return undefined;
  },
  address: (raw) => {
    const val = raw.trim();
    if (!val) return 'Street address is required';
    if (val.length < 5) return 'Please enter a complete delivery address';
    return undefined;
  },
  city: (raw) => {
    const val = raw.trim();
    if (!val) return 'City is required';
    if (val.length < 2 || !HAS_LETTER_REGEX.test(val)) {
      return 'Please enter a valid city name';
    }
    return undefined;
  },
  postalCode: (raw) => {
    const val = raw.trim();
    if (!val) return 'Postal / ZIP code is required';
    if (!POSTAL_CODE_REGEX.test(val)) {
      return 'Enter a valid postal code (4–10 characters)';
    }
    return undefined;
  },
  phone: (raw) => {
    const val = raw.trim();
    if (!val) return 'Phone number is required';
    if (!PHONE_CHARS_REGEX.test(val)) {
      return 'Phone number may only contain digits and +, -, ( )';
    }
    const digitsCount = val.replace(/\D/g, '').length;
    if (digitsCount < 10 || digitsCount > 15) {
      return 'Phone number must be between 10 and 15 digits';
    }
    return undefined;
  },
};

/**
 * Validates a single checkout text field for onBlur feedback.
 */
export function validateCheckoutField(
  field: CheckoutTextField,
  value: string
): string | undefined {
  return FIELD_VALIDATORS[field](value);
}

/**
 * Trims whitespace from all text fields prior to validation and confirmation.
 */
export function trimCheckoutFormData(
  data: CheckoutFormData
): CheckoutFormData {
  return {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    address: data.address.trim(),
    city: data.city.trim(),
    postalCode: data.postalCode.trim(),
    phone: data.phone.trim(),
    shippingMethod: data.shippingMethod,
  };
}

/**
 * Pure validation function for checkout form data.
 * Zero React dependencies, 100% deterministic and unit-testable.
 */
export function validateCheckoutForm(data: CheckoutFormData): FormErrors {
  const errors: FormErrors = {};

  for (const field of TEXT_FIELDS) {
    const error = validateCheckoutField(field, data[field]);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}
