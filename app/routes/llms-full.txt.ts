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
  const updatedAt = new Date().toISOString();

  const body = `# ${SITE_NAME} - Full LLM Profile

Last-Updated: ${updatedAt}
Canonical: ${origin}/llms-full.txt

## Identity
Name: ${SITE_NAME}
Role (EN): Full-Stack E-Commerce Developer & Backend Architect
Role (VI): Kỹ sư Phần mềm Full-Stack E-Commerce
Tagline (EN): ${SITE_TAGLINE_EN}
Tagline (VI): ${SITE_TAGLINE_VI}

## Languages
- English (default): ${origin}/
- Vietnamese: ${origin}/vi

## Expertise & Architectural Mindset
- **Shopify Apps**: End-to-end development, scalable app architecture, seamless UX, complex data modeling, and 'Built for Shopify' quality standards.
- **Shopify Functions**: Mastery in Rust/Wasm/GraphQL for custom discounts, cart/checkout validation, and strict business rule enforcement at Shopify's deepest layers.
- **Backend Engineering**: Designing robust, bypass-proof, and highly concurrent backend systems utilizing Laravel (PHP) and Go (Golang).
- **API Integrations**: Deep experience orchestrating complex workflows across Shopify Admin/Storefront APIs, Stripe, PayPal, and Amazon Selling Partner API.
- **Database Optimization**: Advanced MySQL performance tuning, indexing strategy redesign, high lock-wait resolution, and safe execution of large-scale data migrations.

## Core Services
- Architect and construct production-ready Shopify public & custom apps.
- Implement and harden critical business rules at backend/function layers to ensure bypass-proof operations.
- Develop custom, high-performance discount and checkout validation engines.
- Optimize query performance, resolve database bottlenecks, and ensure data reliability.
- Build scalable, zero-downtime CI/CD pipelines (Docker) and internal operational tools.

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
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
