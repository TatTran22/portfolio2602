---
name: portfolio-design-system
description: Design system for a fullstack web developer portfolio with 8-bit/pixel art aesthetic, neon green (#00E699) and cyan (#00D4FF) on dark backgrounds. Use when building any portfolio section, adding animations, styling components, configuring Tailwind v4 theme tokens, or implementing pixel art UI patterns.
license: MIT
---

# Portfolio Design System

A comprehensive design system for building a fullstack web developer portfolio with a retro 8-bit/pixel art aesthetic powered by neon green and cyan colors on dark backgrounds, inspired by Neon Database's visual identity. Every component, color, animation, and layout decision flows from this system to ensure visual consistency.

## When to Apply

- Creating or modifying any portfolio page/section (Hero, About, Skills, Projects, Experience, Blog, Contact)
- Adding Tailwind CSS v4 theme tokens to `app/app.css` via `@theme {}`
- Implementing animation effects (matrix rain, typing, glitch, neon glow, parallax, particles)
- Building reusable UI components (PixelButton, NeonCard, TerminalWindow, SkillBar, etc.)
- Handling SSR-safe canvas/browser API usage (`.client.tsx` modules)
- Configuring Google Fonts (Press Start 2P, VT323, Fira Code) in `app/root.tsx`
- Writing responsive styles for pixel art UI on mobile
- Ensuring accessibility with heavy animations (prefers-reduced-motion, ARIA)
- Adding database schema for portfolio content (projects, blog posts, contact messages)

## References

Load the relevant reference for detailed guidance:

| Reference                         | Use When                                                          |
| --------------------------------- | ----------------------------------------------------------------- |
| `references/color-system.md`      | Setting up `@theme` tokens, picking colors, glow shadows          |
| `references/typography.md`        | Font setup in root.tsx, type scales, Google Fonts config           |
| `references/pixel-art-system.md`  | 8px grid, pixel borders, corners, CRT effects, decorative elements|
| `references/components.md`        | Building PixelButton, NeonCard, TerminalWindow, SkillBar, etc.    |
| `references/animations.md`        | Matrix rain, typing effects, glitch, neon glow, parallax          |
| `references/layout-sections.md`   | Hero, About, Skills, Projects, Experience, Blog, Contact specs    |
| `references/responsive-design.md` | Mobile breakpoints, pixel font scaling, touch interactions         |
| `references/accessibility.md`     | `prefers-reduced-motion`, contrast ratios, ARIA, screen readers   |

## Critical Patterns

These are the most important patterns to follow. Load the relevant reference for full details.

### Tailwind v4 CSS-First Theming

All design tokens go in `app/app.css` under `@theme {}`. There is NO `tailwind.config.js` in Tailwind v4:

```css
/* app/app.css */
@import "tailwindcss";

@theme {
  --color-neon-green: #00E699;
  --color-neon-cyan: #00D4FF;
  --color-bg-void: #0A0A0A;
  --font-display: "Press Start 2P", monospace;
  --font-body: "VT323", monospace;
}

/* ✅ Correct - use @theme in CSS file */
/* ❌ Wrong - tailwind.config.js does not exist in v4 */
```

See `references/color-system.md` and `references/typography.md` for complete token definitions.

### SSR-Safe Canvas & Browser APIs

Canvas animations and `window`/`document` access must use `.client.tsx` modules or `useEffect` guards:

```tsx
// ✅ Correct - use .client.tsx suffix for client-only components
// app/components/MatrixRain.client.tsx
export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Canvas animation code here - safe in useEffect
  }, []);
  return <canvas ref={canvasRef} />;
}

// ✅ Correct - lazy import in route/page component
import { lazy, Suspense } from "react";
const MatrixRain = lazy(() => import("~/components/MatrixRain.client"));

// In JSX:
<Suspense fallback={<div className="bg-bg-void" />}>
  <MatrixRain />
</Suspense>

// ❌ Wrong - direct import causes SSR errors
import { MatrixRain } from "~/components/MatrixRain";
```

### Google Fonts in root.tsx

Pixel fonts belong in the `links` export of `app/root.tsx`:

```tsx
// app/root.tsx
export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323:wght@400&family=Fira+Code:wght@400;500;600&display=swap",
  },
];
```

### Reduced Motion Safety

Every animation must respect `prefers-reduced-motion`. Add the global guard in `app/app.css`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

For JavaScript animations (canvas, requestAnimationFrame), use the `usePrefersReducedMotion` hook from `references/accessibility.md`.

### Pixel Art Styling Rules

Never use `border-radius` on pixel art elements. Use sharp corners with pixel shadow offsets:

```tsx
// ✅ Correct - pixel art button
<button className="border-2 border-neon-green bg-bg-surface text-neon-green
  font-display shadow-[4px_4px_0_theme(--color-neon-green)]
  hover:shadow-none hover:translate-x-1 hover:translate-y-1
  active:translate-x-[2px] active:translate-y-[2px]
  transition-all duration-100">
  START GAME
</button>

// ❌ Wrong - rounded corners break pixel art aesthetic
<button className="rounded-lg bg-green-500">Start</button>
```

See `references/pixel-art-system.md` for full border and corner patterns.
