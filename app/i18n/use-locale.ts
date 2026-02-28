import { useIntl } from "react-intl";
import type { Locale } from "./config";

export function useLocale(): Locale {
  return useIntl().locale as Locale;
}
