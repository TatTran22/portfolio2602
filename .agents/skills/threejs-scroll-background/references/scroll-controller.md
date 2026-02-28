---
title: Scroll Controller
description: Scroll progress normalization, smooth interpolation, bidirectional velocity, section mapping, and dual time-based/scroll-based animation layers
tags: [scroll, progress, interpolation, velocity, sections, passive, bidirectional]
---

# Scroll Controller

The scroll controller normalizes the browser scroll position into a 0-to-1 progress value that drives all scene morphing. It uses smooth interpolation for fluid transitions and provides velocity data for directional effects.

## ScrollController Class

```typescript
// app/lib/three/ScrollController.ts

export class ScrollController {
  private progress: number = 0;
  private targetProgress: number = 0;
  private velocity: number = 0;
  private smoothing: number = 0.08;

  constructor() {
    window.addEventListener("scroll", this.onScroll, { passive: true });
    // Set initial progress
    this.onScroll();
  }

  private onScroll = () => {
    const scrollTop = window.scrollY;
    const scrollHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    this.targetProgress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
  };

  /**
   * Call each frame in the animation loop.
   * Smoothly interpolates progress toward the target.
   */
  update(deltaTime: number) {
    // Smooth interpolation for fluid feel
    this.velocity = (this.targetProgress - this.progress) * this.smoothing;
    this.progress += this.velocity;

    // Clamp to valid range
    this.progress = Math.max(0, Math.min(1, this.progress));
  }

  /**
   * Normalized scroll progress (0 at top, 1 at bottom).
   */
  getProgress(): number {
    return this.progress;
  }

  /**
   * Scroll velocity. Positive = scrolling down, negative = scrolling up.
   * Magnitude indicates scroll speed.
   */
  getVelocity(): number {
    return this.velocity;
  }

  /**
   * Raw target (unsmoothed) progress.
   */
  getTargetProgress(): number {
    return this.targetProgress;
  }

  dispose() {
    window.removeEventListener("scroll", this.onScroll);
  }
}
```

---

## Smoothing Explained

The dual-layer system creates a buttery feel:

### Layer 1: Raw Capture

On every `scroll` event (passive, no jank):

```
targetProgress = scrollY / (scrollHeight - innerHeight)
```

This updates immediately but can jump.

### Layer 2: Smooth Interpolation

Each animation frame (60fps):

```
velocity = (targetProgress - progress) * 0.08
progress += velocity
```

The `0.08` smoothing factor creates ~12 frame lag, which feels responsive but fluid. Adjust this value:

| Smoothing | Feel | Lag |
|-----------|------|-----|
| 0.15 | Snappy | ~6 frames |
| 0.08 | Balanced (default) | ~12 frames |
| 0.04 | Floaty/cinematic | ~25 frames |

---

## Bidirectional Scroll

The `velocity` value naturally handles direction:

```typescript
const velocity = scrollController.getVelocity();

if (velocity > 0.001) {
  // Scrolling DOWN — particles drift upward (opposing motion)
}
if (velocity < -0.001) {
  // Scrolling UP — particles drift downward
}
if (Math.abs(velocity) < 0.001) {
  // Idle — no scroll-driven effects, only time-based drift
}
```

### Directional Particle Push

In the particle update loop:

```typescript
if (Math.abs(scrollVelocity) > 0.001) {
  // Push particles in opposite direction of scroll for parallax feel
  positions[i3 + 1] += scrollVelocity * 0.5;
}
```

---

## Section Mapping

The scroll range maps to portfolio sections. These are the default static ranges:

