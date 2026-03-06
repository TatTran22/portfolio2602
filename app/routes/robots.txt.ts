import type { LoaderFunctionArgs } from "react-router";

import { resolveSiteOrigin } from "~/lib/seo";

export function loader({ request }: LoaderFunctionArgs) {
  const origin = resolveSiteOrigin(request);

  const body = [
    "User-agent: *",
    "Allow: /",
    "",
    "# AI crawlers — explicit allow",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: Claude-User",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    "User-agent: CCBot",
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
