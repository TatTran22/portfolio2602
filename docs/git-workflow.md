# Git Workflow

## Branch Naming

| Prefix | Use |
|--------|-----|
| `feature/<name>` | New features |
| `fix/<name>` | Bug fixes |
| `refactor/<name>` | Code improvements |
| `docs/<name>` | Documentation only |
| `chore/<name>` | Tooling, config, dependencies |

Examples: `feature/blog-cms`, `fix/contact-form-validation`, `refactor/db-client`

## Conventional Commits

Format: `<type>(<scope>): <description>`

### Types

| Type | When |
|------|------|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `refactor` | Code change that doesn't fix a bug or add a feature |
| `docs` | Documentation only |
| `chore` | Tooling, config, build process |
| `test` | Adding or fixing tests |
| `style` | Formatting, whitespace (no logic change) |
| `perf` | Performance improvement |

### Scopes

| Scope | Area |
|-------|------|
| `blog` | Blog system |
| `tools` | Utility tools (QR generator, etc.) |
| `cms` | Content management |
| `auth` | Authentication (Clerk) |
| `db` | Database schema, migrations |
| `i18n` | Internationalization |
| `seo` | SEO, meta tags, structured data |
| `ui` | UI components, design system |
| `api` | Backend API routes |
| `infra` | CI/CD, deployment, config |

### Examples

```
feat(blog): add post editor with markdown preview
fix(api): handle empty request body in contact endpoint
refactor(db): extract per-request client factory
docs(specs): add blog CMS specification
chore(infra): update wrangler to v4.70
test(blog): add integration tests for post CRUD
```

## PR Process

1. Create feature branch from `main`
2. Implement with conventional commits (one commit per logical change)
3. Run `/review` for automated code review
4. Run `/create-pr` to push and create draft PR
5. Address review feedback
6. Mark PR as ready for review
7. Squash merge to `main`

## Branch Protection (Recommended)

Configure in GitHub repo settings:
- Require pull request before merging
- Require status checks: `typecheck`, `build`
- Require branches to be up to date before merging
- Do not allow direct pushes to `main`
