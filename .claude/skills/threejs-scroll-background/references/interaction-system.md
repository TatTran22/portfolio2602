---
title: Interaction System
description: Mouse parallax camera movement, click/tap burst effects, touch interactions, screen-to-world coordinate conversion
tags: [interaction, mouse, parallax, click, burst, touch, raycasting, pointer-events]
---

# Interaction System

The background supports full interactivity: mouse movement creates subtle parallax, clicks/taps create particle burst effects. All interactions are additive layers on top of the scroll-driven animation.

## Mouse Controller (Desktop)

Tracks normalized mouse position for camera parallax:

```typescript
// app/lib/three/MouseController.ts
import * as THREE from "three";

export class MouseController {
  private normalizedPosition = new THREE.Vector2(0, 0);
  private targetPosition = new THREE.Vector2(0, 0);
  private enabled: boolean;
  private smoothing = 0.05;

  constructor(enabled: boolean) {
    this.enabled = enabled;
    if (enabled) {
      window.addEventListener("mousemove", this.onMouseMove);
    }
  }

  private onMouseMove = (e: MouseEvent) => {
    // Normalize to -1 to 1 range
    this.targetPosition.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetPosition.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  /**
   * Returns smoothed normalized mouse position (-1 to 1 on each axis).
   * Call each frame for smooth movement.
   */
  getNormalizedPosition(): THREE.Vector2 {
    if (!this.enabled) return new THREE.Vector2(0, 0);

    // Smooth interpolation
    this.normalizedPosition.x +=
      (this.targetPosition.x - this.normalizedPosition.x) * this.smoothing;
    this.normalizedPosition.y +=
      (this.targetPosition.y - this.normalizedPosition.y) * this.smoothing;

    return this.normalizedPosition;
  }

  dispose() {
    if (this.enabled) {
      window.removeEventListener("mousemove", this.onMouseMove);
    }
  }
}
```

---

## Camera Parallax

In the `BackgroundEngine.updateCamera()` method, the mouse position offsets the camera:

```typescript
private updateCamera(elapsedTime: number) {
  const sceneOffset = this.sceneManager.getCurrentCameraOffset();
  const mouse = this.mouseController.getNormalizedPosition();

  // Mouse parallax: max 2 units horizontal, 1.5 vertical
  const targetX = sceneOffset.x + mouse.x * 2;
  const targetY = sceneOffset.y + mouse.y * 1.5;

  // Idle oscillation (time-based, keeps camera alive)
  const targetZ = 30 + sceneOffset.z + Math.sin(elapsedTime * 0.3) * 0.5;

  // Smooth camera movement toward target
  this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
  this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
  this.camera.position.z += (targetZ - this.camera.position.z) * 0.05;

  // Always look at origin
  this.camera.lookAt(0, 0, 0);
}
```

### Parallax Limits

| Axis | Max Offset | Purpose |
|------|-----------|---------|
| X | 2.0 units | Horizontal depth feel |
| Y | 1.5 units | Vertical depth feel |
| Z | 0.5 units (oscillation) | Breathing effect |

These are kept small so the background feels alive but doesn't distract from content.

---

## Interaction Effects

Handles click burst and touch effects:

```typescript
// app/lib/three/InteractionEffects.ts
import * as THREE from "three";
import type { ParticleField } from "./ParticleField";
import type { PerformanceTier } from "./PerformanceTier";

interface BurstEffect {
  position: THREE.Vector3;
  startTime: number;
  duration: number; // frames
  force: number;
  radius: number;
}

export class InteractionEffects {
  private particles: ParticleField;
  private camera: THREE.PerspectiveCamera;
  private activeEffects: BurstEffect[] = [];
  private burstParticleCount: number;

  constructor(
    particles: ParticleField,
    camera: THREE.PerspectiveCamera,
    tier: PerformanceTier
  ) {
    this.particles = particles;
    this.camera = camera;
    this.burstParticleCount = tier.id === "high" ? 30 : tier.id === "standard" ? 20 : 10;

    if (tier.enableClickBurst) {
      window.addEventListener("click", this.onClick);
      window.addEventListener("touchstart", this.onTouchStart, {
        passive: true,
      });
    }
  }

  private onClick = (e: MouseEvent) => {
    const worldPos = this.screenToWorld(e.clientX, e.clientY);
    this.createBurst(worldPos);
  };

  private onTouchStart = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
      this.createBurst(worldPos);
    }
  };

  /**
   * Convert screen coordinates to world space position on a plane
   * at z=0 facing the camera.
   */
  private screenToWorld(screenX: number, screenY: number): THREE.Vector3 {
    const ndc = new THREE.Vector3(
      (screenX / window.innerWidth) * 2 - 1,
      -(screenY / window.innerHeight) * 2 + 1,
      0.5 // Middle of near/far clip
    );

    ndc.unproject(this.camera);

    // Ray from camera through the NDC point
    const dir = ndc.sub(this.camera.position).normalize();

    // Intersect with z=0 plane
    const distance = -this.camera.position.z / dir.z;
    const worldPos = this.camera.position
      .clone()
      .add(dir.multiplyScalar(distance));

    return worldPos;
  }

  /**
   * Create a burst effect at a world position.
   * Pushes nearby particles outward from the burst center.
   */
  private createBurst(position: THREE.Vector3) {
    const effect: BurstEffect = {
      position,
      startTime: performance.now(),
      duration: 60, // ~1 second at 60fps
      force: 0.5,
      radius: 5,
    };
    this.activeEffects.push(effect);

    // Immediate particle push
    this.particles.applyBurst(position, effect.radius, effect.force);
  }

  /**
   * Update active effects. Call each frame.
   * Decays burst forces over time.
   */
  update(deltaTime: number) {
    // Remove expired effects
    const now = performance.now();
    this.activeEffects = this.activeEffects.filter((effect) => {
      const age = (now - effect.startTime) / 16.67; // Convert ms to frames
      return age < effect.duration;
    });
  }

  dispose() {
    window.removeEventListener("click", this.onClick);
    window.removeEventListener("touchstart", this.onTouchStart);
  }
}
```

