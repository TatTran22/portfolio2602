# portfolio2602 — Development Guide

Personal portfolio & tools platform for Tat Tran. 8-bit/pixel art aesthetic with neon green (#00E699) and cyan (#00D4FF) on dark backgrounds.

**Stack**: React Router v7 (SSR) + Hono on Cloudflare Workers + Neon PostgreSQL + Drizzle ORM + Tailwind CSS v4 + React Intl (en/vi) + Clerk auth

## Architecture

```
workers/app.ts          — Hono entry: API routes + React Router SSR passthrough
app/routes.ts           — React Router route definitions
app/routes/             — Route modules (loaders, actions, components)
app/components/         — React components (layout/, sections/, ui/, tools/)
app/hooks/              — Custom React hooks
app/lib/                — Utilities (SEO, Three.js engine)
app/i18n/messages/      — en.json + vi.json locale files
app/app.css             — Tailwind v4 @theme tokens (design system source of truth)
database/schema.ts      — Drizzle schema (single source of truth for DB)
database/index.ts       — Neon HTTP client + Drizzle instance
docs/specs/             — Feature specifications (spec-driven development)
```

## Development Rules

### TypeScript
- Strict mode. No `any` — use `unknown` + type guards.
- Prefer `type` over `interface` unless extending.
- No `as` type assertions without justification.

### React & UI
- All user-visible strings through React Intl (`<FormattedMessage>` or `intl.formatMessage()`).
- Tailwind utility classes only — no custom CSS unless unavoidable.
- 8-bit/pixel art aesthetic: pixel fonts, sharp borders, neon accents. No rounded corners or soft shadows.
- Use existing UI components (PixelButton, NeonCard, TerminalWindow, GlitchText) before creating new ones.

### File Organization
- Route modules: `app/routes/<name>.tsx`
- Components: `app/components/<section>/<Name>.tsx`
- API routes: Hono routes in `workers/app.ts` BEFORE the React Router catch-all
- DB schema: All tables in `database/schema.ts`
- i18n keys: Namespaced as `<section>.<component>.<key>`
- Tools: Each tool at `app/components/tools/<tool-name>/`

### Database
- Drizzle ORM only — no raw SQL string interpolation.
- Schema changes: edit `database/schema.ts`, then run `/db-migrate`.
- Never hand-edit files in `drizzle/` directory — they are auto-generated.
- Validate all inputs with Zod before database operations.

### Security
- All API inputs validated server-side with Zod.
- Secrets via Workers secrets (`wrangler secret put`), never in wrangler.jsonc vars.
- No user-controlled HTML rendered as raw markup (XSS prevention).
- Clerk auth required on all admin/CMS routes.

## Git Workflow

See [docs/git-workflow.md](docs/git-workflow.md) for full reference.

- **Branches**: `main` (production), `feature/<name>`, `fix/<name>`, `refactor/<name>`, `docs/<name>`
- **Commits**: `<type>(<scope>): <description>` — types: feat, fix, refactor, docs, chore, test
- **Scopes**: blog, tools, cms, auth, db, i18n, seo, ui, api, infra
- **PR Process**: feature branch → `/review` → `/create-pr` (draft) → squash merge to main

## Spec-Driven Development

```
/spec <description>     →  Generate specification
  ↓ (review & approve)
/implement <slug>       →  Create branch, implement, commit
  ↓
/review                 →  Automated code review
  ↓
/create-pr              →  Push & create draft PR
```

Specs live in `docs/specs/`. See [docs/specs/README.md](docs/specs/README.md).

## Commands

| Command | Purpose |
|---------|---------|
| `pnpm run dev` | Local development (wrangler dev) |
| `pnpm run build` | Production build |
| `pnpm run deploy` | Deploy to Cloudflare Workers |
| `pnpm run typecheck` | TypeScript type checking |
| `pnpm run db:generate` | Generate Drizzle migration |
| `pnpm run db:migrate` | Apply Drizzle migration |

## Skills

| Skill | Purpose |
|-------|---------|
| `/spec` | Generate feature specification |
| `/implement` | Execute approved spec |
| `/review` | Automated code review |
| `/create-pr` | Push & create draft PR |
| `/new-component` | Scaffold pixel art component |
| `/deploy-check` | Pre-deployment checklist |
| `/db-migrate` | Guided Drizzle migration |
| `/i18n-add` | Add translation key to both locales |

## Agent Roster

| Agent | Specialty |
|-------|-----------|
| `code-reviewer` | Multi-file code review |
| `hono-cloudflare-backend` | Backend API, DB, middleware |
| `react-frontend-architect` | React components, forms, UI |
| `content-architect` | Blog CMS, markdown, Clerk auth |
| `tools-builder` | Client-side utility tools |
| `cloudflare-specialist` | Workers APIs, deployment |
| `security-auditor` | OWASP security review |
| `test-specialist` | All testing types |
| `i18n-checker` | Translation parity |

## Cloudflare Workers

STOP. Your knowledge of Cloudflare Workers APIs and limits may be outdated. Always retrieve current documentation before any Workers, KV, R2, D1, Durable Objects, Queues, Vectorize, AI, or Agents SDK task.

### Docs

- https://developers.cloudflare.com/workers/
- MCP: `https://docs.mcp.cloudflare.com/mcp`

For all limits and quotas, retrieve from the product's `/platform/limits/` page. eg. `/workers/platform/limits`

### Node.js Compatibility

https://developers.cloudflare.com/workers/runtime-apis/nodejs/

### Errors

- **Error 1102** (CPU/Memory exceeded): Retrieve limits from `/workers/platform/limits/`
- **All errors**: https://developers.cloudflare.com/workers/observability/errors/

### Product Docs

Retrieve API references and limits from:
`/kv/` · `/r2/` · `/d1/` · `/durable-objects/` · `/queues/` · `/vectorize/` · `/workers-ai/` · `/agents/`
