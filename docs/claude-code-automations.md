# Claude Code Automation Stack

This document describes all Claude Code automations configured for this portfolio project. It serves as both a reference and a live showcase of the Claude Code extensibility system.

```
┌─────────────────────────────────────────────────────────┐
│                   Claude Code Session                    │
│                                                          │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Hooks   │  │  Subagents   │  │  Skills / Cmds   │  │
│  │(auto-run)│  │(specialized) │  │  (/slash cmds)   │  │
│  └────┬─────┘  └──────┬───────┘  └────────┬─────────┘  │
│       │               │                    │             │
│  ┌────▼───────────────▼────────────────────▼─────────┐  │
│  │              MCP Servers                           │  │
│  │  context7 · Playwright · Neon · lingo · GitHub    │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Quick Reference

| Type | Name | Trigger | Purpose |
|---|---|---|---|
| Hook | typecheck | Edit/Write `.ts`/`.tsx` | Auto type-check after TypeScript edits |
| Hook | i18n-sync | Edit/Write `en.json` | Warn about missing Vietnamese keys |
| Hook | guard-.env | Edit/Write `.env*` | Block direct `.env` file edits |
| Hook | guard-lockfile | Edit/Write `pnpm-lock.yaml` | Block direct lockfile edits |
| Hook | guard-drizzle | Edit/Write `drizzle/*.sql` | Block hand-editing migration files |
| Hook | schema-reminder | Edit/Write `database/schema.ts` | Remind to run `/db-migrate` |
| Agent | code-reviewer | Manual / on request | React Router + Workers code review |
| Agent | i18n-checker | Manual / on request | Validate en/vi locale parity |
| Agent | cloudflare-specialist | Manual / on request | Workers API compatibility review |
| Agent | security-auditor | Manual / on request | OWASP security audit |
| Agent | hono-cloudflare-backend | Manual / on request | Backend API, DB, middleware |
| Agent | react-frontend-architect | Manual / on request | React components, forms, UI |
| Agent | test-specialist | Manual / on request | All testing types |
| Agent | content-architect | Manual / on request | Blog CMS, markdown, Clerk auth |
| Agent | tools-builder | Manual / on request | Client-side utility tools |
| Skill | `/spec` | User invokes | Generate feature specification |
| Skill | `/implement` | User invokes | Execute approved spec |
| Skill | `/review` | User invokes | Automated code review |
| Skill | `/create-pr` | User invokes | Push & create draft PR |
| Skill | `/db-migrate` | User invokes | Guided Drizzle migration workflow |
| Skill | `/new-component` | User invokes | Scaffold pixel art component + i18n |
| Skill | `/deploy-check` | User invokes | Pre-deploy checklist |
| Skill | `/i18n-add` | User invokes | Add key to en.json + vi.json together |
| MCP | context7 | Claude fetches | Live library docs (React Router, Three.js...) |
| MCP | Playwright | Claude controls | Browser automation + screenshot testing |
| MCP | Neon | Claude queries | Database operations and branching |
| MCP | lingo | Claude uses | i18n framework and library docs |

---

## Hooks

Hooks run shell commands automatically in response to tool events. Configured in `.claude/settings.json`.

### PreToolUse Hooks (block before action)

#### Guard: `.env` Files
**Fires**: Before any `Edit` or `Write` tool call
**Checks**: If the target file path matches `.env` or `.env.*`
**Action**: Exits with error — the edit is blocked
**Bypass**: Edit `.env.example` for documentation, or use `wrangler secret put` for Worker secrets

#### Guard: `pnpm-lock.yaml`
**Fires**: Before any `Edit` or `Write` tool call
**Checks**: If the target file is `pnpm-lock.yaml`
**Action**: Exits with error — the edit is blocked
**Bypass**: Run `pnpm install` to let pnpm manage the lockfile

#### Guard: `drizzle/` Migration Files
**Fires**: Before any `Edit` or `Write` tool call
**Checks**: If the target file matches `drizzle/[0-9]*.sql` (auto-generated migrations)
**Action**: Exits with error — the edit is blocked
**Bypass**: Edit `database/schema.ts` and run `/db-migrate` to regenerate

### PostToolUse Hooks (run after action)

#### TypeScript Type-Check
**Fires**: After `Edit` or `Write` on any `.ts` or `.tsx` file
**Runs**: `pnpm run typecheck` (last 10 lines of output)
**Purpose**: Catch type errors immediately, before they pile up

#### i18n Sync Check
**Fires**: After `Edit` or `Write` on `en.json`
**Runs**: Node.js script comparing keys in `en.json` vs `vi.json`
**Output**: Lists any keys missing from `vi.json`, or confirms "in sync"

#### Schema Change Reminder
**Fires**: After `Edit` or `Write` on `database/schema.ts`
**Output**: Prints reminder to run `/db-migrate` to generate and apply migration

---

## Subagents

Subagents are specialized Claude instances with focused expertise. Located in `.claude/agents/`. Claude invokes them when the task matches their description, or you can request them explicitly.

### `code-reviewer`
**Invoke**: "review this code" / "review my changes" / "check this PR"
**Expertise**: React Router v7 loader/action patterns, Cloudflare Workers API constraints, Drizzle ORM query safety, Three.js memory management, i18n completeness
**Approach**: Confidence-based — only reports high-priority issues. Skips nitpicks.

### `i18n-checker`
**Invoke**: "check i18n" / "are translations in sync?" / "audit locale files"
**Expertise**: Validates `en.json` ↔ `vi.json` key parity, interpolation placeholder matching, React Intl ICU message format
**Output**: Full parity report with missing keys, orphaned keys, and identical (untranslated) values

### `cloudflare-specialist`
**Invoke**: "check worker compatibility" / "review wrangler config" / "is this valid in Workers?"
**Expertise**: Workers runtime APIs, `nodejs_compat` flag, Hono integration, binding validation
**Note**: Fetches current Cloudflare docs before reviewing — knowledge is always up to date

### `security-auditor`
**Invoke**: "security audit" / "check for vulnerabilities" / "is this safe to deploy?"
**Expertise**: Input validation, parameterized queries, environment variable exposure, HTTP security headers, rate limiting
**Output**: Categorized report — Critical / Warnings / Informational / Passed

### `hono-cloudflare-backend`
**Invoke**: Triggered when building/extending Hono backend, API routes, DB schemas, middleware
**Expertise**: Hono routing, Workers bindings, Neon PostgreSQL, Drizzle ORM, middleware patterns
**Note**: Fetches current Cloudflare docs before any task

### `react-frontend-architect`
**Invoke**: Triggered when building React components, pages, forms, UI logic
**Expertise**: React Router framework mode, React Hook Form, Zod v4, Tailwind CSS, 8-bit design system
**Note**: Explores existing patterns before building new components

### `test-specialist`
**Invoke**: Triggered when writing/maintaining tests of any kind
**Expertise**: Unit (Vitest), UI (Testing Library), integration, E2E (Playwright), Workers testing
**Note**: Fetches current Cloudflare Workers docs before testing Workers features

### `content-architect`
**Invoke**: Triggered by blog, CMS, admin, dashboard, markdown editor, Clerk auth tasks
**Expertise**: Blog data models, Clerk auth on Workers, markdown rendering, admin dashboard, content APIs
**Note**: Covers full CMS stack from DB schema to admin UI

### `tools-builder`
**Invoke**: Triggered by QR, tool, generator, converter, calculator, utility tasks
**Expertise**: Client-side utility tools, Canvas/SVG, Web APIs, extensible tool architecture
**Note**: All tools work client-side only, each as a self-contained route

---

## Skills (Slash Commands)

Skills are packaged workflows invoked with `/skill-name`. Located in `.claude/skills/`.

### `/spec <feature-description>`
**Use when**: Starting a new feature or major change
**Flow**:
1. Explores codebase to understand current architecture
2. Asks 2-5 clarifying questions
3. Generates spec at `docs/specs/<feature-slug>.md`
4. On approval: updates status to APPROVED, creates GitHub Issue via `gh`

**Spec includes**: User story, acceptance criteria, API contracts, DB schema changes, route changes, component tree, i18n keys, implementation tasks with agent assignments, parallel execution groups.

### `/implement <feature-slug>`
**Use when**: Executing an approved spec
**Flow**:
1. Reads spec, verifies APPROVED status
2. Creates `feature/<slug>` branch from main
3. Implements tasks group-by-group following agent assignments
4. Runs `pnpm run typecheck` after each change, commits with conventional format
5. Final `pnpm run build` verification
6. Updates spec status to DONE

### `/review`
**Use when**: Before creating a PR, or for a quality check on current work
**Flow**:
1. Gathers `git diff main...HEAD`
2. Multi-layer review: code quality + security (if API/DB changes) + i18n (if locale changes)
3. Generates structured report: Critical / Warning / Suggestion / Note
4. Offers to fix Critical and Warning issues

### `/create-pr [base-branch]`
**Use when**: Ready to push branch and open a PR
**Flow**:
1. Pre-flight: typecheck + build must pass
2. Pushes branch to origin
3. Generates PR body with summary, changes, spec link, checklist
4. Creates draft PR via `gh pr create --draft`

### `/db-migrate`
**Use when**: Changing `database/schema.ts` and need to generate + apply a migration
**Flow**:
1. Shows current schema
2. Runs `pnpm run db:generate` → displays generated SQL
3. Asks for confirmation
4. Runs `pnpm run db:migrate`
5. Lists applied migrations to verify

**Safety**: Never applies migration without showing SQL and getting confirmation first.

### `/new-component <ComponentName> [section]`
**Use when**: Adding a new UI component to the portfolio
**Flow**:
1. Confirms name and section (hero / about / projects / skills / contact)
2. Generates `app/components/<section>/<ComponentName>.tsx` with design system tokens
3. Adds i18n keys to both `en.json` and `vi.json`
4. Shows import snippet

**Design tokens used**: `#00E699` neon green, `#00D4FF` cyan, `#0a0a0a` dark bg, pixel art borders

### `/deploy-check`
**Use when**: About to run `pnpm run deploy`
**Checklist**:
- TypeScript compilation (`pnpm run typecheck`)
- Production build (`pnpm run build`)
- `wrangler.jsonc` binding validation
- Git status (uncommitted changes warning)
- `.env` not in repository

**Output**: GO or NO-GO decision with blocking issues listed.

### `/i18n-add <key> "<English>" [Vietnamese]`
**Use when**: Adding a new message key to the codebase
**Flow**:
1. Validates key doesn't already exist
2. Inserts into `en.json` (alphabetically)
3. Inserts into `vi.json` (or marks `TODO:` if translation not provided)
4. Shows diff and usage snippet

---

## MCP Servers

MCP (Model Context Protocol) servers give Claude access to external tools and live data.

### context7
**Purpose**: Fetch live, version-specific documentation for any library
**Example prompts**:
- "What are the React Router v7 loader return type requirements?"
- "Show me the Drizzle insert syntax for Neon"
- "What Three.js disposal methods should I call on unmount?"

### Playwright
**Purpose**: Browser automation — screenshot testing, interaction testing, visual validation
**Example prompts**:
- "Take a screenshot of localhost:5173"
- "Test that the contact form submits correctly"
- "Check how the site looks on mobile"

### Neon
**Purpose**: Direct database operations, branching, schema inspection
**Example prompts**:
- "Show me all contact_messages in the database"
- "Create a Neon branch for this migration"
- "What's the current schema?"

### lingo
**Purpose**: i18n framework docs and best practices (React Intl, i18next, etc.)
**Example prompts**:
- "How do I format dates with React Intl?"
- "What's the correct plural syntax for Vietnamese?"

### GitHub MCP (optional — install separately)
**Install**: `claude mcp add github` (requires `gh auth status` first)
**Purpose**: PR creation, issue tracking, GitHub Actions status
**Example prompts**:
- "Create a PR for this branch"
- "Show open issues"
- "What did the last CI run say?"

---

## Adding New Automations

### New Hook
Edit `.claude/settings.json` → add to `PreToolUse` or `PostToolUse` array.

```json
{
  "matcher": "Bash",
  "hooks": [{
    "type": "command",
    "command": "your-shell-command"
  }]
}
```

Matchers: `Edit`, `Write`, `Bash`, `Read` (use `|` for OR: `"Edit|Write"`)

### New Subagent
Create `.claude/agents/<name>.md`:
```markdown
---
name: agent-name
description: Use this agent when... (this text triggers automatic invocation)
---

System prompt content here.
```

### New Skill
Create `.claude/skills/<name>/SKILL.md`:
```markdown
---
name: skill-name
description: What this skill does (shown in /help and skill list)
---

Skill instructions here.
```

Invoke with `/<name>` in any Claude Code session.

### New MCP Server
```bash
claude mcp add <server-name>
# or with config:
claude mcp add <server-name> --config '{"key": "value"}'
```
