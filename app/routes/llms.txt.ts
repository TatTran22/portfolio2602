import type { LoaderFunctionArgs } from 'react-router';

import {
  SITE_EMAIL,
  SITE_HANDLE,
  SITE_NAME,
  SITE_TAGLINE_EN,
  SITE_TAGLINE_VI,
  resolveSiteOrigin,
} from '~/lib/seo';

export function loader({ request }: LoaderFunctionArgs) {
  const origin = resolveSiteOrigin(request);

  const body = `# ${SITE_NAME} Portfolio

Canonical: ${origin}/llms.txt
Last-Updated: ${new Date().toISOString().split('T')[0]}

> ${SITE_TAGLINE_EN}
> ${SITE_TAGLINE_VI}

## Primary URLs
- Homepage (EN): ${origin}/
- Homepage (VI): ${origin}/vi
- Sitemap: ${origin}/sitemap.xml
- Full LLM profile: ${origin}/llms-full.txt

## Summary
${SITE_NAME} is a highly accomplished Full-Stack E-Commerce Developer focused on enterprise-grade architecture.
Core expertise includes:
- Building complex, highly-scalable Shopify Apps from zero to App Store launch.
- Engineering custom Shopify Functions for checkout validation, unique discount rules, and business logic enforcement.
- Developing robust, bypass-proof backend architectures using Laravel and Golang.
- Diagnosing and resolving critical MySQL database bottlenecks for maximum performance reliability.
- Email: ${SITE_EMAIL}
- GitHub: https://github.com/${SITE_HANDLE}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
