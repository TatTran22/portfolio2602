import { Outlet, redirect } from "react-router";
import { IntlProvider } from "react-intl";

import type { Route } from "./+types/locale-layout";
import { resolveLocale, DEFAULT_LOCALE } from "~/i18n/config";
import { loadMessages } from "~/i18n/load-messages.server";

export async function loader({ params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.lang);

  if (locale === null) {
    throw new Response("Not Found", { status: 404 });
  }

  // Redirect /en/... to /... (canonical URL for default locale)
  if (params.lang === DEFAULT_LOCALE) {
    throw redirect("/");
  }

  const messages = loadMessages(locale);

  return { locale, messages };
}

export default function LocaleLayout({ loaderData }: Route.ComponentProps) {
  const { locale, messages } = loaderData;

  return (
    <IntlProvider locale={locale} messages={messages} defaultLocale={DEFAULT_LOCALE}>
      <Outlet />
    </IntlProvider>
  );
}
