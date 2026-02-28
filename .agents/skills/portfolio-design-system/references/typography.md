---
title: Typography
description: Pixel font setup with Press Start 2P, VT323, and Fira Code. Google Fonts config in root.tsx, type scale on 8px grid, text style presets
tags: [typography, fonts, press-start-2p, vt323, fira-code, google-fonts, type-scale, pixel-font]
---

# Typography

The typography system uses three carefully chosen fonts that together create an authentic 8-bit gaming atmosphere while maintaining readability. All sizes follow an 8px grid for pixel-perfect alignment.

## Font Families

| Font | Google Fonts | Role | When to Use |
|------|-------------|------|-------------|
| Press Start 2P | `Press+Start+2P` | Display/Headings | H1, H2, section titles, hero text, nav items, buttons - true pixel bitmap font |
| VT323 | `VT323:wght@400` | Body/Terminal | Body copy, terminal content, descriptions, labels - retro terminal monospace |
| Fira Code | `Fira+Code:wght@400;500;600` | Code | `<code>`, `<pre>`, technical stack badges, code snippets |

## Google Fonts Setup in root.tsx

Replace the existing Inter font links in `app/root.tsx`:

```tsx
// app/root.tsx
import type { Route } from "./+types/root";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323:wght@400&family=Fira+Code:wght@400;500;600&display=swap",
  },
];
```

## Tailwind v4 Font Tokens

Add to `app/app.css` inside `@theme {}`:

```css
@theme {
  /* Font families */
  --font-display: "Press Start 2P", monospace;
  --font-body: "VT323", monospace;
  --font-code: "Fira Code", "JetBrains Mono", monospace;
}
```

Usage in Tailwind classes: `font-display`, `font-body`, `font-code`.

## Type Scale (8px Grid)

All font sizes align to multiples of 8px for pixel-perfect rendering:

```css
@theme {
  /* Press Start 2P sizes (pixel font - reads smaller than normal fonts) */
  --text-pixel-xs: 0.5rem;    /* 8px  - tiny labels, achievement text */
  --text-pixel-sm: 0.625rem;  /* 10px - badges, timestamps */
  --text-pixel-base: 0.75rem; /* 12px - body text in Press Start 2P, nav items */
  --text-pixel-md: 1rem;      /* 16px - subheadings, button text */
  --text-pixel-lg: 1.5rem;    /* 24px - section headings */
  --text-pixel-xl: 2rem;      /* 32px - page titles */
  --text-pixel-2xl: 3rem;     /* 48px - hero heading */
  --text-pixel-3xl: 4rem;     /* 64px - massive hero display */

  /* VT323 sizes (terminal font - reads at normal size) */
  --text-vt-sm: 1rem;     /* 16px - captions */
  --text-vt-base: 1.25rem;/* 20px - standard body text */
  --text-vt-lg: 1.5rem;   /* 24px - large body, terminal prompts */
  --text-vt-xl: 2rem;     /* 32px - emphasized terminal text */
}
```

## Important: Press Start 2P Readability

Press Start 2P is a bitmap pixel font with very tight built-in character spacing. Follow these rules:

```css
/* ✅ Correct - adequate spacing for Press Start 2P */
.font-display {
  line-height: 2;           /* Double line height minimum */
  letter-spacing: 0.05em;   /* Slight letter spacing */
}

/* ❌ Wrong - text will be cramped and unreadable */
.font-display {
  line-height: 1.2;
  letter-spacing: normal;
}
```

- **Below 12px**: Press Start 2P becomes unreadable. Use VT323 for body text instead.
- **Line height**: Always use `leading-relaxed` (1.625) minimum, `leading-loose` (2) preferred.
- **Letter spacing**: Add `tracking-wider` (0.05em) or `tracking-widest` (0.1em).

## Text Style Presets

Custom utility classes for common text patterns. Add to `app/app.css`:

```css
@layer utilities {
  /* Hero display - large glowing pixel text */
  .text-hero-display {
    font-family: var(--font-display);
    font-size: var(--text-pixel-2xl);
    line-height: 1.5;
    letter-spacing: 0.05em;
    color: var(--color-neon-green);
    text-shadow: var(--glow-green-md);
  }

  /* Section titles */
  .text-section-title {
    font-family: var(--font-display);
    font-size: var(--text-pixel-lg);
    line-height: 2;
    letter-spacing: 0.05em;
    color: var(--color-text-primary);
  }

  /* Terminal text - green monospace */
  .text-terminal {
    font-family: var(--font-body);
    font-size: var(--text-vt-base);
    line-height: 1.6;
    color: var(--color-neon-green);
  }

  /* Terminal prompt prefix */
  .text-terminal-prompt::before {
    content: "$ ";
    color: var(--color-neon-cyan);
  }

  /* Code blocks */
  .text-code-block {
    font-family: var(--font-code);
    font-size: 0.875rem;
    line-height: 1.7;
    color: var(--color-neon-cyan);
  }

  /* Body text in VT323 */
  .text-body-retro {
    font-family: var(--font-body);
    font-size: var(--text-vt-base);
    line-height: 1.6;
    color: var(--color-text-primary);
  }

  /* Small labels in pixel font */
  .text-pixel-label {
    font-family: var(--font-display);
    font-size: var(--text-pixel-xs);
    line-height: 2;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }
}
```

## Typing Cursor

A pure CSS blinking cursor to append after typed text:

```css
@layer utilities {
  .typing-cursor::after {
    content: "█";
    animation: blink-cursor 1s step-end infinite;
    color: var(--color-neon-green);
  }
}

@keyframes blink-cursor {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
```

Usage: `<span className="typing-cursor">Hello World</span>`

## Font Pairing Examples

```tsx
// ✅ Correct pairings
<h1 className="font-display text-pixel-2xl neon-text-green">HELLO WORLD</h1>
<p className="font-body text-vt-base text-text-primary">
  I'm a fullstack developer who loves building things.
</p>
<code className="font-code text-sm text-neon-cyan">npm run dev</code>

// ❌ Wrong - don't use Press Start 2P for body paragraphs
<p className="font-display text-pixel-sm">
  This long paragraph will be nearly impossible to read...
</p>
```

## Text Hierarchy

| Level | Font | Size Token | Color | Glow | Element |
|-------|------|-----------|-------|------|---------|
| Hero Display | Press Start 2P | `text-pixel-2xl` | `neon-green` | `glow-green-md` | `<h1>` |
| Page Title | Press Start 2P | `text-pixel-xl` | `text-primary` | none | `<h1>` |
| Section Title | Press Start 2P | `text-pixel-lg` | `text-primary` | none | `<h2>` |
| Subsection | Press Start 2P | `text-pixel-md` | `neon-green` | none | `<h3>` |
| Body | VT323 | `text-vt-base` | `text-primary` | none | `<p>` |
| Label | Press Start 2P | `text-pixel-xs` | `text-muted` | none | `<span>` |
| Terminal | VT323 | `text-vt-lg` | `neon-green` | optional | `<pre>` |
| Code | Fira Code | `text-sm` | `neon-cyan` | none | `<code>` |

## See Also

- `color-system.md` - Color tokens referenced by text styles
- `pixel-art-system.md` - How typography integrates with pixel grid
- `responsive-design.md` - Fluid typography scaling with `clamp()`
