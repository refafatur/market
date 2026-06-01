/**
 * Format number to Indonesian Rupiah currency format
 * @param value - Number to format
 * @returns Formatted string with Rp prefix
 * Examples:
 * - 10000 → "Rp 10.000"
 * - 150000 → "Rp 150.000"
 * - 2500000 → "Rp 2.500.000"
 */
export const formatCurrency = (value: number | string): string => {
  const num = typeof value === "string" ? parseInt(value) : value;

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

/**
 * Format number for display (Rp prefix only, no .00)
 * @param value - Number to format
 * @returns Formatted string with Rp prefix
 */
export const formatRupiah = (value: number | string): string => {
  const num = typeof value === "string" ? parseInt(value) : value;
  const formatted = num.toLocaleString("id-ID");
  return `Rp ${formatted}`;
};

/**
 * Parse currency input with thousand separators
 * @param value - String value from input
 * @returns Number without separators
 * Examples:
 * - "10.000" → 10000
 * - "1.500.000" → 1500000
 */
export const parseCurrencyInput = (value: string): number => {
  const cleaned = value.replace(/\./g, "");
  return parseInt(cleaned) || 0;
};

/**
 * Format number for currency input field (with thousand separators)
 * @param value - Number value
 * @returns Formatted string with dots as thousand separators
 * Examples:
 * - 10000 → "10.000"
 * - 1500000 → "1.500.000"
 */
export const formatCurrencyInput = (value: number | string): string => {
  const num =
    typeof value === "string" ? parseInt(value.replace(/\./g, "")) : value;
  return num.toLocaleString("id-ID");
};
