---
title: Pixel Art Design System
description: 8px grid system, pixel-perfect borders, step-function corners, retro UI patterns, pixel icons, CRT effects, decorative elements
tags: [pixel-art, 8bit, grid, pixel-borders, retro, scanlines, crt, decorative, clip-path]
---

# Pixel Art Design System

Every visual element in the portfolio follows strict 8-bit design rules. This reference defines the grid system, border techniques, corner patterns, and decorative elements that create an authentic retro gaming aesthetic.

## The 8px Grid Rule

All spacing, sizing, and positioning must be multiples of 8px. This ensures pixel-perfect alignment across the entire design.

```css
@theme {
  /* 8px grid spacing tokens */
  --spacing-pixel-1: 8px;    /* 0.5rem */
  --spacing-pixel-2: 16px;   /* 1rem */
  --spacing-pixel-3: 24px;   /* 1.5rem */
  --spacing-pixel-4: 32px;   /* 2rem */
  --spacing-pixel-5: 40px;   /* 2.5rem */
  --spacing-pixel-6: 48px;   /* 3rem */
  --spacing-pixel-8: 64px;   /* 4rem */
  --spacing-pixel-10: 80px;  /* 5rem */
  --spacing-pixel-12: 96px;  /* 6rem */
  --spacing-pixel-16: 128px; /* 8rem */
}
```

Usage: prefer `p-4` (16px), `p-6` (24px), `p-8` (32px), `gap-4`, `gap-8` etc. Avoid odd spacing like `p-5` (20px) or `p-7` (28px) which don't align to the 8px grid.

## Pixel Border System

Never use `border-radius` on pixel-art elements. Use sharp corners with shadow offsets.

### Technique A: Box-Shadow Offset Border

The signature pixel button/card border - creates a "pressed" 3D pixel effect:

```css
@layer utilities {
  /* Standard pixel border with offset shadow */
  .pixel-border {
    border: 2px solid var(--color-neon-green);
    box-shadow: 4px 4px 0 var(--color-neon-green);
    border-radius: 0;
  }

  /* Pixel border - pressed/active state */
  .pixel-border-pressed {
    border: 2px solid var(--color-neon-green);
    box-shadow: 2px 2px 0 var(--color-neon-green);
    transform: translate(2px, 2px);
    border-radius: 0;
  }

  /* Pixel border with inset glow */
  .pixel-border-glow {
    border: 2px solid var(--color-neon-green);
    box-shadow:
      4px 4px 0 var(--color-neon-green),
      0 0 10px var(--color-neon-green),
      inset 0 0 10px rgba(0, 230, 153, 0.1);
    border-radius: 0;
  }
}
```

```tsx
// ✅ Correct - pixel border button
<button className="pixel-border bg-bg-surface px-8 py-4 font-display text-pixel-base
  text-neon-green hover:pixel-border-pressed transition-all duration-100">
  CLICK ME
</button>

// ❌ Wrong - rounded corners break pixel aesthetic
<button className="rounded-xl border border-green-500 px-4 py-2">
  Click me
</button>
```

### Technique B: Clip-Path Pixel Corners

Creates notched/cut corners simulating pixel-art frame edges:

```css
@layer utilities {
  .pixel-corners {
    clip-path: polygon(
      8px 0%, calc(100% - 8px) 0%,
      100% 8px, 100% calc(100% - 8px),
      calc(100% - 8px) 100%, 8px 100%,
      0% calc(100% - 8px), 0% 8px
    );
  }

  .pixel-corners-lg {
    clip-path: polygon(
      16px 0%, calc(100% - 16px) 0%,
      100% 16px, 100% calc(100% - 16px),
      calc(100% - 16px) 100%, 16px 100%,
      0% calc(100% - 16px), 0% 16px
    );
  }
}
```

```tsx
// Pixel-cornered card
<div className="pixel-corners bg-bg-surface p-8">
  <h3 className="font-display text-neon-green">PROJECT TITLE</h3>
</div>
```

### Technique C: Step-Function Border (Advanced)

Creates a stepped pixel border effect using multiple box-shadows:

```css
@layer utilities {
  .pixel-step-border {
    position: relative;
    border: none;
  }
  .pixel-step-border::before {
    content: "";
    position: absolute;
    inset: 0;
    box-shadow:
      /* Top-left corner steps */
      -2px -2px 0 0 var(--color-neon-green),
      -4px 0px 0 0 var(--color-neon-green),
      0px -4px 0 0 var(--color-neon-green),
      /* Top-right corner steps */
      calc(100% + 2px) -2px 0 0 var(--color-neon-green),
      calc(100% + 4px) 0px 0 0 var(--color-neon-green),
      100% -4px 0 0 var(--color-neon-green),
      /* Edges */
      0 -2px 0 0 var(--color-neon-green),
      -2px 0 0 0 var(--color-neon-green);
    pointer-events: none;
  }
}
```

## Decorative Elements

### Pixel Divider

Horizontal dotted pixel line for separating sections:

```css
@layer utilities {
  .pixel-divider {
    border: none;
    height: 2px;
    background: repeating-linear-gradient(
      90deg,
      var(--color-neon-green) 0px,
      var(--color-neon-green) 8px,
      transparent 8px,
      transparent 16px
    );
  }

  .pixel-divider-dim {
    border: none;
    height: 2px;
    background: repeating-linear-gradient(
      90deg,
      var(--color-border-dim) 0px,
      var(--color-border-dim) 8px,
      transparent 8px,
      transparent 16px
    );
  }
}
```

Usage: `<hr className="pixel-divider my-8" />`

### Section Bracket Headers

Retro `[ SECTION TITLE ]` bracket decoration:

