import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  route(":lang?", "routes/locale-layout.tsx", [
    index("routes/home.tsx"),
  ]),
] satisfies RouteConfig;
