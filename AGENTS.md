# Claude Code Automation Stack

## Spec-Driven Workflow

```
/spec <description>  →  /implement <slug>  →  /review  →  /create-pr
```

1. **`/spec`** — Analyze requirements, generate specification with agent assignments
2. **`/implement`** — Create feature branch, execute tasks, commit after each
3. **`/review`** — Multi-layer code review (quality + security + i18n)
4. **`/create-pr`** — Push branch, create draft PR with structured description

## Quick Start

| What you want | How |
|---|---|
| Start a new feature | `/spec add blog CMS with markdown editor` |
| Implement an approved spec | `/implement blog-cms` |
| Review current changes | `/review` |
| Create a pull request | `/create-pr` |
| Scaffold a component | `/new-component HeroSection hero` |
| Add an i18n key | `/i18n-add contact.submit "Send Message" "Gui tin nhan"` |
| Run a DB migration | `/db-migrate` |
| Check deploy readiness | `/deploy-check` |
| Review code quality | "review my recent changes" |
| Audit i18n completeness | "check i18n sync" |
| Security review | "run a security audit" |
| Cloudflare Workers check | "check worker compatibility" |

## Agent Roster

| Agent | Triggers | Specialty |
|-------|----------|-----------|
| `code-reviewer` | Code review, PR review | React Router, Workers, Drizzle, Three.js, i18n |
| `hono-cloudflare-backend` | API routes, DB, middleware, Workers errors | Hono, Neon, Drizzle, Workers bindings |
| `react-frontend-architect` | React components, forms, pages | React Hook Form, Zod v4, Tailwind, design system |
| `content-architect` | Blog, CMS, admin, markdown, Clerk auth | Content models, markdown rendering, auth middleware |
| `tools-builder` | QR, tools, generators, converters | Client-side utilities, Canvas/SVG, Web APIs |
| `cloudflare-specialist` | Workers code, wrangler config, deployment | Workers APIs, bindings, limits, compatibility |
| `security-auditor` | Security audit, contact form, API security | Input validation, XSS, SQL injection, headers |
| `test-specialist` | Tests, coverage, E2E | Unit, UI, integration, E2E, Workers testing |
| `i18n-checker` | i18n sync, translation check | Key parity, ICU format, interpolation placeholders |

## Hooks (auto-run)

| Hook | Trigger | Action |
|------|---------|--------|
| `.env` guard | Edit/Write `.env*` files | Blocks — use wrangler secrets |
| `pnpm-lock` guard | Edit/Write `pnpm-lock.yaml` | Blocks — use `pnpm install` |
| Drizzle guard | Edit/Write `drizzle/*.sql` | Blocks — use `/db-migrate` |
| TypeScript check | Edit/Write `*.ts`/`*.tsx` | Runs `pnpm run typecheck` |
| i18n sync check | Edit/Write `en.json` | Compares en/vi key parity |
| Schema reminder | Edit/Write `database/schema.ts` | Reminds to run `/db-migrate` |

## Full Reference

See **[docs/claude-code-automations.md](docs/claude-code-automations.md)** for complete documentation.
