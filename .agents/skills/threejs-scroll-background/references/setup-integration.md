---
title: Setup & Integration
description: Three.js setup with React Router v7 SSR, component architecture, BackgroundEngine class, and proper cleanup patterns
tags: [threejs, react-router, ssr, setup, architecture, cleanup, lazy-loading, canvas]
---

# Setup & Integration

## React Router v7 SSR Integration

Three.js accesses `window`, `document`, and WebGL APIs that don't exist on the server. Use these patterns to prevent SSR crashes.

### File Naming Convention

Use `.client.tsx` suffix — React Router's Vite plugin excludes these from server bundles:

```
app/components/ThreeBackground.client.tsx   ← Client-only component
```

### Lazy Loading in Layout

```tsx
// app/root.tsx (or app/routes/home.tsx)
import { lazy, Suspense } from "react";

const ThreeBackground = lazy(
  () => import("~/components/ThreeBackground.client")
);

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-bg-void text-text-primary">
        {/* Three.js background layer */}
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>

        {/* Content layer - sits above canvas */}
        <div className="relative z-1">
          {children}
        </div>

        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

### Canvas Positioning

The canvas is `position: fixed` covering the entire viewport, behind all content:

```tsx
// ThreeBackground.client.tsx
<canvas
  ref={canvasRef}
  className="fixed inset-0 w-full h-full"
  style={{ zIndex: 0 }}
  aria-hidden="true"
/>
```

Content sits above with `relative z-1`. See `design-harmony.md` for the full z-index strategy.

---

## Component Architecture

### Separation of Concerns

Three.js logic lives in **plain TypeScript classes** under `app/lib/three/`. The React component is a thin bridge:

```
app/
  components/
    ThreeBackground.client.tsx        # React bridge (lazy loaded)
  lib/
    three/
      BackgroundEngine.ts             # Main orchestrator
      ParticleField.ts                # Particle BufferGeometry + ShaderMaterial
      SceneStateManager.ts            # Scene morphing state machine
      ScrollController.ts             # Scroll normalization + smoothing
      MouseController.ts              # Mouse position tracking (desktop)
      InteractionEffects.ts           # Click burst + touch effects
      PerformanceTier.ts              # Device detection + quality config
      FPSMonitor.ts                   # Runtime quality adjustment
      scenes/
        HeroScene.ts                  # Hero particle distribution
        AboutScene.ts                 # Grid/constellation layout
        SkillsScene.ts                # Wireframe geometry layout
        ProjectsScene.ts              # Floating polyhedra layout
        ExperienceScene.ts            # Flowing lines layout
        ContactScene.ts               # Convergence layout
  hooks/
    usePrefersReducedMotion.ts        # From portfolio-design-system
```

**Why this separation?**
- Three.js classes are framework-agnostic and testable
- No React re-render overhead on the animation loop
- Clean lifecycle management (construct → start → dispose)

### ThreeBackground Component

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

    return () => {
      engine.dispose();
    };
  }, [reducedMotion]);

  // Skip rendering entirely for reduced motion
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
```

---

## BackgroundEngine Class

The main orchestrator that ties everything together:

