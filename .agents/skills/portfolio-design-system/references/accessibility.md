---
title: Accessibility
description: Reduced motion support, WCAG contrast ratios, screen reader patterns, ARIA labels, keyboard navigation, seizure safety for heavy-animation portfolio
tags: [accessibility, a11y, reduced-motion, aria, contrast, screen-reader, wcag, keyboard, focus]
---

# Accessibility

This portfolio uses heavy animations and visual effects. Accessibility is not optional - every animation must have a reduced-motion fallback, every color combination must meet WCAG contrast ratios, and every interactive element must be keyboard-accessible.

## Reduced Motion - The Most Critical Rule

Every animation and transition must be gated by `prefers-reduced-motion`.

### Global CSS Guard

Add this to `app/app.css` as a base rule:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
```

### React Hook for JavaScript Animations

For canvas animations (matrix rain, particles) and JS-driven effects:

```tsx
// app/hooks/usePrefersReducedMotion.ts
import { useState, useEffect } from "react";

export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(true); // SSR-safe default

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return prefersReduced;
}
```

Usage in components:

```tsx
// ✅ Correct - guard canvas animations
function MatrixRain() {
  const prefersReduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReduced) return; // Skip animation entirely
    // ... start canvas animation
  }, [prefersReduced]);

  if (prefersReduced) {
    return <div className="bg-bg-void" />; // Static fallback
  }
  return <canvas ref={canvasRef} />;
}

// ❌ Wrong - no reduced motion check
function MatrixRain() {
  useEffect(() => {
    startAnimation(); // Runs for everyone, may cause discomfort
  }, []);
}
```

## WCAG Contrast Ratios

All text-background color combinations must meet WCAG AA (4.5:1 for normal text, 3:1 for large text):

| Text Color | Background | Ratio | WCAG Level | Verdict |
|-----------|-----------|-------|-----------|---------|
| `#E0E0E0` (text-primary) | `#0A0A0A` (bg-void) | 17.1:1 | AAA | PASS |
| `#E0E0E0` (text-primary) | `#1A1A1A` (bg-surface) | 12.6:1 | AAA | PASS |
| `#00E699` (neon-green) | `#0A0A0A` (bg-void) | 11.8:1 | AAA | PASS |
| `#00E699` (neon-green) | `#1A1A1A` (bg-surface) | 9.4:1 | AAA | PASS |
| `#00D4FF` (neon-cyan) | `#0A0A0A` (bg-void) | 10.1:1 | AAA | PASS |
| `#00D4FF` (neon-cyan) | `#1A1A1A` (bg-surface) | 7.5:1 | AAA | PASS |
| `#888888` (text-muted) | `#0A0A0A` (bg-void) | 4.6:1 | AA | PASS (barely) |
| `#888888` (text-muted) | `#1A1A1A` (bg-surface) | 3.4:1 | AA Large | Use for large text only |
| `#555555` (text-dim) | `#0A0A0A` (bg-void) | 2.3:1 | Fail | NEVER use for readable text |
| `#FF00FF` (magenta) | `#0A0A0A` (bg-void) | 4.8:1 | AA | PASS |
| `#FFE600` (yellow) | `#0A0A0A` (bg-void) | 14.7:1 | AAA | PASS |
| `#FF4444` (error-red) | `#0A0A0A` (bg-void) | 4.4:1 | AA Large | Use for large text/icons only |

### Rules

```tsx
// ✅ Correct - high contrast combinations
<p className="text-text-primary bg-bg-surface">Readable body text</p>
<h2 className="text-neon-green bg-bg-void">Bright heading</h2>

// ❌ Wrong - insufficient contrast
<p className="text-text-dim bg-bg-void">This fails WCAG - 2.3:1 ratio</p>
<small className="text-text-muted bg-bg-surface">Too small for 3.4:1 ratio</small>
```

## Screen Reader Patterns

### Decorative Animations

All purely decorative visual elements must be hidden from assistive technology:

```tsx
// Matrix rain - purely decorative
<div aria-hidden="true" role="presentation">
  <Suspense fallback={null}>
    <MatrixRain />
  </Suspense>
</div>

// Scanline overlay - purely decorative
<div className="crt-scanlines" aria-hidden="true" />

// Pixel decorations - corner brackets, dividers
<span className="pixel-divider" aria-hidden="true" role="presentation" />
```

### Skill Bars

Skill indicators need proper ARIA for screen readers:

```tsx
<div
  role="progressbar"
  aria-valuenow={85}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-label="React: 85% proficiency"
>
  <div className="health-bar">
    <div className="health-bar-fill" style={{ width: "85%" }} />
  </div>
</div>
```

