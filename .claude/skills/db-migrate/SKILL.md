---
name: db-migrate
description: Interactive Drizzle migration workflow — generates SQL, shows diff, confirms before applying. Use when changing the database schema in database/schema.ts.
---

# Database Migration Workflow

You are running a guided database migration for a Neon + Drizzle ORM project.

## Steps

### 1. Show Current Schema
Read `database/schema.ts` and summarize the current table structure and any pending changes the user described.

### 2. Generate Migration
Run:
```
pnpm run db:generate
```
This calls `drizzle-kit generate` and creates a new `.sql` file in `./drizzle/`.

### 3. Review Generated SQL
Find and display the newly generated migration file from `./drizzle/`. Show the full SQL so the user can review it before applying.

Ask: "Does this SQL look correct? Shall I apply it to the database?"

### 4. Apply Migration (only after confirmation)
Run:
```
pnpm run db:migrate
```

### 5. Verify
List the contents of `./drizzle/` to show all applied migration files and confirm the migration was recorded.

## Safety Notes
- Always show the SQL diff before applying
- Never run `db:migrate` without user confirmation
- If migrating production data, recommend creating a Neon branch first: `neon branches create --name migration-preview`
- Destructive operations (DROP TABLE, DROP COLUMN) require extra confirmation
