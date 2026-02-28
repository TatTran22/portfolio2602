---
title: Color System
description: Complete neon/dark color palette, Tailwind v4 CSS custom properties, semantic color tokens, glow shadow system
tags: [colors, tailwind, css-variables, theme, neon, dark-mode, glow, shadows]
---

# Color System

The portfolio uses a dark-first color system inspired by Neon Database's brand identity. The primary palette revolves around neon green (#00E699) with cyan and magenta accents on deep black backgrounds, creating a futuristic retro-gaming atmosphere.

## Complete Color Palette

| Token | Hex | Role | Usage |
|-------|-----|------|-------|
| `--color-neon-green` | `#00E699` | Primary brand | CTAs, active states, highlighted text, primary borders |
| `--color-neon-cyan` | `#00D4FF` | Secondary accent | Links, secondary buttons, info states, code highlights |
| `--color-neon-magenta` | `#FF00FF` | Tertiary accent | Tags, decorative highlights, glitch color channel |
| `--color-pixel-yellow` | `#FFE600` | Achievement/Warning | Achievement badges, warnings, special highlights |
| `--color-error-red` | `#FF4444` | Error state | Error messages, destructive actions |
| `--color-bg-void` | `#0A0A0A` | Deepest background | Page body, outer shells |
| `--color-bg-dark` | `#111111` | Section background | Main content areas, alternate sections |
| `--color-bg-surface` | `#1A1A1A` | Component surface | Cards, modals, terminal windows |
| `--color-bg-elevated` | `#222222` | Elevated surface | Hover states, dropdowns, tooltips |
| `--color-text-primary` | `#E0E0E0` | Primary text | All readable body content |
| `--color-text-muted` | `#888888` | Secondary text | Timestamps, captions, placeholders |
| `--color-text-dim` | `#555555` | Disabled text | Disabled elements only (fails WCAG for body text) |
| `--color-border-dim` | `#333333` | Subtle borders | Dividers, inactive borders |
| `--color-border-active` | `#00E699` | Active border | Focus rings, active nav items |
| `--color-scanline` | `rgba(0,0,0,0.15)` | CRT effect | Scanline overlay stripes |

## Tailwind v4 @theme Configuration

Add this complete block to `app/app.css`:

```css
@import "tailwindcss";

@theme {
  /* === NEON COLORS === */
  --color-neon-green: #00E699;
  --color-neon-green-dim: #00994D;
  --color-neon-green-bright: #33FFB3;
  --color-neon-cyan: #00D4FF;
  --color-neon-cyan-dim: #0099B8;
  --color-neon-magenta: #FF00FF;
  --color-pixel-yellow: #FFE600;
  --color-error-red: #FF4444;

  /* === BACKGROUNDS === */
  --color-bg-void: #0A0A0A;
  --color-bg-dark: #111111;
  --color-bg-surface: #1A1A1A;
  --color-bg-elevated: #222222;

  /* === TEXT === */
  --color-text-primary: #E0E0E0;
  --color-text-muted: #888888;
  --color-text-dim: #555555;

  /* === BORDERS === */
  --color-border-dim: #333333;
  --color-border-active: #00E699;
}

/* === BASE STYLES === */
html, body {
  background-color: var(--color-bg-void);
  color: var(--color-text-primary);
  color-scheme: dark;
}
```

## Glow Shadow System

Neon glow effects are created with layered `box-shadow` and `text-shadow`. Define these as CSS custom properties for reuse:

```css
@theme {
  /* Text glow shadows */
  --glow-green-sm: 0 0 5px #00E699, 0 0 10px #00E699;
  --glow-green-md: 0 0 10px #00E699, 0 0 20px #00E699, 0 0 40px #00E69966;
  --glow-green-lg: 0 0 20px #00E699, 0 0 40px #00E699, 0 0 80px #00E69966;
  --glow-cyan-sm: 0 0 5px #00D4FF, 0 0 10px #00D4FF;
  --glow-cyan-md: 0 0 10px #00D4FF, 0 0 20px #00D4FF, 0 0 40px #00D4FF66;
  --glow-magenta-sm: 0 0 5px #FF00FF, 0 0 10px #FF00FF;
}
```

## Neon Utility Classes

Add custom utility classes in `app/app.css`:

```css
@layer utilities {
  /* Neon text with glow */
  .neon-text-green {
    color: var(--color-neon-green);
    text-shadow: var(--glow-green-sm);
  }
  .neon-text-green-bright {
    color: var(--color-neon-green);
    text-shadow: var(--glow-green-md);
  }
  .neon-text-cyan {
    color: var(--color-neon-cyan);
    text-shadow: var(--glow-cyan-sm);
  }
  .neon-text-magenta {
    color: var(--color-neon-magenta);
    text-shadow: var(--glow-magenta-sm);
  }

  /* Neon borders with glow */
  .neon-border-green {
    border-color: var(--color-neon-green);
    box-shadow: var(--glow-green-sm), inset 0 0 5px #00E69933;
  }
  .neon-border-cyan {
    border-color: var(--color-neon-cyan);
    box-shadow: var(--glow-cyan-sm), inset 0 0 5px #00D4FF33;
  }

  /* Pixel border (no border-radius, offset shadow) */
  .pixel-border {
    border: 2px solid var(--color-neon-green);
    box-shadow: 4px 4px 0 var(--color-neon-green);
    border-radius: 0;
  }
  .pixel-border-cyan {
    border: 2px solid var(--color-neon-cyan);
    box-shadow: 4px 4px 0 var(--color-neon-cyan);
    border-radius: 0;
  }
}
```

## Color Usage Rules

### Do

- Use `bg-bg-void` for the page body background
- Use `bg-bg-surface` for cards, terminal windows, and component containers
- Use `text-neon-green` + `neon-text-green` for primary highlighted text
- Use `text-text-primary` for body text paragraphs
- Use `border-border-dim` for inactive/subtle borders
- Use `neon-border-green` for active/focused elements with glow effect

### Don't

- Never use `text-dim` (#555555) for readable body text - it fails WCAG contrast
- Never use `bg-white` or light backgrounds - this is a dark-only design
- Never mix more than 2 neon colors in a single component (e.g., green + cyan is OK, adding magenta makes it overwhelming)
- Never apply glow effects to large blocks of body text - only headings and labels
- Never use `border-radius` on pixel-art styled elements

## Semantic Color Combinations

Common background + text + border triplets:

| Pattern | Background | Text | Border | Use For |
|---------|-----------|------|--------|---------|
| Default card | `bg-bg-surface` | `text-text-primary` | `border-border-dim` | Standard content cards |
| Active card | `bg-bg-surface` | `text-neon-green` | `neon-border-green` | Highlighted/featured cards |
| Terminal | `bg-bg-void` | `text-neon-green` | `border-neon-green` | Terminal windows |
| Code block | `bg-bg-dark` | `text-neon-cyan` | `border-border-dim` | Code display areas |
| Error state | `bg-bg-surface` | `text-error-red` | `border-error-red` | Error messages |
| Achievement | `bg-bg-elevated` | `text-pixel-yellow` | `border-pixel-yellow` | Achievement badges |

## See Also

- `typography.md` - Font color pairings with the color system
- `pixel-art-system.md` - How colors apply to pixel borders and decorative elements
- `accessibility.md` - WCAG contrast ratio compliance table for all color pairs