```typescript
// app/lib/three/ScrollController.ts (or SceneStateManager.ts)

export interface SectionRange {
  id: string;
  start: number; // scroll progress 0-1
  end: number;
}

export const SECTION_RANGES: SectionRange[] = [
  { id: "hero", start: 0.0, end: 0.15 },
  { id: "about", start: 0.15, end: 0.3 },
  { id: "skills", start: 0.3, end: 0.5 },
  { id: "projects", start: 0.5, end: 0.7 },
  { id: "experience", start: 0.7, end: 0.85 },
  { id: "contact", start: 0.85, end: 1.0 },
];

export function getSectionForProgress(
  progress: number
): SectionRange {
  for (const section of SECTION_RANGES) {
    if (progress >= section.start && progress < section.end) {
      return section;
    }
  }
  return SECTION_RANGES[SECTION_RANGES.length - 1];
}

/**
 * Get the normalized position within a section (0 at section start, 1 at section end).
 */
export function getSectionLocalProgress(
  progress: number,
  section: SectionRange
): number {
  const range = section.end - section.start;
  return Math.max(0, Math.min(1, (progress - section.start) / range));
}
```

### Dynamic Section Ranges (Advanced)

For accurate mapping when section heights vary, calculate ranges from DOM elements:

```typescript
function calculateDynamicRanges(): SectionRange[] {
  const sections = document.querySelectorAll("[data-section]");
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;

  return Array.from(sections).map((el) => {
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    return {
      id: el.getAttribute("data-section")!,
      start: top / scrollHeight,
      end: (top + rect.height) / scrollHeight,
    };
  });
}
```

Requires HTML sections to have `data-section` attributes:
```tsx
<section data-section="hero" className="min-h-screen">...</section>
<section data-section="about">...</section>
```

Recalculate on `ResizeObserver` callback for responsive layouts.

---

## Dual Animation Layers

### Scroll-Driven (progress-based)

These respond ONLY to scroll position:
- Scene state selection and morphing
- Target positions/colors for particles
- Camera scene offset
- Bloom parameter changes
- Extra object fade in/out

### Time-Driven (clock-based)

These run continuously, even when not scrolling:
- Particle Brownian motion drift
- Size pulsing animation
- Camera idle oscillation
- Interaction effect decay (click burst fading)

This separation ensures the background feels alive at rest while still responding to scroll.

```typescript
// In the animation loop:
const elapsedTime = clock.getElapsedTime(); // Time-based
const progress = scrollController.getProgress(); // Scroll-based

// Scene morphing uses scroll
sceneManager.update(progress, particles, scene);

// Particle drift uses time
particles.update(elapsedTime, deltaTime, velocity);
```

---

## Scroll Event Best Practices

### Passive Listener

Always use `{ passive: true }`:

```typescript
window.addEventListener("scroll", this.onScroll, { passive: true });
```

This tells the browser the handler won't call `preventDefault()`, enabling smooth scrolling optimization.

### No requestAnimationFrame in Scroll Handler

The scroll handler only stores `targetProgress`. All computation happens in the animation loop. This prevents double-rendering and keeps scroll handlers ultra-fast:

```typescript
// ✅ Correct — scroll handler does minimum work
private onScroll = () => {
  this.targetProgress = window.scrollY /
    (document.documentElement.scrollHeight - window.innerHeight);
};

// ❌ Wrong — heavy computation in scroll handler
private onScroll = () => {
  this.updateParticles(); // DON'T do this here
  this.morphScene();      // DON'T do this here
};
```

### Mobile Throttle

On low-tier devices, skip every other scroll event:

```typescript
private frameCount = 0;
private onScroll = () => {
  if (this.tier === "low") {
    this.frameCount++;
    if (this.frameCount % 2 !== 0) return;
  }
  this.targetProgress = /* ... */;
};
```

---

## Math Utilities

### Clamp

```typescript
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
```

### Lerp (Linear Interpolation)

```typescript
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
```

### Smootherstep (Ken Perlin's improved smoothstep)

Used for eased scene transitions:

```typescript
function smootherstep(t: number): number {
  t = clamp(t, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}
```

---

## See Also

- `scene-morphing.md` — How scroll progress maps to scene states and morph transitions
- `particle-system.md` — How particles consume scroll velocity
- `interaction-system.md` — Interaction effects that run time-based alongside scroll
- `performance-mobile.md` — Mobile scroll throttling
