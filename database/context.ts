import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

// For Cloudflare Workers - uses @neondatabase/serverless driver
const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });

// Compatibility wrapper - returns db instance
// In Cloudflare Workers, we don't need AsyncLocalStorage
export function database() {
  return db;
}
