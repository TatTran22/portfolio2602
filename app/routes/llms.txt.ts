import type { LoaderFunctionArgs } from "react-router";

import {
  SITE_EMAIL,
  SITE_HANDLE,
  SITE_NAME,
  SITE_TAGLINE_EN,
  SITE_TAGLINE_VI,
  resolveSiteOrigin,
} from "~/lib/seo";

export function loader({ request }: LoaderFunctionArgs) {
  const origin = resolveSiteOrigin(request);

  const body = `# ${SITE_NAME} Portfolio

> ${SITE_TAGLINE_EN}
> ${SITE_TAGLINE_VI}

## Primary URLs
- Homepage (EN): ${origin}/
- Homepage (VI): ${origin}/vi
- Sitemap: ${origin}/sitemap.xml
- Full LLM profile: ${origin}/llms-full.txt

## Summary
${SITE_NAME} is a full-stack e-commerce developer specializing in Shopify Apps, Shopify Functions, Laravel, Go, MySQL performance optimization, and scalable backend architecture.

## Contact
- Email: ${SITE_EMAIL}
- GitHub: https://github.com/${SITE_HANDLE}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
