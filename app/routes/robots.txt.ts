import type { LoaderFunctionArgs } from "react-router";

import { resolveSiteOrigin } from "~/lib/seo";

export function loader({ request }: LoaderFunctionArgs) {
  const origin = resolveSiteOrigin(request);

  const body = [
    "User-agent: *",
    "Allow: /",
    "",
    "# LLM discovery files",
    "Allow: /llms.txt",
    "Allow: /llms-full.txt",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