```typescript
// app/lib/three/BackgroundEngine.ts
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ParticleField } from "./ParticleField";
import { SceneStateManager } from "./SceneStateManager";
import { ScrollController } from "./ScrollController";
import { MouseController } from "./MouseController";
import { InteractionEffects } from "./InteractionEffects";
import { detectPerformanceTier, type PerformanceTier } from "./PerformanceTier";
import { FPSMonitor } from "./FPSMonitor";

export class BackgroundEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private clock: THREE.Clock;

  private particles: ParticleField;
  private sceneManager: SceneStateManager;
  private scrollController: ScrollController;
  private mouseController: MouseController;
  private interactions: InteractionEffects;
  private fpsMonitor: FPSMonitor;
  private tier: PerformanceTier;

  private animationId: number = 0;
  private isDisposed: boolean = false;

  constructor(private canvas: HTMLCanvasElement) {
    // 1. Detect performance tier
    this.tier = detectPerformanceTier();

    // 2. Setup renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(this.tier.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x0a0a0a, 1); // --color-bg-void

    // 3. Setup camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 30);

    // 4. Setup scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.02);

    // 5. Setup clock
    this.clock = new THREE.Clock();

    // 6. Setup subsystems
    this.particles = new ParticleField(this.scene, this.tier);
    this.sceneManager = new SceneStateManager(this.tier);
    this.scrollController = new ScrollController();
    this.mouseController = new MouseController(this.tier.enableMouseTracking);
    this.interactions = new InteractionEffects(
      this.particles,
      this.camera,
      this.tier
    );
    this.fpsMonitor = new FPSMonitor();

    // 7. Setup post-processing (desktop only)
    if (this.tier.useBloom) {
      this.setupPostProcessing();
    }

    // 8. Bind events
    window.addEventListener("resize", this.onResize);
  }

  private setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.8, // strength — subtle, not overwhelming
      0.3, // radius
      0.9  // threshold — only brightest particles glow
    );
    this.composer.addPass(bloomPass);
  }

  start() {
    this.clock.start();
    this.animate();
  }

  private animate = () => {
    if (this.isDisposed) return;
    this.animationId = requestAnimationFrame(this.animate);

    const deltaTime = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Update scroll state
    this.scrollController.update(deltaTime);
    const progress = this.scrollController.getProgress();
    const velocity = this.scrollController.getVelocity();

    // 2. Update scene morphing based on scroll
    this.sceneManager.update(progress, this.particles, this.scene);

    // 3. Update particle animation (time-based drift + scroll-based morph)
    this.particles.update(elapsedTime, deltaTime, velocity);

    // 4. Update camera (mouse parallax + scene offset)
    this.updateCamera(elapsedTime);

    // 5. Update interaction effects
    this.interactions.update(deltaTime);

    // 6. Monitor FPS and downgrade if needed
    const fpsStatus = this.fpsMonitor.update(deltaTime);
    if (fpsStatus === "downgrade") {
      this.downgradeQuality();
    }

    // 7. Render
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  private updateCamera(elapsedTime: number) {
    const sceneOffset = this.sceneManager.getCurrentCameraOffset();
    const mouseOffset = this.mouseController.getNormalizedPosition();

    // Smooth camera movement
    const targetX = sceneOffset.x + mouseOffset.x * 2;
    const targetY = sceneOffset.y + mouseOffset.y * 1.5;
    const targetZ = 30 + sceneOffset.z + Math.sin(elapsedTime * 0.3) * 0.5;

    this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
    this.camera.position.z += (targetZ - this.camera.position.z) * 0.05;

    this.camera.lookAt(0, 0, 0);
  }

  private downgradeQuality() {
    // Progressive quality reduction
    if (this.composer) {
      this.composer = null; // Disable bloom
      return;
    }
    if (this.tier.pixelRatio > 1) {
      this.renderer.setPixelRatio(1);
      this.tier.pixelRatio = 1;
      return;
    }
    // Reduce particle count as last resort
    this.particles.reduceCount(0.6);
  }

  private onResize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);

    if (this.composer) {
      this.composer.setSize(width, height);
    }
  };

  dispose() {
    this.isDisposed = true;

    // 1. Stop animation loop
    cancelAnimationFrame(this.animationId);

    // 2. Remove event listeners
    window.removeEventListener("resize", this.onResize);
    this.scrollController.dispose();
    this.mouseController.dispose();
    this.interactions.dispose();

    // 3. Dispose Three.js resources
    this.particles.dispose();
    this.sceneManager.dispose(this.scene);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          (obj.material as THREE.Material).dispose();
        }
      }
    });

    // 4. Dispose renderer and composer
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
```

---

## Renderer Configuration

### Key Settings

```typescript
const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,           // Transparent background (blends with CSS bg)
  antialias: false,       // Disabled for performance (particles don't need it)
  powerPreference: "high-performance",
});

// Cap pixel ratio for mobile (never exceed 2)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier.pixelRatio));

// Match portfolio's --color-bg-void
renderer.setClearColor(0x0a0a0a, 1);
```

### Camera Setup

```typescript
const camera = new THREE.PerspectiveCamera(
  60,                                           // FOV
  window.innerWidth / window.innerHeight,       // Aspect
  0.1,                                          // Near plane
  1000                                          // Far plane
);
camera.position.set(0, 0, 30);
```

- No OrbitControls — camera is driven by scroll and mouse position
- Camera always looks at origin `(0, 0, 0)`
- Z position ~30 provides good particle spread visibility

### Fog

```typescript
scene.fog = new THREE.FogExp2(0x0a0a0a, 0.02);
```

Exponential fog matching background color helps:
- Fade distant particles naturally
- Create depth perception
- Prevent visual clutter at edges

---

## Hook Architecture

### usePrefersReducedMotion

Already defined in the `portfolio-design-system` skill. Reuse it:

```tsx
// app/hooks/usePrefersReducedMotion.ts
import { useState, useEffect } from "react";

export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mql.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  return prefersReduced;
}
```

---

## Vite Configuration

No changes needed to `vite.config.ts`. Three.js works out of the box with Vite:

```typescript
// vite.config.ts — no modifications required
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  // Three.js tree-shakes well with Vite's default settings
}));
```

### GLSL Shaders

Write shader strings as template literals inside TypeScript files (no separate `.glsl` files needed):

```typescript
const vertexShader = /* glsl */ `
  attribute float aSize;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
```

The `/* glsl */` comment enables syntax highlighting in VS Code with the "Comment Tagged Templates" extension.

---

## Dependencies

```bash
npm install three
npm install -D @types/three
```

All addon imports use the `three/addons/` path which ships with the `three` package:

```typescript
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
```

---

## See Also

- `performance-mobile.md` — Performance tier configuration
- `particle-system.md` — Particle field setup
- `design-harmony.md` — Z-index and color integration
- `portfolio-design-system/references/animations.md` — Existing SSR-safe animation patterns
