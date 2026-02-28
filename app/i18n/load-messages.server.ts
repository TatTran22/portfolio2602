import type { Locale } from "./config";
import en from "./messages/en.json";
import vi from "./messages/vi.json";

const messages: Record<Locale, Record<string, string>> = { en, vi };

export function loadMessages(locale: Locale): Record<string, string> {
  return messages[locale];
}
