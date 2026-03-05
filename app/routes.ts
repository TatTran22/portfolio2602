import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  route("robots.txt", "routes/robots.txt.ts"),
  route("sitemap.xml", "routes/sitemap.xml.ts"),
  route("llms.txt", "routes/llms.txt.ts"),
  route("llms-full.txt", "routes/llms-full.txt.ts"),
  route(":lang?", "routes/locale-layout.tsx", [
    index("routes/home.tsx"),
  ]),
] satisfies RouteConfig;
