---
title: Responsive Design
description: How pixel art aesthetic adapts across breakpoints, mobile font scaling, touch-safe animations, grid layouts, performance
tags: [responsive, mobile, breakpoints, typography, grid, touch, performance, clamp]
---

# Responsive Design

The 8-bit pixel art aesthetic presents unique responsive challenges. Pixel fonts become unreadable at small sizes, canvas animations drain mobile batteries, and pixel borders need careful scaling. This reference covers all breakpoint-specific adaptations.

## Breakpoint Strategy

Using Tailwind's default breakpoints with pixel-art-specific recommendations:

| Breakpoint | Width | Press Start 2P Scale | VT323 Scale | Grid Columns | Canvas |
|-----------|-------|---------------------|-------------|-------------|--------|
| Default (mobile) | < 640px | 60% (clamp) | Full | 1 | Reduced |
| `sm` | 640px | 75% | Full | 1-2 | Reduced |
| `md` | 768px | Full | Full | 2 | Full |
| `lg` | 1024px | Full | Full | 2-3 | Full |
| `xl` | 1280px | Full | Full | 3 | Full |
| `2xl` | 1536px | Full, max-width container | Full | 3-4 | Full |

## Fluid Typography with clamp()

Press Start 2P is illegible below ~10px. Use `clamp()` for fluid scaling:

```css
@layer utilities {
  /* Hero display: 24px on mobile → 48px on desktop */
  .text-hero-display {
    font-size: clamp(1.5rem, 5vw, 3rem);
  }

  /* Section titles: 16px on mobile → 24px on desktop */
  .text-section-title {
    font-size: clamp(1rem, 3vw, 1.5rem);
  }

  /* Pixel base: 10px on mobile → 12px on desktop */
  .text-pixel-base-responsive {
    font-size: clamp(0.625rem, 1.5vw, 0.75rem);
  }

  /* Nav items: 8px on mobile → 10px on desktop */
  .text-nav-responsive {
    font-size: clamp(0.5rem, 1.2vw, 0.625rem);
  }
}
```

**Rule**: Never let Press Start 2P go below `0.5rem` (8px). If content needs to be smaller, switch to VT323.

```tsx
// ✅ Correct - use clamp for pixel fonts
<h1 className="font-display text-hero-display leading-relaxed">HELLO</h1>

// ✅ Correct - switch to VT323 on mobile for small text
<span className="font-display text-pixel-xs md:text-pixel-sm
  max-[639px]:font-body max-[639px]:text-vt-sm">
  Small label
</span>

// ❌ Wrong - fixed pixel font at tiny size
<h1 className="font-display text-[8px]">UNREADABLE ON MOBILE</h1>
```

## Section Responsive Patterns

### Hero Section

```tsx
<section className="min-h-screen flex items-center justify-center px-4">
  <div className="text-center">
    {/* Name: scales down on mobile */}
    <h1 className="font-display text-hero-display leading-relaxed">
      DEV_NAME
    </h1>
    {/* Subtitle */}
    <p className="font-body text-vt-lg md:text-vt-xl text-neon-green mt-4">
      {subtitle}
    </p>
    {/* Buttons: stack vertically on mobile */}
    <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
      <PixelButton variant="primary" size="md">VIEW PROJECTS</PixelButton>
      <PixelButton variant="secondary" size="md">CONTACT ME</PixelButton>
    </div>
  </div>
</section>
```

### Skills Grid

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
  {/* SkillBar label width adjusts */}
  {/* On mobile: label above bar instead of side-by-side */}
</div>
```

### Projects Grid

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
  {/* Cards stack on mobile */}
</div>
```

### Navigation

```tsx
{/* Desktop: horizontal nav links */}
<div className="hidden md:flex gap-8">
  {/* Nav items */}
</div>

{/* Mobile: hamburger menu */}
<button className="md:hidden">
  {/* Hamburger icon */}
</button>
```

## Touch Interactions

Hover effects don't work on touch devices. Adapt accordingly:

```css
/* Replace hover glow with tap state on touch devices */
@media (hover: none) {
  .neon-border-green {
    /* Remove hover glow, use active state instead */
    box-shadow: none;
  }
  .neon-border-green:active {
    box-shadow: var(--glow-green-sm), inset 0 0 5px rgba(0, 230, 153, 0.2);
  }
}

/* Ensure minimum tap target size (44x44px per WCAG) */
@layer utilities {
  .tap-target {
    min-width: 44px;
    min-height: 44px;
  }
}
```

```tsx
// ✅ Correct - adequate tap target
<button className="pixel-border px-8 py-3 tap-target">CLICK</button>

// ❌ Wrong - too small for touch
<button className="pixel-border px-2 py-1 text-pixel-xs">X</button>
```

## Mobile Animation Performance

### Matrix Rain

Reduce visual complexity on mobile:

```tsx
// In MatrixRain.client.tsx
useEffect(() => {
  const isMobile = window.innerWidth < 768;
  const fontSize = isMobile ? 16 : 14;
  const columns = Math.floor(canvas.width / fontSize);
  const renderColumns = isMobile ? Math.floor(columns / 2) : columns; // Half columns on mobile
  const fps = isMobile ? 20 : 30; // Lower FPS on mobile
  // ...
}, []);
```

### Disable Heavy Effects on Mobile

```tsx
// Conditionally disable particle effects
const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

{!isMobile && (
  <Suspense fallback={null}>
    <MouseParticles />
  </Suspense>
)}
```

### Use CSS-Only Fallbacks

```css
/* Disable 3D transforms on low-power devices */
@media (hover: none) and (pointer: coarse) {
  .tilt-3d {
    transform: none !important;
  }
}
```

## Pixel Border Scaling

Pixel borders use fixed pixel values that don't scale well:

```css
/* Standard pixel border */
.pixel-border {
  border: 2px solid var(--color-neon-green);
  box-shadow: 4px 4px 0 var(--color-neon-green);
}

/* Reduced on mobile */
@media (max-width: 640px) {
  .pixel-border {
    box-shadow: 2px 2px 0 var(--color-neon-green); /* Smaller offset */
  }
}
```

## Container and Max-Width

```css
/* Main content container */
.content-container {
  max-width: 72rem; /* 1152px */
  margin-inline: auto;
  padding-inline: 1rem; /* 16px on mobile */
}

@media (min-width: 768px) {
  .content-container {
    padding-inline: 2rem; /* 32px on tablet+ */
  }
}
```

## SkillBar on Mobile

On narrow screens, rearrange SkillBar from horizontal to stacked:

```tsx
<div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
  <span className="font-display text-pixel-xs w-full sm:w-32">REACT</span>
  <div className="flex-1 h-4 bg-bg-void border-2 border-neon-green">
    <div className="h-full" style={{ width: "95%" }} />
  </div>
  <span className="font-body text-vt-sm text-right sm:w-12">95%</span>
</div>
```

## Testing Responsive Design

1. Test at these widths: 375px (iPhone SE), 390px (iPhone 14), 768px (iPad), 1024px (laptop), 1440px (desktop)
2. Verify Press Start 2P is readable at every breakpoint
3. Verify all tap targets are at least 44x44px
4. Verify canvas animations don't cause jank on mobile (use Chrome DevTools Performance tab)
5. Test with `@media (hover: none)` to verify touch-safe interactions
6. Test with slow network (3G) - ensure fonts load with `display=swap` fallback

## See Also

- `typography.md` - Base type scale tokens that get scaled responsively
- `components.md` - Component responsive behavior
- `animations.md` - Animation performance guidelines
- `pixel-art-system.md` - How pixel borders adapt to different sizes
