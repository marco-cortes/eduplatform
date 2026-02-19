/**
 * Shared formatting utilities (clean code: single source of truth).
 */

export type DateFormatOptions = {
  dateStyle?: "full" | "long" | "medium" | "short";
  timeStyle?: "full" | "long" | "medium" | "short";
  timeZone?: string;
};

/**
 * Format ISO date string for display.
 */
export function formatDate(
  iso: string,
  options: DateFormatOptions = {}
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: options.dateStyle ?? "long",
    timeStyle: options.timeStyle,
    timeZone: options.timeZone,
  }).format(date);
}

/**
 * Format date short (e.g. for tables).
 */
export function formatDateShort(iso: string): string {
  return formatDate(iso, { dateStyle: "short" });
}

/**
 * Format date with time (e.g. for notifications).
 */
export function formatDateTime(iso: string, timeZone?: string): string {
  return formatDate(iso, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });
}

/**
 * Format price for display (same currency/locale across app).
 */
export function formatPrice(price: number, currency = "USD"): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

/**
 * Alias for formatPrice (currency display).
 */
export function formatCurrency(amount: number, currency = "USD"): string {
  return formatPrice(amount, currency);
}

/**
 * Format duration in seconds to human string (e.g. "5m", "1h 30m").
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}m`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/**
 * Format rating (e.g. 4.5 -> "4.5").
 */
export function formatRating(value: number, decimals = 1): string {
  return Number(value).toFixed(decimals);
}

/**
 * Capitalize first letter of a string.
 */
export function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