### Typing Animation

For typing effects, the full text must be immediately available to screen readers:

```tsx
function TypingText({ text }: { text: string }) {
  const displayText = useTypingEffect(text, 50);

  return (
    <>
      {/* Screen reader gets the full text immediately */}
      <span className="sr-only">{text}</span>
      {/* Visual typing animation is decorative */}
      <span aria-hidden="true" className="typing-cursor">
        {displayText}
      </span>
    </>
  );
}
```

### GlitchText

Glitch effects may interfere with screen reader parsing. Provide static text:

```tsx
function GlitchText({ text }: { text: string }) {
  return (
    <span className="relative">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="glitch-effect" data-text={text}>
        {text}
      </span>
    </span>
  );
}
```

## Focus Styles

Replace default browser focus ring with pixel-art styled focus:

```css
/* In app/app.css */
:focus-visible {
  outline: 2px solid var(--color-neon-green);
  outline-offset: 4px;
  box-shadow: 0 0 0 4px rgba(0, 230, 153, 0.2);
  border-radius: 0; /* Keep pixel-art sharp corners */
}

/* Remove default focus ring */
:focus:not(:focus-visible) {
  outline: none;
}
```

## Keyboard Navigation

All interactive elements must be keyboard-accessible:

```tsx
// ✅ Correct - native button, inherently accessible
<button className="pixel-border" onClick={handleClick}>
  VIEW PROJECTS
</button>

// ✅ Correct - if using div as interactive, add keyboard handlers
<div
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  }}
  onClick={handleClick}
  className="pixel-border cursor-pointer"
>
  VIEW PROJECTS
</div>

// ❌ Wrong - div without keyboard support
<div onClick={handleClick} className="pixel-border">
  VIEW PROJECTS
</div>
```

### Skip Navigation Link

Add a skip-to-content link at the top of `root.tsx`:

```tsx
// app/root.tsx - first element inside body
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4
    focus:z-[10000] focus:pixel-border focus:bg-bg-void focus:px-4 focus:py-2
    focus:font-display focus:text-pixel-sm focus:text-neon-green"
>
  SKIP TO CONTENT
</a>

// Then on main content area:
<main id="main-content" tabIndex={-1}>
  {/* Portfolio sections */}
</main>
```

## Seizure Safety (WCAG 2.3.1)

The glitch effect creates rapid visual changes. Rules:

1. **Maximum 3 flashes per second** - keep glitch animation duration above 333ms per cycle
2. **Small flash area** - glitch effects must cover less than 25% of the viewport
3. **Provide opt-out** - users should be able to disable glitch effects

```css
/* ✅ Correct - slow enough to be safe */
@keyframes glitch-safe {
  0%, 90% { /* static - most of the time */ }
  92% { transform: translateX(-2px); clip-path: inset(20% 0 60% 0); }
  94% { transform: translateX(2px); clip-path: inset(60% 0 20% 0); }
  96% { transform: translateX(-1px); clip-path: inset(40% 0 40% 0); }
  100% { transform: none; clip-path: none; }
}
/* Duration: 3s = less than 1 flash per second - safe */
.glitch-effect { animation: glitch-safe 3s linear infinite; }

/* ❌ Wrong - too fast, may trigger seizures */
.glitch-effect { animation: glitch 0.2s linear infinite; }
```

## Image Accessibility

```tsx
// ✅ Project screenshots - descriptive alt text
<img
  src="/projects/dashboard.png"
  alt="Analytics dashboard showing real-time data charts with dark theme"
  className="pixelated"
/>

// ✅ Decorative pixel art - hide from screen readers
<img src="/pixel-decoration.png" alt="" aria-hidden="true" className="pixelated" />

// ✅ Tech stack icons
<img src="/icons/react.svg" alt="React" className="w-8 h-8" />
```

## Testing Checklist

Before shipping any section:

1. Test with `prefers-reduced-motion: reduce` in browser DevTools
2. Verify all text meets WCAG AA contrast (use browser accessibility audit)
3. Tab through the entire page - every interactive element must be reachable
4. Test with screen reader (VoiceOver on macOS: Cmd + F5)
5. Verify no animation flashes more than 3 times per second
6. Check that decorative elements have `aria-hidden="true"`
7. Verify `sr-only` text exists for typing animations and glitch effects

## See Also

- `color-system.md` - Color palette with contrast ratios in mind
- `animations.md` - Animation implementations with reduced-motion guards
- `components.md` - Components with built-in accessibility patterns
- `responsive-design.md` - Touch accessibility and mobile considerations
