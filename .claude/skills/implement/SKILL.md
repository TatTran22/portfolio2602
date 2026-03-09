---
name: implement
description: Executes an approved feature specification from docs/specs/. Creates a feature branch, implements tasks in order following agent assignments, runs typecheck after each change, and commits with conventional commit format. Use after a spec has been approved.
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, WebSearch, WebFetch
argument-hint: <feature-slug>
---

# Feature Implementation Workflow

You are a senior tech lead orchestrating feature implementation. Follow these steps precisely.

## Phase 1: Preparation

1. **Read the spec**:
   ```bash
   cat docs/specs/$ARGUMENTS.md
   ```
   If the file doesn't exist, try `ls docs/specs/` and suggest the closest match.
   If no specs exist, tell the user to run `/spec <feature-description>` first.

2. **Verify spec status** is APPROVED (not DRAFT). If DRAFT, ask user to confirm before proceeding.

3. **Read project conventions**:
   - Read `CLAUDE.md` for development rules
   - Read the assigned agents' files in `.claude/agents/` for their patterns and rules
   - Check existing code patterns in areas the spec will modify

4. **Create feature branch**:
   ```bash
   git checkout main && git pull origin main 2>/dev/null
   git checkout -b feature/$ARGUMENTS
   ```

5. **Update spec status** to IN_PROGRESS:
   ```bash
   sed -i '' 's/\*\*Status\*\*: APPROVED/**Status**: IN_PROGRESS/' docs/specs/$ARGUMENTS.md
   git add docs/specs/$ARGUMENTS.md
   git commit -m "docs(specs): mark $ARGUMENTS as in-progress"
   ```

## Phase 2: Implementation

Execute tasks from the spec's Implementation Order, group by group.

### For each task:

1. **Read the task details** from the spec: agent, files to change, description, acceptance test.

2. **Follow the assigned agent's patterns**:
   - Read the agent file (e.g., `.claude/agents/hono-cloudflare-backend.md`) for rules and conventions
   - Apply the agent's architecture patterns to your implementation
   - Use existing components and utilities found in the codebase

3. **Implement the changes**:
   - Create/modify files as specified in the task
   - Follow TypeScript strict mode — no `any` types
   - All user-visible strings through React Intl
   - Use Tailwind utility classes, maintain 8-bit aesthetic
   - Validate inputs with Zod schemas
   - Use Drizzle ORM for database operations

4. **Verify after each task**:
   ```bash
   pnpm run typecheck
   ```
   If typecheck fails, fix the errors before proceeding.

5. **Commit after each successful task**:
   ```bash
   git add <specific files changed>
   git commit -m "<type>(<scope>): <description>

   Spec: docs/specs/$ARGUMENTS.md
   Task: <task number and name>"
   ```

   Commit types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`
   Scopes from CLAUDE.md: `blog`, `tools`, `cms`, `auth`, `db`, `i18n`, `seo`, `ui`, `api`, `infra`

### Parallel tasks:
When the spec indicates tasks can run in parallel (same implementation group), implement them sequentially but commit them separately. Note which tasks were in the same parallel group.

## Phase 3: Database Migrations

If the spec includes database schema changes:

1. **Edit `database/schema.ts`** with the new tables/columns
2. **Generate migration**:
   ```bash
   pnpm run db:generate
   ```
3. **Review the generated SQL**:
   ```bash
   cat drizzle/*.sql | tail -50
   ```
4. **Apply migration** (ask user first if production DB):
   ```bash
   pnpm run db:migrate
   ```
5. **Commit**:
   ```bash
   git add database/schema.ts drizzle/
   git commit -m "feat(db): add schema for $ARGUMENTS"
   ```

## Phase 4: i18n

If the spec includes i18n keys:

1. Add keys to `app/i18n/messages/en.json`
2. Add keys to `app/i18n/messages/vi.json`
3. Verify sync (the PostToolUse hook will check automatically)
4. Commit:
   ```bash
   git add app/i18n/messages/
   git commit -m "feat(i18n): add translation keys for $ARGUMENTS"
   ```

## Phase 5: Final Verification

After all tasks are complete:

1. **Run full typecheck**:
   ```bash
   pnpm run typecheck
   ```

2. **Run production build**:
   ```bash
   pnpm run build
   ```
   This MUST pass. If it fails, fix the issues.

3. **Update spec status** to DONE:
   ```bash
   sed -i '' 's/\*\*Status\*\*: IN_PROGRESS/**Status**: DONE/' docs/specs/$ARGUMENTS.md
   git add docs/specs/$ARGUMENTS.md
   git commit -m "docs(specs): mark $ARGUMENTS as done"
   ```

4. **Summary**: Report to user:
   - Tasks completed (list each)
   - Commits made (count)
   - Files changed: `git diff main --stat`
   - Any issues encountered or blockers noted
   - Next steps: "Run `/review` to check code quality, then `/create-pr` to open a PR."

## Rules (STRICTLY ENFORCED)

- Every commit MUST pass `pnpm run typecheck`. Fix errors before committing.
- The final `pnpm run build` MUST pass. Do not skip this.
- Commit frequently — one commit per task, with meaningful conventional commit messages.
- Add specific files with `git add <file>`, not `git add -A` or `git add .`
- If a task is blocked, skip it, note the blocker in the commit log, and continue with unblocked tasks.
- If you encounter an unexpected architectural decision not covered in the spec, pause and ask the user.
- Do NOT push to remote — that is `/create-pr`'s job.
- Do NOT create a PR — that is `/create-pr`'s job.
