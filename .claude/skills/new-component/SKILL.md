---
name: new-component
description: Scaffold a new portfolio component following the 8-bit pixel art design system. Generates the component file, adds i18n keys to both locales, and wires it into the page. Usage: /new-component <ComponentName> [section]
---

# New Component Generator

You are scaffolding a new React component for this portfolio following its 8-bit/pixel art design system.

## Design System Rules
- Background: `bg-[#0a0a0a]` or `bg-[#111111]`
- Primary accent: `text-[#00E699]` (neon green) for headings and highlights
- Secondary accent: `text-[#00D4FF]` (cyan) for interactive elements
- Borders: `border-[#00E699]/30` with `pixel-border` utility class when available
- Font: pixel/monospace aesthetic — `font-mono` for code-like text
- Animations: subtle glitch effects, scan lines, cursor blinks

## Steps

### 1. Confirm Details
Ask (if not provided in args):
- Component name (PascalCase)
- Which section: hero / about / projects / skills / contact / other
- Purpose in 1 sentence

### 2. Generate Component File
Create `app/components/<section>/<ComponentName>.tsx` with:
- TypeScript interface for props
- React Intl integration (`useIntl` or `<FormattedMessage>`)
- Tailwind classes following the design system above
- Accessibility attributes (aria-label, role where needed)

### 3. Add i18n Keys
Add required message keys to both locale files:
- `app/i18n/messages/en.json` — English values
- `app/i18n/messages/vi.json` — Vietnamese values (use TODO: prefix if translation not provided)

Keys should be namespaced: `<section>.<componentName>.<key>`

Example: `"about.techStack.title": "Tech Stack"`

### 4. Integration
Show how to import and use the new component in the appropriate route or parent component.

## Output
Summarize what was created:
- File path of new component
- i18n keys added (count for each locale)
- Import snippet to use the component
