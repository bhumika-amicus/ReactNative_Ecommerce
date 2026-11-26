import type { CheckoutFormData, FormErrors } from '../types/checkout';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Pure validation function for checkout form data.
 * Zero React dependencies, 100% deterministic and unit-testable.
 */
export function validateCheckoutForm(data: CheckoutFormData): FormErrors {
  const errors: FormErrors = {};

  // Full Name: required, min 2 chars
  if (!data.fullName.trim()) {
    errors.fullName = 'Full name is required';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Name must be at least 2 characters';
  }

  // Email: required, standard regex check
  if (!data.email.trim()) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address';
  }

  // Street Address: required, min 5 chars
  if (!data.address.trim()) {
    errors.address = 'Street address is required';
  } else if (data.address.trim().length < 5) {
    errors.address = 'Please enter a complete delivery address';
  }

  // City: required
  if (!data.city.trim()) {
    errors.city = 'City is required';
  }

  // Postal Code: required, min 4 chars
  if (!data.postalCode.trim()) {
    errors.postalCode = 'Postal / ZIP code is required';
  } else if (data.postalCode.trim().length < 4) {
    errors.postalCode = 'Enter a valid postal code';
  }

  // Phone: required, min 10 digits
  const cleanPhone = data.phone.replace(/\D/g, '');
  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (cleanPhone.length < 10) {
    errors.phone = 'Phone number must have at least 10 digits';
  }

  return errors;
}