---

## Screen to World Conversion

Converting click/tap screen coordinates to Three.js world space:

```
Screen (pixels)
    ↓ normalize to NDC (-1 to 1)
NDC (Normalized Device Coordinates)
    ↓ unproject through camera
World Space (Three.js units)
    ↓ intersect with z=0 plane
Burst Center Point
```

```typescript
// Step 1: Normalize screen coords to NDC
const ndcX = (screenX / window.innerWidth) * 2 - 1;
const ndcY = -(screenY / window.innerHeight) * 2 + 1;

// Step 2: Create ray from camera
const ndc = new THREE.Vector3(ndcX, ndcY, 0.5);
ndc.unproject(camera);
const direction = ndc.sub(camera.position).normalize();

// Step 3: Intersect with z=0 plane
const t = -camera.position.z / direction.z;
const worldPoint = camera.position.clone().add(direction.multiplyScalar(t));
```

---

## Burst Effect Behavior

When a burst fires:

1. **Immediate push**: All particles within `radius` units of the burst center get pushed outward
2. **Force decay**: Push force is proportional to `(1 - distance/radius)` — closer = stronger
3. **Velocity**: Push is added to particle velocity, which naturally decays via the lerp-toward-target system
4. **Recovery**: Particles gradually return to their target positions (the morph lerp pulls them back)

```typescript
// In ParticleField.applyBurst():
for (let i = 0; i < this.activeCount; i++) {
  const i3 = i * 3;
  const dx = this.positions[i3] - point.x;
  const dy = this.positions[i3 + 1] - point.y;
  const dz = this.positions[i3 + 2] - point.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (dist < radius && dist > 0.01) {
    const pushForce = (1 - dist / radius) * force;
    // Push away from burst center
    this.velocities[i3] = (dx / dist) * pushForce;
    this.velocities[i3 + 1] = (dy / dist) * pushForce;
    this.velocities[i3 + 2] = (dz / dist) * pushForce;
  }
}
```

The velocity is consumed in the particle update loop:
```typescript
// Apply velocity then decay
this.positions[i3] += this.velocities[i3];
this.velocities[i3] *= 0.95; // 5% decay per frame
```

---

## Pointer Events Strategy

The Three.js canvas MUST have `pointer-events: none` so all clicks pass through to HTML content:

```tsx
<canvas
  className="fixed inset-0 w-full h-full"
  style={{ zIndex: 0, pointerEvents: "none" }}
  aria-hidden="true"
/>
```

Click/touch events are captured on `window`, not on the canvas:

```typescript
// ✅ Correct — listen on window (passes through canvas)
window.addEventListener("click", this.onClick);

// ❌ Wrong — canvas has pointer-events: none, won't receive events
canvas.addEventListener("click", this.onClick);
```

This means:
- Users can click buttons, links, and form inputs normally
- The click handler fires on ALL clicks (including UI interactions)
- The burst effect triggers everywhere, which is intentional — it's a subtle background response

---

## Touch Interactions (Mobile)

On mobile (`tier.enableMouseTracking === false`):

- **No continuous mouse tracking** — saves CPU/battery
- **Touch burst on `touchstart`** — single burst per tap
- **No drag/trail effects** — too expensive on mobile
- **Reduced burst particle count** — 10 vs 30

```typescript
// Touch events use passive: true for scroll performance
window.addEventListener("touchstart", this.onTouchStart, { passive: true });
```

---

## Disabling Interactions

For reduced motion or extreme low performance:

```typescript
if (!tier.enableClickBurst) {
  // Don't bind any interaction events
  return;
}
```

When FPS monitor downgrades to minimum:
```typescript
// In BackgroundEngine.downgradeQuality():
this.interactions.dispose(); // Remove all interaction listeners
```

---

## See Also

- `particle-system.md` — `applyBurst()` implementation and velocity system
- `performance-mobile.md` — Tier-based interaction settings
- `scroll-controller.md` — Scroll interactions (separate from click/touch)
- `design-harmony.md` — Pointer events and z-index layering
