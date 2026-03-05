import type { LoaderFunctionArgs } from "react-router";

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "~/i18n/config";
import { localizedPath, resolveSiteOrigin, toAbsoluteUrl } from "~/lib/seo";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function loader({ request }: LoaderFunctionArgs) {
  const origin = resolveSiteOrigin(request);
  const now = new Date().toISOString();

  const pages = SUPPORTED_LOCALES.map((locale) => ({
    loc: toAbsoluteUrl(origin, localizedPath(locale, "/")),
    changefreq: "weekly",
    priority: locale === DEFAULT_LOCALE ? "1.0" : "0.8",
  }));

  const urls = pages
    .map(
      (page) => `  <url>
    <loc>${escapeXml(page.loc)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
    )
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
