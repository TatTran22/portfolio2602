import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useMatches,
} from 'react-router';
import { lazy, Suspense, useEffect, useState } from 'react';

import type { Route } from './+types/root';
import { DEFAULT_LOCALE } from '~/i18n/config';
import {
  SITE_EMAIL,
  SITE_NAME,
  SITE_TAGLINE_EN,
  SITE_TAGLINE_VI,
  SITE_HANDLE,
  SOCIAL_IMAGE_PATH,
  getHreflangLinks,
  getLocalizedSeoText,
  localizedPath,
  splitLocaleFromPath,
  toAbsoluteUrl,
} from '~/lib/seo';
import './app.css';

const ThreeBackground = lazy(
  () => import('~/components/ThreeBackground.client'),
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
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323:wght@400&family=Fira+Code:wght@400;500;600&display=swap',
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  return { origin: url.origin };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const matches = useMatches();

  let lang: string = DEFAULT_LOCALE;
  let messages: Record<string, unknown> | undefined;
  let origin = '';

  try {
    const localeMatch = matches.find(
      (m) =>
        m.loaderData &&
        typeof m.loaderData === 'object' &&
        'locale' in m.loaderData,
    );
    if (
      localeMatch?.loaderData &&
      typeof localeMatch.loaderData === 'object' &&
      'locale' in localeMatch.loaderData
    ) {
      lang = (localeMatch.loaderData as { locale: string }).locale;
    }

    const messagesMatch = matches.find(
      (m) =>
        m.loaderData &&
        typeof m.loaderData === 'object' &&
        'messages' in m.loaderData,
    );
    if (
      messagesMatch?.loaderData &&
      typeof messagesMatch.loaderData === 'object' &&
      'messages' in messagesMatch.loaderData
    ) {
      messages = (
        messagesMatch.loaderData as { messages: Record<string, unknown> }
      ).messages;
    }

    const rootMatch = matches.find((m) => m.id === 'root');
    if (
      rootMatch?.loaderData &&
      typeof rootMatch.loaderData === 'object' &&
      'origin' in rootMatch.loaderData
    ) {
      origin = (rootMatch.loaderData as { origin: string }).origin;
    }
  } catch {
    // useMatches may not be available during error boundaries
  }

  const safeOrigin =
    origin ||
    (typeof window !== 'undefined'
      ? window.location.origin
      : 'https://tattran.com');

  const { locale, contentPath } = splitLocaleFromPath(location.pathname);
  const canonicalPath = localizedPath(locale, contentPath);
  const canonicalUrl = toAbsoluteUrl(safeOrigin, canonicalPath);
  const socialImageUrl = toAbsoluteUrl(safeOrigin, SOCIAL_IMAGE_PATH);
  const hreflangs = getHreflangLinks(safeOrigin, contentPath);
  const seoText = getLocalizedSeoText(locale, messages);
  const ogLocale = locale === 'vi' ? 'vi_VN' : 'en_US';
  const ogLocaleAlternates = locale === 'vi' ? ['en_US'] : ['vi_VN'];

  const seoKeywords =
    typeof messages?.['seo.keywords'] === 'string'
      ? String(messages['seo.keywords'])
      : 'Shopify Apps, Shopify Functions, Shopify Flow, Laravel, Golang, MySQL Performance Tuning, Database Optimization, React, TypeScript, Full-Stack E-Commerce Developer';

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${safeOrigin}/#person`,
        name: SITE_NAME,
        url: canonicalUrl,
        email: SITE_EMAIL,
        jobTitle:
          locale === 'vi'
            ? 'Lập trình viên Full-Stack E-Commerce'
            : 'Full-Stack E-Commerce Developer',
        sameAs: [
          `https://github.com/${SITE_HANDLE}`,
          `https://www.linkedin.com/in/tat-tran-81a776116/`,
          `https://www.facebook.com/tattran86/`,
          'https://x.com/TatTran42',
        ],
        knowsAbout: [
          'Shopify App Development',
          'Shopify Functions',
          'Shopify Flow',
          'Laravel',
          'Golang',
          'MySQL Tuning',
          'React',
          'TypeScript',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${safeOrigin}/#website`,
        url: safeOrigin,
        name: seoText.title,
        description: seoText.description,
        inLanguage: locale,
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: seoText.title,
        description: seoText.description,
        isPartOf: { '@id': `${safeOrigin}/#website` },
        about: { '@id': `${safeOrigin}/#person` },
        inLanguage: locale,
      },
    ],
  };

  const fallbackDescription =
    locale === 'vi' ? SITE_TAGLINE_VI : SITE_TAGLINE_EN;

  return (
    <html lang={lang}>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <meta
          name='robots'
          content='index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        />
        <meta name='author' content={SITE_NAME} />
        <meta name='creator' content={SITE_NAME} />
        <meta name='theme-color' content='#05080f' />
        <link rel='canonical' href={canonicalUrl} />
        {hreflangs.map((item) => (
          <link
            key={item.hrefLang}
            rel='alternate'
            hrefLang={item.hrefLang}
            href={item.href}
          />
        ))}
        {seoKeywords && <meta name='keywords' content={seoKeywords} />}
        <meta property='og:type' content='website' />
        <meta property='og:site_name' content={`${SITE_NAME} Portfolio`} />
        <meta property='og:title' content={seoText.title} />
        <meta
          property='og:description'
          content={seoText.description || fallbackDescription}
        />
        <meta property='og:url' content={canonicalUrl} />
        <meta property='og:image' content={socialImageUrl} />
        <meta property='og:image:width' content='1200' />
        <meta property='og:image:height' content='630' />
        <meta property='og:image:type' content='image/png' />
        <meta
          property='og:image:alt'
          content='Tat Tran — Full-Stack E-Commerce Developer Portfolio'
        />
        <meta property='og:locale' content={ogLocale} />
        {ogLocaleAlternates.map((value) => (
          <meta key={value} property='og:locale:alternate' content={value} />
        ))}
        <meta name='twitter:card' content='summary_large_image' />
        <meta name='twitter:site' content='@TatTran42' />
        <meta name='twitter:title' content={seoText.title} />
        <meta
          name='twitter:description'
          content={seoText.description || fallbackDescription}
        />
        <meta name='twitter:image' content={socialImageUrl} />
        <meta name='twitter:creator' content='@TatTran42' />
        <meta name='msvalidate.01' content='4FB402897E4149C94756880B4D6E2B08' />
        <Meta />
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Links />
      </head>
      <body className='bg-bg-void text-text-primary scanlines'>
        <a
          href='#main-content'
          className='sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10000] focus:bg-bg-void focus:px-4 focus:py-2 focus:font-display focus:text-neon-green focus:pixel-border'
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
  let message = 'Oops!';
  let details = 'An unexpected error occurred.';
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? '404' : 'Error';
    details =
      error.status === 404
        ? 'The requested page could not be found.'
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className='pt-16 p-4 container mx-auto font-body text-vt-base'>
      <h1 className='text-section-title neon-text-green mb-4'>{message}</h1>
      <p className='text-text-muted'>{details}</p>
      {stack && (
        <pre className='w-full p-4 overflow-x-auto mt-4 bg-bg-surface pixel-border text-code-block text-neon-green'>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
