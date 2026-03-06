import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  isValidLocale,
  type Locale,
} from '~/i18n/config';

export const SITE_NAME = 'Tat Tran';
export const SITE_HANDLE = 'tattran22';
export const SITE_EMAIL = 'tattran.dev@gmail.com';
export const SITE_TAGLINE_EN =
  'Hire Tat Tran, a seasoned Full-Stack E-Commerce Developer specializing in Shopify Apps, custom Shopify Functions, Laravel, Go backend architecture, and MySQL performance tuning.';
export const SITE_TAGLINE_VI =
  'Trần Tất - Lập trình viên Full-Stack E-Commerce chuyên nghiệp với thế mạnh về phát triển Shopify Apps, Shopify Functions, kiến trúc backend Laravel/Go và tối ưu hóa hệ thống dữ liệu MySQL.';
export const SOCIAL_IMAGE_PATH = '/og-image.png';

type Messages = Record<string, unknown>;

export function resolveSiteOrigin(request: Request): string {
  const url = new URL(request.url);
  return url.origin;
}

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  if (pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function splitLocaleFromPath(pathname: string): {
  locale: Locale;
  contentPath: string;
} {
  const normalized = normalizePathname(pathname);
  const segments = normalized.split('/').filter(Boolean);
  const maybeLocale = segments[0];

  if (maybeLocale && isValidLocale(maybeLocale)) {
    const rest = segments.slice(1).join('/');
    return {
      locale: maybeLocale,
      contentPath: rest ? `/${rest}` : '/',
    };
  }

  return { locale: DEFAULT_LOCALE, contentPath: normalized };
}

export function localizedPath(locale: Locale, contentPath: string): string {
  const normalized = normalizePathname(contentPath);

  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }

  if (normalized === '/') {
    return `/${locale}`;
  }

  return `/${locale}${normalized}`;
}

export function toAbsoluteUrl(origin: string, path: string): string {
  return new URL(path, origin).toString();
}

export function getHreflangLinks(origin: string, contentPath: string) {
  const links: Array<{ hrefLang: string; href: string }> =
    SUPPORTED_LOCALES.map((locale) => ({
      hrefLang: locale,
      href: toAbsoluteUrl(origin, localizedPath(locale, contentPath)),
    }));

  links.push({
    hrefLang: 'x-default',
    href: toAbsoluteUrl(origin, localizedPath(DEFAULT_LOCALE, contentPath)),
  });

  return links;
}

export function getLocalizedSeoText(locale: Locale, messages?: Messages) {
  const messageTitle =
    typeof messages?.['site.title'] === 'string'
      ? String(messages['site.title'])
      : null;

  const messageDescription =
    typeof messages?.['site.description'] === 'string'
      ? String(messages['site.description'])
      : null;

  const fallbackTitle =
    locale === 'vi' ? 'Trần Tất - Portfolio' : 'Tat Tran - Portfolio';
  const fallbackDescription =
    locale === 'vi' ? SITE_TAGLINE_VI : SITE_TAGLINE_EN;

  return {
    title: messageTitle ?? fallbackTitle,
    description: messageDescription ?? fallbackDescription,
  };
}
