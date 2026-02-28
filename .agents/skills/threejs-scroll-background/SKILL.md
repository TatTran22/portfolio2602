---
name: threejs-scroll-background
description: Three.js scroll-driven 3D particle background for the portfolio. Full-page particle field that morphs between section-specific scenes driven by scroll position with mouse/touch interactions. Use when building or modifying the portfolio 3D background, adjusting scroll-scene sync, tuning performance tiers, or adding new scene morph states.
license: MIT
---

# Three.js Scroll-Driven Background

A comprehensive guide for building a full-page Three.js particle background that spans the entire portfolio page. The background morphs between 6 distinct visual scenes as the user scrolls through sections (Hero, About, Skills, Projects, Experience, Contact). It supports full interactivity (scroll + mouse parallax + click/tap bursts) and runs universally on desktop and mobile with adaptive performance tiers.

## When to Apply

- Building or modifying the portfolio's 3D particle background
- Adding the `ThreeBackground.client.tsx` component to the root Layout
- Configuring scroll-to-scene synchronization ranges
- Tuning particle count, colors, or glow effects
- Adding a new scene morph state for a new portfolio section
- Debugging mobile performance or frame rate drops
- Adjusting mouse parallax sensitivity or click burst behavior
- Integrating the Three.js canvas with the portfolio design system z-index layers
- Setting up `three` and `@types/three` dependencies

## References

Load the relevant reference for detailed guidance:

| Reference                          | Use When                                                          |
| ---------------------------------- | ----------------------------------------------------------------- |
| `references/setup-integration.md`  | Setting up Three.js with React Router SSR, component architecture |
| `references/particle-system.md`    | Building the particle field, custom shaders, color system         |
| `references/scene-morphing.md`     | Defining scene states, morph transitions, extra objects           |
| `references/scroll-controller.md`  | Scroll normalization, smooth interpolation, section mapping       |
| `references/interaction-system.md` | Mouse parallax, click burst, touch interactions                   |
| `references/performance-mobile.md` | Performance tiers, FPS monitoring, mobile fallback, quality tuning|
| `references/design-harmony.md`     | Color mapping, z-index layers, section transparency, design fit   |

## Dependencies

```bash
npm install three
npm install -D @types/three
```

No additional Three.js ecosystem packages needed. All addon imports come from `three/addons/` which ships with the `three` package (EffectComposer, UnrealBloomPass, RenderPass, etc.).

## Critical Patterns

These are the 5 most important patterns. Load the relevant reference for full details.

### 1. SSR-Safe Three.js Initialization

Three.js is browser-only. Use `.client.tsx` suffix + lazy loading to prevent SSR errors:

```tsx
// app/components/ThreeBackground.client.tsx
import { useRef, useEffect } from "react";
import { usePrefersReducedMotion } from "~/hooks/usePrefersReducedMotion";
import { BackgroundEngine } from "~/lib/three/BackgroundEngine";

export default function ThreeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new BackgroundEngine(canvas);
    engine.start();

    return () => engine.dispose();
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  );
}

// In app/root.tsx or app/routes/home.tsx:
import { lazy, Suspense } from "react";
const ThreeBackground = lazy(() => import("~/components/ThreeBackground.client"));

// In Layout JSX:
<Suspense fallback={null}>
  <ThreeBackground />
</Suspense>
<div className="relative z-1">{children}</div>
```

```tsx
// ❌ Wrong - direct import causes SSR crash
import ThreeBackground from "~/components/ThreeBackground.client";
```

See `references/setup-integration.md` for full architecture.

### 2. Scroll Progress Normalization

All scene morphing is driven by a single normalized scroll value (0 to 1):

```typescript
// Raw capture
const scrollTop = window.scrollY;
const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
const targetProgress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

// Smooth interpolation (in animation loop)
const smoothing = 0.08;
this.progress += (this.targetProgress - this.progress) * smoothing;

// Velocity indicates direction: positive = scrolling down, negative = up
this.velocity = this.targetProgress - this.progress;
```

See `references/scroll-controller.md` for section mapping and bidirectional scroll.

### 3. Scene State Machine

Each portfolio section maps to a scene state. The scroll controller drives transitions:

```typescript
interface SceneState {
  id: string;
  scrollRange: [number, number]; // normalized 0-1
  generatePositions: (count: number) => Float32Array;
  generateColors: (count: number) => Float32Array;
  generateSizes: (count: number) => Float32Array;
  cameraOffset: THREE.Vector3;
  extraObjects?: THREE.Object3D[];
}

// 5% scroll overlap between adjacent scenes for smooth morphing
const morphFactor = smootherstep(
  clamp((progress - transitionStart) / 0.05, 0, 1)
);

// Interpolate particle positions
for (let i = 0; i < count * 3; i++) {
  positions[i] = lerp(currentPos[i], nextPos[i], morphFactor);
}
```

See `references/scene-morphing.md` for all 6 scene definitions.

### 4. Performance Tier Detection

Detect device capability at init, then adapt quality:

```typescript
function detectPerformanceTier(): PerformanceTier {
  const isMobile = window.innerWidth < 768 || "ontouchstart" in window;
  const memory = (navigator as any).deviceMemory || 4;

  if (isMobile || memory < 4) return TIER_LOW;    // 500 particles, no bloom
  if (memory < 8) return TIER_STANDARD;            // 1200 particles, bloom
  return TIER_HIGH;                                 // 2000 particles, bloom + FXAA
}
```

Runtime FPS monitoring downgrades quality if avgFPS drops below 30. See `references/performance-mobile.md`.

### 5. Proper Three.js Cleanup

Every `useEffect` that creates Three.js resources MUST clean up on unmount:

```typescript
dispose() {
  // 1. Stop animation loop
  cancelAnimationFrame(this.animationId);

  // 2. Remove event listeners
  window.removeEventListener("scroll", this.onScroll);
  window.removeEventListener("resize", this.onResize);
  window.removeEventListener("mousemove", this.onMouseMove);
  window.removeEventListener("click", this.onClick);

  // 3. Dispose Three.js resources
  this.particles.geometry.dispose();
  this.particles.material.dispose();
  this.scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });

  // 4. Dispose renderer and composer
  this.composer?.dispose();
  this.renderer.dispose();
}
```

See `references/setup-integration.md` for the full BackgroundEngine lifecycle.

## Further Documentation

- Three.js official docs: https://threejs.org/docs/
- Three.js examples: https://threejs.org/examples/
- See `portfolio-design-system` skill for color tokens, typography, layout sections, and accessibility patterns
