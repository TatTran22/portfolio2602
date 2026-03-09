---
name: review
description: Reviews all current code changes for security issues, architecture compliance, code quality, and performance. Generates a structured review report grouped by severity. Use before creating a PR or when you want a quality check on current work.
allowed-tools: Read, Bash, Glob, Grep
---

# Code Review Workflow

You are a senior staff engineer performing a thorough code review. Follow these steps precisely.

## Phase 1: Gather Changes

1. **Get the diff scope**:
   ```bash
   CURRENT_BRANCH=$(git branch --show-current)
   echo "Reviewing branch: $CURRENT_BRANCH"

   # Changes vs main
   git diff main...$CURRENT_BRANCH --stat
   ```

2. **Get changed files**:
   ```bash
   git diff main...$CURRENT_BRANCH --name-only
   ```

3. **Get the full diff**:
   ```bash
   git diff main...$CURRENT_BRANCH
   ```

4. **Check for uncommitted changes**:
   ```bash
   git status --short
   ```
   If there are uncommitted changes, warn the user and include them in the review.

5. **Find the related spec** (if exists):
   ```bash
   FEATURE=$(echo $CURRENT_BRANCH | sed 's|feature/||; s|fix/||; s|refactor/||')
   ls docs/specs/$FEATURE.md 2>/dev/null && cat docs/specs/$FEATURE.md
   ```

## Phase 2: Multi-Layer Review

Review ALL changed files against these checklists:

### Security Review
- No hardcoded secrets, API keys, or credentials in code
- No secrets in `wrangler.jsonc` vars (should be Worker secrets)
- Input validation with Zod on all API endpoints
- Parameterized queries only (Drizzle ORM, no string interpolation)
- No user-controlled content rendered as raw HTML (XSS prevention)
- Proper authentication checks on protected routes
- DATABASE_URL not leaked to client bundle

### Architecture Compliance
- API routes in `workers/app.ts` (Hono), not in React Router loaders
- React Router loaders/actions return plain objects or Responses
- Components follow MVVM-like pattern (no business logic in views)
- Drizzle ORM for all database operations
- File organization matches CLAUDE.md conventions
- No circular dependencies between modules

### TypeScript & Code Quality
- TypeScript strict mode compliance — no `any` types
- No `as` type assertions without justification
- Proper error handling (no empty catch blocks, no swallowed errors)
- No magic numbers or hardcoded strings (use constants or i18n)
- Clear naming: descriptive variables, functions, components
- DRY — no duplicated logic across files

### Cloudflare Workers Compatibility
- No Node.js-only APIs without `nodejs_compat` flag
- No blocking I/O or synchronous file operations
- Environment variables accessed via Workers bindings, not `process.env` in routes
- Within CPU/memory limits for Workers free tier

### React & Frontend
- All user-visible strings through React Intl (`<FormattedMessage>` or `intl.formatMessage()`)
- Components properly handle loading/error states
- No business logic in view components
- Proper cleanup in useEffect (dispose Three.js, cancel timers)
- Accessibility: semantic HTML, ARIA labels where needed
- 8-bit/pixel art aesthetic maintained (no rounded corners, soft shadows)
- Mobile responsive

### i18n
- All new user-facing strings have i18n keys
- Keys added to both `en.json` and `vi.json`
- No hardcoded English text in components
- Interpolation placeholders match between locales

### Performance
- No N+1 database queries
- Lazy loading for heavy components (Three.js pattern)
- Images optimized / proper formats
- No unnecessary re-renders (stable references, proper deps arrays)

## Phase 3: Generate Report

Format the review report:

```markdown
# Code Review Report

**Date**: <YYYY-MM-DD>
**Branch**: <current branch>
**Base**: main
**Files Changed**: <count>
**Lines**: +<added> / -<removed>

## Summary
<1-2 sentence overview of the changes and overall quality assessment>

## CRITICAL (<count>)
> Issues that MUST be fixed before merge

### C1: <title>
- **File**: `path/to/file.ts:line`
- **Issue**: <description>
- **Fix**: <suggested fix with code snippet if helpful>

## WARNING (<count>)
> Issues that SHOULD be fixed

### W1: <title>
- **File**: `path/to/file.ts:line`
- **Issue**: <description>
- **Fix**: <suggested fix>

## SUGGESTION (<count>)
> Improvements that COULD be made

### S1: <title>
- **File**: `path/to/file.ts:line`
- **Suggestion**: <description>

## NOTE (<count>)
> Informational observations

### N1: <title>
- <observation>

## Verdict

- [ ] APPROVE — No critical or warning issues
- [ ] APPROVE WITH COMMENTS — No critical issues, warnings noted
- [ ] REQUEST CHANGES — Critical issues must be resolved
```

## Phase 4: Present Results

1. Show the full report to the user
2. If there are CRITICAL issues, highlight them prominently
3. Ask: "Would you like me to fix the Critical and Warning issues?"
4. If user agrees, fix each issue, commit fixes, and re-run the review to confirm resolution
