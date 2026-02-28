---
title: Performance & Mobile
description: 3-tier adaptive performance system, FPS monitoring with auto-downgrade, mobile-specific optimizations, and reduced motion fallback
tags: [performance, mobile, fps, optimization, tier, device-detection, bloom, shader]
---

# Performance & Mobile

The background runs universally on desktop and mobile. A 3-tier performance system detects device capability at initialization and adapts particle count, post-processing, and shader complexity. A runtime FPS monitor progressively downgrades quality if frame rate drops.

## Performance Tier Detection

```typescript
// app/lib/three/PerformanceTier.ts
export interface PerformanceTier {
  id: "high" | "standard" | "low";
  particleCount: number;
  useBloom: boolean;
  pixelRatio: number;
  enableMouseTracking: boolean;
  enableClickBurst: boolean;
  maxExtraObjects: number;
  shaderComplexity: "full" | "simplified";
}

const TIER_HIGH: PerformanceTier = {
  id: "high",
  particleCount: 2000,
  useBloom: true,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  enableMouseTracking: true,
  enableClickBurst: true,
  maxExtraObjects: 15,
  shaderComplexity: "full",
};

const TIER_STANDARD: PerformanceTier = {
  id: "standard",
  particleCount: 1200,
  useBloom: true,
  pixelRatio: Math.min(window.devicePixelRatio, 1.5),
  enableMouseTracking: true,
  enableClickBurst: true,
  maxExtraObjects: 8,
  shaderComplexity: "full",
};

const TIER_LOW: PerformanceTier = {
  id: "low",
  particleCount: 500,
  useBloom: false,
  pixelRatio: 1,
  enableMouseTracking: false,
  enableClickBurst: true,
  maxExtraObjects: 3,
  shaderComplexity: "simplified",
};

export function detectPerformanceTier(): PerformanceTier {
  const isMobile =
    /iPhone|iPad|Android/i.test(navigator.userAgent) ||
    window.innerWidth < 768 ||
    "ontouchstart" in window;

  const memory = (navigator as any).deviceMemory || 4;

  if (isMobile || memory < 4) {
    return { ...TIER_LOW };
  }

  if (memory < 8) {
    return { ...TIER_STANDARD };
  }

  return { ...TIER_HIGH };
}
```

### Tier Comparison

| Feature | High | Standard | Low |
|---------|------|----------|-----|
| Particle count | 2000 | 1200 | 500 |
| Pixel ratio | DPR (max 2) | DPR (max 1.5) | 1 |
| Post-processing | Bloom + FXAA | Bloom only | None |
| Mouse tracking | Yes | Yes | No |
| Click burst particles | 30 | 20 | 10 |
| Extra scene objects | Up to 15 | Up to 8 | Up to 3 |
| Shader complexity | Full glow | Full glow | Flat alpha |

---

## FPS Monitor

Runtime quality adjustment when frame rate drops:

```typescript
// app/lib/three/FPSMonitor.ts
export class FPSMonitor {
  private frames: number[] = [];
  private lastDowngrade: number = 0;
  private downgradeCount: number = 0;
  private readonly maxDowngrades = 4;

  update(deltaTime: number): "ok" | "downgrade" {
    const fps = 1 / Math.max(deltaTime, 0.001);
    this.frames.push(fps);

    // Keep a 60-frame rolling window
    if (this.frames.length > 60) {
      this.frames.shift();
    }

    // Need at least 30 frames of data
    if (this.frames.length < 30) return "ok";

    const avgFPS =
      this.frames.reduce((a, b) => a + b, 0) / this.frames.length;

    // Downgrade if sustained low FPS (cooldown: 5 seconds between downgrades)
    if (
      avgFPS < 30 &&
      Date.now() - this.lastDowngrade > 5000 &&
      this.downgradeCount < this.maxDowngrades
    ) {
      this.lastDowngrade = Date.now();
      this.downgradeCount++;
      this.frames.length = 0; // Reset after downgrade
      return "downgrade";
    }

    return "ok";
  }

  getAverageFPS(): number {
    if (this.frames.length === 0) return 60;
    return this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
  }
}
```

### Quality Downgrade Sequence

Applied in order when FPS drops below 30:

