/** Number formatting props shared by counters, charts and KPI cards. */
export type NumberFormatProps = {
  /** Custom formatter for displayed numbers. Overrides `decimals`, `prefix`, `suffix` and `locale`. */
  format?: (n: number) => string;
  /** Decimal places in the default formatter. Default `0`. */
  decimals?: number;
  /** Text placed before numbers, e.g. `"$"`. */
  prefix?: string;
  /** Text placed after numbers, e.g. `"%"`. */
  suffix?: string;
  /** Locale for digit grouping, pinned so web and video match. Default `"en-US"`. */
  locale?: string;
};

/** Formats a number with the default formatter: grouping, fixed decimals, prefix and suffix. */
export function formatNumber(
  n: number,
  { decimals = 0, prefix = "", suffix = "", locale = "en-US" }: NumberFormatProps = {},
): string {
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
  return `${prefix}${formatted}${suffix}`;
}

/** Returns the formatter a component should use for its props. */
export function numberFormatter(p: NumberFormatProps): (n: number) => string {
  return p.format ?? ((n: number) => formatNumber(n, p));
}
