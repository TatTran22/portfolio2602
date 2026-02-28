export const SUPPORTED_LOCALES = ["en", "vi"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isValidLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    SUPPORTED_LOCALES.includes(value as Locale)
  );
}

/**
 * Resolve locale from the $lang route param.
 * - undefined param (optional segment absent) -> default locale
 * - valid locale string -> that locale
 * - anything else -> null (caller should 404 or redirect)
 */
export function resolveLocale(langParam: string | undefined): Locale | null {
  if (langParam === undefined) return DEFAULT_LOCALE;
  if (isValidLocale(langParam)) return langParam;
  return null;
}
