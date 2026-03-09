---
name: deploy-check
description: Pre-deployment checklist for the Cloudflare Workers portfolio. Runs typecheck, build, and reviews config before deploying. Use before running 'pnpm run deploy'.
---

# Pre-Deployment Checklist

Running deployment readiness checks for the Cloudflare Workers portfolio.

## Checks

### 1. TypeScript — must pass
```
pnpm run typecheck
```
If this fails, stop and report the errors. Do not proceed.

### 2. Production Build — must pass
```
pnpm run build
```
Report bundle size from output. Note any warnings.

### 3. Wrangler Config Review
Read `wrangler.jsonc` and verify:
- `name` field is set correctly
- `nodejs_compat` is in `compatibility_flags`
- No hardcoded secrets in `vars` section (secrets belong in Worker Secrets)
- `assets` binding points to correct build output directory

### 4. Git Status Review
Run `git status` and `git log --oneline -5`.
- Warn if there are uncommitted changes being deployed
- Show recent commits for context

### 5. Environment Check
Verify `.env` is listed in `.gitignore`. Read `.env.example` to confirm all required vars are documented.

## Go / No-Go Decision

After all checks, output:

```
## Deploy Readiness

✓ TypeScript: PASS
✓ Build: PASS (X KB worker bundle)
✓ Wrangler config: Valid
⚠ Uncommitted changes: 2 files (review before deploying)
✓ Secrets: Not in wrangler.jsonc

DECISION: GO — run 'pnpm run deploy'
```
or
```
DECISION: NO-GO — fix the following before deploying:
- [list blocking issues]
```
