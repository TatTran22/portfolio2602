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
  const updatedAt = new Date().toISOString();

  const body = `# ${SITE_NAME} - Full LLM Profile

Last-Updated: ${updatedAt}
Canonical: ${origin}/llms-full.txt

## Identity
Name: ${SITE_NAME}
Role (EN): Full-Stack E-Commerce Developer
Role (VI): Lập trình viên Full-Stack E-Commerce
Tagline (EN): ${SITE_TAGLINE_EN}
Tagline (VI): ${SITE_TAGLINE_VI}

## Languages
- English (default): ${origin}/
- Vietnamese: ${origin}/vi

## Expertise
- Shopify Apps (architecture, app UX, data model, app quality)
- Shopify Functions (discounts, checkout validation, rule enforcement)
- Backend engineering with Laravel and Go
- API integrations (Shopify, Stripe, PayPal, Amazon SP)
- Database design and MySQL performance tuning
- Full-stack product delivery for e-commerce systems

## Services
- Build Shopify apps from concept to production
- Implement and harden business rules at backend/function layers
- Build custom discount and validation engines
- Optimize query performance and database reliability
- Build scalable admin/internal tools for operations

## Selected Project Areas
- Delivery date/time scheduling for checkout
- Purchase limit and order policy enforcement
- Discount and promotion engines
- Shopify Flow-based automation integrations
- Large-scale database migration and performance optimization

## Discovery and Crawl URLs
- Homepage: ${origin}/
- Vietnamese homepage: ${origin}/vi
- Robots: ${origin}/robots.txt
- Sitemap: ${origin}/sitemap.xml
- LLM short profile: ${origin}/llms.txt

## Contact
Email: ${SITE_EMAIL}
GitHub: https://github.com/${SITE_HANDLE}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