1. **Disable bloom** — Remove EffectComposer, render directly
2. **Reduce pixel ratio to 1** — Lower GPU fill rate
3. **Reduce particle count by 40%** — Fewer draw calls
4. **Remove extra objects** — Wireframes, lines, meshes
5. **Disable click burst** — Remove interaction overhead

```typescript
// In BackgroundEngine
private downgradeQuality() {
  // Step 1: Disable bloom
  if (this.composer) {
    this.composer.dispose();
    this.composer = null;
    return;
  }

  // Step 2: Reduce pixel ratio
  if (this.tier.pixelRatio > 1) {
    this.renderer.setPixelRatio(1);
    this.tier.pixelRatio = 1;
    return;
  }

  // Step 3: Reduce particles
  if (this.particles.getCount() > 300) {
    this.particles.reduceCount(0.6);
    return;
  }

  // Step 4: Remove extra objects
  this.sceneManager.removeExtraObjects(this.scene);
}
```

---

## Mobile-Specific Optimizations

### Renderer

```typescript
if (tier.id === "low") {
  renderer.setPixelRatio(1); // Always 1 on mobile
  // No EffectComposer, no bloom, no FXAA
}
```

### Simplified Fragment Shader

On mobile, skip the glow calculation for flat alpha rendering:

```glsl
// Full shader (desktop)
void main() {
  float dist = distance(gl_PointCoord, vec2(0.5));
  if (dist > 0.5) discard;
  float alpha = 1.0 - smoothstep(0.2, 0.5, dist);
  float glow = exp(-dist * 3.0) * uGlowIntensity;
  alpha = max(alpha, glow);
  gl_FragColor = vec4(vColor, alpha);
}

// Simplified shader (mobile)
void main() {
  float dist = distance(gl_PointCoord, vec2(0.5));
  if (dist > 0.5) discard;
  float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
  gl_FragColor = vec4(vColor, alpha * 0.8);
}
```

### Scroll Handler Throttle

```typescript
// On mobile, skip every other scroll event
private frameSkip = 0;
private onScroll = () => {
  if (this.tier.id === "low") {
    this.frameSkip++;
    if (this.frameSkip % 2 !== 0) return;
  }
  // ... process scroll
};
```

### CSS Performance Hints

```css
/* On the canvas element */
canvas {
  will-change: contents;
  contain: strict;
}
```

---

## Bloom Post-Processing (Desktop Only)

```typescript
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

function setupPostProcessing(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
): EffectComposer {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.8,  // strength — subtle glow, not overwhelming
    0.3,  // radius — tight bloom around particles
    0.9   // threshold — only brightest particles emit bloom
  );
  composer.addPass(bloomPass);

  return composer;
}
```

### Bloom Parameters per Scene

Different scenes can adjust bloom:

| Scene | Strength | Radius | Threshold |
|-------|----------|--------|-----------|
| Hero | 0.8 | 0.3 | 0.9 |
| About | 0.6 | 0.3 | 0.9 |
| Skills | 0.7 | 0.4 | 0.85 |
| Projects | 0.9 | 0.3 | 0.85 |
| Experience | 0.5 | 0.3 | 0.9 |
| Contact | 0.4 | 0.2 | 0.95 |

---

## Reduced Motion Fallback

When `prefers-reduced-motion: reduce` is active:

1. The `ThreeBackground` component returns `null` — no canvas rendered
2. The page falls back to solid `bg-bg-void` (#0A0A0A) background
3. All content remains fully visible and accessible

```tsx
// ThreeBackground.client.tsx
if (reducedMotion) return null;
```

This aligns with the pattern in `portfolio-design-system/references/accessibility.md`.

---

## Memory Management

### Particle Buffer Sizing

Pre-allocate typed arrays for the maximum particle count at init. When reducing count, update the `drawRange` instead of reallocating:

```typescript
// Pre-allocate for max tier count
const maxCount = 2000;
const positions = new Float32Array(maxCount * 3);
const colors = new Float32Array(maxCount * 3);
const sizes = new Float32Array(maxCount);

geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

// To reduce visible particles without reallocation:
geometry.setDrawRange(0, activeCount);
```

### Texture Memory

This system uses NO textures (particles are shader-rendered circles). This keeps VRAM usage minimal — ideal for mobile.

---

## See Also

- `setup-integration.md` — BackgroundEngine downgradeQuality() implementation
- `particle-system.md` — Particle count and buffer management
- `design-harmony.md` — Reduced motion fallback integration
