import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useMatches,
} from "react-router";
import { lazy, Suspense, useEffect, useState } from "react";

import type { Route } from "./+types/root";
import { DEFAULT_LOCALE } from "~/i18n/config";
import "./app.css";

const ThreeBackground = lazy(
  () => import("~/components/ThreeBackground.client")
);

function ClientThreeBackground() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  return (
    <Suspense fallback={null}>
      <ThreeBackground />
    </Suspense>
  );
}

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323:wght@400&family=Fira+Code:wght@400;500;600&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  let lang: string = DEFAULT_LOCALE;
  try {
    const matches = useMatches();
    const localeMatch = matches.find(
      (m) => m.data && typeof m.data === "object" && "locale" in m.data
    );
    if (
      localeMatch?.data &&
      typeof localeMatch.data === "object" &&
      "locale" in localeMatch.data
    ) {
      lang = (localeMatch.data as { locale: string }).locale;
    }
  } catch {
    // useMatches may not be available during error boundaries
  }

  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-bg-void text-text-primary scanlines">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10000] focus:bg-bg-void focus:px-4 focus:py-2 focus:font-display focus:text-neon-green focus:pixel-border"
        >
          SKIP TO CONTENT
        </a>
        <ClientThreeBackground />
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto font-body text-vt-base">
      <h1 className="text-section-title neon-text-green mb-4">{message}</h1>
      <p className="text-text-muted">{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto mt-4 bg-bg-surface pixel-border text-code-block text-neon-green">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