```css
@layer utilities {
  .bracket-header::before {
    content: "[ ";
    color: var(--color-neon-green);
  }
  .bracket-header::after {
    content: " ]";
    color: var(--color-neon-green);
  }
}
```

Usage: `<h2 className="bracket-header font-display text-section-title">ABOUT</h2>`

Renders as: `[ ABOUT ]`

### Pixel Grid Background

Subtle grid pattern for section backgrounds:

```css
@layer utilities {
  .pixel-grid-bg {
    background-image:
      linear-gradient(var(--color-border-dim) 1px, transparent 1px),
      linear-gradient(90deg, var(--color-border-dim) 1px, transparent 1px);
    background-size: 32px 32px;
  }

  .pixel-grid-bg-subtle {
    background-image:
      linear-gradient(rgba(51, 51, 51, 0.3) 1px, transparent 1px),
      linear-gradient(90deg, rgba(51, 51, 51, 0.3) 1px, transparent 1px);
    background-size: 64px 64px;
  }
}
```

### Corner Bracket Decorations

Small corner brackets on cards/containers using pseudo-elements:

```tsx
// React component for corner brackets
function CornerBrackets({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {/* Top-left corner */}
      <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-neon-green" />
      {/* Top-right corner */}
      <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-neon-green" />
      {/* Bottom-left corner */}
      <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-neon-green" />
      {/* Bottom-right corner */}
      <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-neon-green" />
      {children}
    </div>
  );
}
```

## CRT Screen Effect

Optional full-page CRT monitor simulation combining scanlines + vignette:

```css
/* Scanline overlay - add to body or a wrapper div */
.crt-scanlines::after {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0) 0px,
    rgba(0, 0, 0, 0) 1px,
    rgba(0, 0, 0, 0.15) 1px,
    rgba(0, 0, 0, 0.15) 2px
  );
  pointer-events: none;
  z-index: 9999;
}

/* CRT vignette - darkened edges */
.crt-vignette::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(
    ellipse at center,
    transparent 60%,
    rgba(0, 0, 0, 0.4) 100%
  );
  pointer-events: none;
  z-index: 9998;
}

/* CRT screen flicker - very subtle */
@keyframes crt-flicker {
  0% { opacity: 1; }
  3% { opacity: 0.97; }
  6% { opacity: 1; }
  7% { opacity: 0.95; }
  9% { opacity: 1; }
  100% { opacity: 1; }
}

.crt-flicker {
  animation: crt-flicker 4s linear infinite;
}
```

**CRT Toggle Pattern** - Store user preference in localStorage:

```tsx
// app/hooks/useCRTEffect.ts
export function useCRTEffect() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("crt-effect");
    setEnabled(stored !== "false"); // enabled by default
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem("crt-effect", String(next));
  };

  return { enabled, toggle };
}
```

## 8-bit UI Patterns

### Health Bar (Skill Indicator)

Segmented progress bar mimicking retro game health bars:

```css
@layer utilities {
  .health-bar {
    height: 16px;
    background: var(--color-bg-void);
    border: 2px solid var(--color-neon-green);
    position: relative;
    overflow: hidden;
  }
  .health-bar-fill {
    height: 100%;
    background: repeating-linear-gradient(
      90deg,
      var(--color-neon-green) 0px,
      var(--color-neon-green) 10px,
      var(--color-bg-void) 10px,
      var(--color-bg-void) 12px
    );
    transition: width 1s ease-out;
  }
}
```

### Pixel Loading Spinner

8 blocks in a circle that activate sequentially:

```css
@keyframes pixel-spin {
  0% { box-shadow: 0 -16px 0 var(--color-neon-green); }
  12.5% { box-shadow: 12px -12px 0 var(--color-neon-green); }
  25% { box-shadow: 16px 0 0 var(--color-neon-green); }
  37.5% { box-shadow: 12px 12px 0 var(--color-neon-green); }
  50% { box-shadow: 0 16px 0 var(--color-neon-green); }
  62.5% { box-shadow: -12px 12px 0 var(--color-neon-green); }
  75% { box-shadow: -16px 0 0 var(--color-neon-green); }
  87.5% { box-shadow: -12px -12px 0 var(--color-neon-green); }
}

.pixel-spinner {
  width: 4px;
  height: 4px;
  background: transparent;
  animation: pixel-spin 0.8s steps(1) infinite;
}
```

### Dialog Box

Classic RPG-style dialog/tooltip box:

```tsx
<div className="pixel-border bg-bg-void p-6 relative">
  {/* Dialog pointer triangle */}
  <div className="absolute -bottom-3 left-8 w-0 h-0
    border-l-[8px] border-r-[8px] border-t-[12px]
    border-l-transparent border-r-transparent border-t-neon-green" />
  <p className="font-body text-vt-base text-neon-green">
    Welcome to my portfolio! Use arrow keys to navigate.
  </p>
</div>
```

## Pixel Art Do's and Don'ts

| Do | Don't |
|----|-------|
| Use `border-radius: 0` on all pixel elements | Use `rounded-*` Tailwind classes |
| Align sizes to 8px grid | Use arbitrary pixel values (13px, 17px) |
| Use `box-shadow` for pixel depth | Use `drop-shadow` filter (too smooth) |
| Use `image-rendering: pixelated` on pixel art images | Let browser anti-alias pixel art |
| Use step animations (`steps(N)`) for pixel movement | Use smooth `ease` or `linear` for pixel animations |

```css
/* For any pixel art images */
.pixelated {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
```

## See Also

- `color-system.md` - Colors used in pixel borders and decorative elements
- `components.md` - Components that implement these pixel art patterns
- `animations.md` - Pixel-compatible animation techniques
- `responsive-design.md` - How pixel art scales on different devices
