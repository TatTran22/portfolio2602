import { useLocation, useParams, Link } from "react-router";
import { useIntl } from "react-intl";
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from "~/i18n/config";
import type { Locale } from "~/i18n/config";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  vi: "VI",
};

export function LanguageSwitcher() {
  const intl = useIntl();
  const location = useLocation();
  const params = useParams<{ lang?: string }>();
  const currentLocale = params.lang ?? DEFAULT_LOCALE;

  function getLocalizedPath(targetLocale: Locale): string {
    const pathWithoutLocale = params.lang
      ? location.pathname.replace(`/${params.lang}`, "") || "/"
      : location.pathname;

    if (targetLocale === DEFAULT_LOCALE) {
      return pathWithoutLocale;
    }
    return `/${targetLocale}${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`;
  }

  return (
    <nav aria-label={intl.formatMessage({ id: "language.switcher.label" })}>
      <ul className="flex gap-2">
        {SUPPORTED_LOCALES.map((locale) => (
          <li key={locale}>
            <Link
              to={getLocalizedPath(locale)}
              aria-current={locale === currentLocale ? "page" : undefined}
              className={
                locale === currentLocale
                  ? "font-bold"
                  : "opacity-70 hover:opacity-100"
              }
            >
              {LOCALE_LABELS[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
