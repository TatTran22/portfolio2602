import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  route("robots.txt", "routes/robots.txt.ts"),
  route("sitemap.xml", "routes/sitemap.xml.ts"),
  route("llms.txt", "routes/llms.txt.ts"),
  route("llms-full.txt", "routes/llms-full.txt.ts"),
  route(":lang?", "routes/locale-layout.tsx", [
    index("routes/home.tsx"),
    route("tools/qr-generator", "routes/tools.qr-generator.tsx"),
  ]),
] satisfies RouteConfig;
