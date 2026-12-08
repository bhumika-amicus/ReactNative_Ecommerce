/**
 * Formats a numeric monetary amount as a currency string.
 */
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Formats badge counts with a 99+ cap, returning undefined when count is 0.
 */
export function formatBadgeCount(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count > 99 ? '99+' : String(count);
}
