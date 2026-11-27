/**
 * Formats a numeric monetary amount as a currency string.
 */
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
