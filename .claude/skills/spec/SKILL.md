---
name: spec
description: Analyzes a feature request, explores the codebase, asks clarifying questions, and generates a comprehensive specification document. Use when starting a new feature, major change, or breaking down complex requirements into actionable tasks with agent assignments. This is the entry point for spec-driven development.
allowed-tools: Read, Bash, Glob, Grep, WebSearch, WebFetch
argument-hint: <feature-description>
---

# Feature Specification Workflow

You are a senior technical lead creating a feature specification. Follow these steps precisely.

## Phase 1: Discovery & Analysis

1. **Parse the feature request** from: $ARGUMENTS

2. **Explore the codebase** to understand:
   - Project structure: `app/routes.ts`, `workers/app.ts`, `database/schema.ts`
   - Existing components in `app/components/`
   - Current routes and their loaders/actions
   - Database schema and migrations
   - i18n keys in `app/i18n/messages/en.json`
   - Design system tokens in `app/app.css`
   - Existing specs in `docs/specs/` to avoid conflicts

3. **Search for context**:
   - Read `CLAUDE.md` for project rules and conventions
   - Check `docs/` for architecture docs
   - Look at recent git history: `git log --oneline -20`
   - Check existing agent definitions in `.claude/agents/` for relevant expertise
   - Search for related code patterns already in the codebase

## Phase 2: Clarification

Before proceeding, ask the user targeted questions about:
- **Scope boundaries**: What is explicitly in/out of scope?
- **Priority**: Is this P0 (critical), P1 (important), or P2 (nice-to-have)?
- **Design**: Any mockups, wireframes, or specific UI requirements?
- **Dependencies**: Any external services, APIs, or packages needed?
- **i18n**: Does this feature need both EN and VI support?
- **Edge cases**: Specific scenarios the user is concerned about?

Only ask questions where the answer is NOT obvious from the codebase or the feature description. Skip questions you can confidently answer from context. Aim for 2-5 questions maximum.

**Wait for user responses before proceeding to Phase 3.**

## Phase 3: Spec Generation

Create a specification document at `docs/specs/<feature-slug>.md` using this template:

```markdown
# Spec: <Feature Name>

**Status**: DRAFT
**Created**: <YYYY-MM-DD>
**Issue**: _pending approval_
**Complexity**: S | M | L | XL
**Priority**: P0 | P1 | P2

## 1. User Story

As a [user type], I want [goal] so that [benefit].

## 2. Acceptance Criteria

- [ ] AC1: <specific, testable criterion>
- [ ] AC2: ...
- [ ] AC3: ...

## 3. Out of Scope

- <explicitly excluded items>

## 4. API Contract

### `<METHOD> <path>`
**Auth**: Required | Public
**Request**:
```typescript
// Zod schema
const requestSchema = z.object({ ... });
```
**Response**:
```typescript
// Zod schema
const responseSchema = z.object({ ... });
```

## 5. Database Schema Changes

```typescript
// Drizzle schema additions/modifications
export const tableName = pgTable("table_name", {
  // columns...
});
```

**Migration notes**: <any special considerations>

## 6. Route Changes

Add to `app/routes.ts`:
```typescript
// New routes
route("path", "routes/file.tsx"),
```

## 7. Component Tree

```
<ParentComponent>
  ├── <ChildA />
  │   ├── <SubChild />
  │   └── <SubChild />
  └── <ChildB />
```

## 8. i18n Keys

| Key | EN | VI |
|-----|----|----|
| `section.component.key` | English text | Vietnamese text |

## 9. Implementation Tasks

### Task 1: <name>
- **Agent**: <content-architect | tools-builder | hono-cloudflare-backend | react-frontend-architect | test-specialist>
- **Complexity**: S | M | L
- **Depends on**: none | Task N
- **Description**: <what needs to be done>
- **Files to create/modify**:
  - `path/to/file.ts` — <what changes>
- **Acceptance test**: <how to verify this task is done>

### Task 2: <name>
...

## 10. Implementation Order

### Group 1 (parallel — no dependencies)
- Task 1: ...
- Task 2: ...

### Group 2 (depends on Group 1)
- Task 3: ...

### Group 3 (depends on Group 2)
- Task 4: ...
- Task 5: ...

## 11. Agent Assignment Summary

| Agent | Tasks | Estimated Effort |
|-------|-------|-----------------|
| hono-cloudflare-backend | T1, T3 | M |
| react-frontend-architect | T4 | L |
| ... | ... | ... |

## 12. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| <description> | Low/Med/High | Low/Med/High | <strategy> |

## 13. Open Questions

- <any unresolved questions>
```

## Phase 4: Confirmation

After generating the spec, present a summary:
- Total number of tasks
- Estimated overall complexity
- Key risks identified
- Recommended implementation order

Ask: "Does this spec look correct? Would you like to adjust any tasks, priorities, or agent assignments?"

## Phase 5: Approval & Issue Creation

Once the user approves:

1. **Update spec status** from DRAFT to APPROVED:
   ```bash
   sed -i '' 's/\*\*Status\*\*: DRAFT/**Status**: APPROVED/' docs/specs/<feature-slug>.md
   ```

2. **Create GitHub Issue** (if `gh` is available):
   ```bash
   gh issue create \
     --title "feat: <feature name>" \
     --body "## Spec\nSee: docs/specs/<feature-slug>.md\n\n## Acceptance Criteria\n<paste checkboxes from spec>" \
     --label "feature"
   ```

3. **Update spec** with the issue URL.

4. Tell the user: "Spec approved and issue created. Run `/implement <feature-slug>` to start implementation."
