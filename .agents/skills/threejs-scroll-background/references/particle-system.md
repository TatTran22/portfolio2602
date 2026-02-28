---
title: Particle System
description: BufferGeometry particle field with custom ShaderMaterial, typed array management, color integration, and Brownian motion drift
tags: [particles, buffergeometry, shader, points, glsl, color, animation, drift]
---

# Particle System

The particle field is the visual backbone of the background. It uses `THREE.Points` with `BufferGeometry` and typed arrays for efficient GPU rendering of thousands of particles. A custom `ShaderMaterial` renders circular points with soft edges and neon glow.

## ParticleField Class

```typescript
// app/lib/three/ParticleField.ts
import * as THREE from "three";
import type { PerformanceTier } from "./PerformanceTier";

export class ParticleField {
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.ShaderMaterial;
  readonly points: THREE.Points;

  // Typed arrays for particle state
  private positions: Float32Array;
  private targetPositions: Float32Array;
  private colors: Float32Array;
  private targetColors: Float32Array;
  private sizes: Float32Array;
  private targetSizes: Float32Array;
  private velocities: Float32Array;
  private offsets: Float32Array; // Per-particle random offsets for drift

  private activeCount: number;
  private readonly maxCount: number;

  constructor(scene: THREE.Scene, tier: PerformanceTier) {
    this.maxCount = 2000; // Always allocate max, use drawRange to limit
    this.activeCount = tier.particleCount;

    // Initialize typed arrays
    this.positions = new Float32Array(this.maxCount * 3);
    this.targetPositions = new Float32Array(this.maxCount * 3);
    this.colors = new Float32Array(this.maxCount * 3);
    this.targetColors = new Float32Array(this.maxCount * 3);
    this.sizes = new Float32Array(this.maxCount);
    this.targetSizes = new Float32Array(this.maxCount);
    this.velocities = new Float32Array(this.maxCount * 3);
    this.offsets = new Float32Array(this.maxCount);

    // Random initial positions (sphere distribution)
    for (let i = 0; i < this.maxCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 15 * Math.cbrt(Math.random()); // Uniform sphere

      const i3 = i * 3;
      this.positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      this.positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      this.positions[i3 + 2] = r * Math.cos(phi);

      // Copy to targets
      this.targetPositions[i3] = this.positions[i3];
      this.targetPositions[i3 + 1] = this.positions[i3 + 1];
      this.targetPositions[i3 + 2] = this.positions[i3 + 2];

      // Neon green default color
      this.colors[i3] = 0; // R
      this.colors[i3 + 1] = 0.902; // G (230/255)
      this.colors[i3 + 2] = 0.6; // B (153/255)

      this.targetColors[i3] = this.colors[i3];
      this.targetColors[i3 + 1] = this.colors[i3 + 1];
      this.targetColors[i3 + 2] = this.colors[i3 + 2];

      this.sizes[i] = 2 + Math.random() * 4;
      this.targetSizes[i] = this.sizes[i];
      this.offsets[i] = Math.random() * Math.PI * 2;
    }

    // Setup BufferGeometry
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.positions, 3)
    );
    this.geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(this.colors, 3)
    );
    this.geometry.setAttribute(
      "aSize",
      new THREE.BufferAttribute(this.sizes, 1)
    );
    this.geometry.setDrawRange(0, this.activeCount);

    // Setup ShaderMaterial
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uGlowIntensity: { value: tier.shaderComplexity === "full" ? 1.0 : 0.7 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader:
        tier.shaderComplexity === "full"
          ? FRAGMENT_SHADER_FULL
          : FRAGMENT_SHADER_SIMPLE,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    // Create Points mesh
    this.points = new THREE.Points(this.geometry, this.material);
    scene.add(this.points);
  }

  getCount(): number {
    return this.activeCount;
  }

  /**
   * Set target positions for morphing. Particles will lerp toward these.
   */
  setTargetPositions(targets: Float32Array) {
    this.targetPositions.set(
      targets.subarray(0, Math.min(targets.length, this.maxCount * 3))
    );
  }

  /**
   * Set target colors for morphing.
   */
  setTargetColors(targets: Float32Array) {
    this.targetColors.set(
      targets.subarray(0, Math.min(targets.length, this.maxCount * 3))
    );
  }

  /**
   * Set target sizes for morphing.
   */
  setTargetSizes(targets: Float32Array) {
    this.targetSizes.set(
      targets.subarray(0, Math.min(targets.length, this.maxCount))
    );
  }

  /**
   * Interpolate between two position arrays based on morph factor.
   */
  setInterpolatedTargets(
    fromPos: Float32Array,
    toPos: Float32Array,
    factor: number
  ) {
    const count = this.activeCount * 3;
    for (let i = 0; i < count; i++) {
      this.targetPositions[i] = fromPos[i] + (toPos[i] - fromPos[i]) * factor;
    }
  }

  /**
   * Update particle positions each frame.
   * - Lerps toward target positions (scroll-driven)
   * - Adds Brownian motion drift (time-based, keeps particles alive when idle)
   * - Updates velocity-based trails
   */
  update(elapsedTime: number, deltaTime: number, scrollVelocity: number) {
    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    const colorAttr = this.geometry.attributes.color as THREE.BufferAttribute;
    const sizeAttr = this.geometry.attributes.aSize as THREE.BufferAttribute;

    const lerpSpeed = 0.02;
    const colorLerpSpeed = 0.03;
    const sizeLerpSpeed = 0.03;

    for (let i = 0; i < this.activeCount; i++) {
      const i3 = i * 3;
      const offset = this.offsets[i];

      // Lerp toward target position
      this.positions[i3] +=
        (this.targetPositions[i3] - this.positions[i3]) * lerpSpeed;
      this.positions[i3 + 1] +=
        (this.targetPositions[i3 + 1] - this.positions[i3 + 1]) * lerpSpeed;
      this.positions[i3 + 2] +=
        (this.targetPositions[i3 + 2] - this.positions[i3 + 2]) * lerpSpeed;

      // Add Brownian motion (time-based, always active)
      const driftAmplitude = 0.03;
      const driftFreq = 0.5 + offset * 0.3;
      this.positions[i3] +=
        Math.sin(elapsedTime * driftFreq + offset) * driftAmplitude;
      this.positions[i3 + 1] +=
        Math.cos(elapsedTime * driftFreq * 0.7 + offset * 2) * driftAmplitude;
      this.positions[i3 + 2] +=
        Math.sin(elapsedTime * driftFreq * 0.5 + offset * 3) *
        driftAmplitude *
        0.5;

      // Scroll velocity adds directional push
      if (Math.abs(scrollVelocity) > 0.001) {
        this.positions[i3 + 1] += scrollVelocity * 0.5; // Vertical push
      }

      // Lerp colors
      this.colors[i3] +=
        (this.targetColors[i3] - this.colors[i3]) * colorLerpSpeed;
      this.colors[i3 + 1] +=
        (this.targetColors[i3 + 1] - this.colors[i3 + 1]) * colorLerpSpeed;
      this.colors[i3 + 2] +=
        (this.targetColors[i3 + 2] - this.colors[i3 + 2]) * colorLerpSpeed;

      // Lerp sizes with pulsing
      const pulseScale = 1 + Math.sin(elapsedTime * 2 + offset) * 0.15;
      this.sizes[i] +=
        (this.targetSizes[i] * pulseScale - this.sizes[i]) * sizeLerpSpeed;
    }

    // Flag buffers for GPU upload
    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;

    // Update uniforms
    this.material.uniforms.uTime.value = elapsedTime;
  }

  /**
   * Reduce visible particle count (for performance downgrade).
   */
  reduceCount(factor: number) {
    this.activeCount = Math.max(
      100,
      Math.floor(this.activeCount * factor)
    );
    this.geometry.setDrawRange(0, this.activeCount);
  }

  /**
   * Apply a burst effect: push particles near a point outward.
   */
  applyBurst(worldPoint: THREE.Vector3, radius: number, force: number) {
    for (let i = 0; i < this.activeCount; i++) {
      const i3 = i * 3;
      const dx = this.positions[i3] - worldPoint.x;
      const dy = this.positions[i3 + 1] - worldPoint.y;
      const dz = this.positions[i3 + 2] - worldPoint.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < radius && dist > 0.01) {
        const pushForce = (1 - dist / radius) * force;
        this.velocities[i3] = (dx / dist) * pushForce;
        this.velocities[i3 + 1] = (dy / dist) * pushForce;
        this.velocities[i3 + 2] = (dz / dist) * pushForce;
      }
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
```

---

## Custom Shaders

### Vertex Shader

Handles per-particle sizing with distance attenuation:

```glsl
// Vertex Shader
attribute float aSize;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;

void main() {
  vColor = color; // vertexColors: true provides 'color' attribute
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

  // Size attenuation: larger when closer
  gl_PointSize = aSize * uPixelRatio * (300.0 / -mvPosition.z);

  // Clamp to prevent giant particles when very close
  gl_PointSize = clamp(gl_PointSize, 1.0, 64.0);

  gl_Position = projectionMatrix * mvPosition;
}
```

### Fragment Shader (Full — Desktop)

Renders circular particles with soft edges and additive glow:

```glsl
// Fragment Shader (Full quality)
varying vec3 vColor;
uniform float uGlowIntensity;

void main() {
  float dist = distance(gl_PointCoord, vec2(0.5));

  // Discard pixels outside the circle
  if (dist > 0.5) discard;

  // Soft edge with smooth falloff
  float alpha = 1.0 - smoothstep(0.2, 0.5, dist);

  // Additive glow halo
  float glow = exp(-dist * 3.0) * uGlowIntensity;
  alpha = max(alpha, glow * 0.5);

  gl_FragColor = vec4(vColor, alpha);
}
```

### Fragment Shader (Simplified — Mobile)

Skip the glow calculation for better mobile performance:

```glsl
// Fragment Shader (Simplified for mobile)
varying vec3 vColor;

void main() {
  float dist = distance(gl_PointCoord, vec2(0.5));
  if (dist > 0.5) discard;

  float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
  gl_FragColor = vec4(vColor, alpha * 0.8);
}
```

### Shader Strings in TypeScript

Write shaders as template literals (no `.glsl` files needed):

```typescript
const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;

  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (300.0 / -mvPosition.z);
    gl_PointSize = clamp(gl_PointSize, 1.0, 64.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER_FULL = /* glsl */ `
  varying vec3 vColor;
  uniform float uGlowIntensity;

  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = 1.0 - smoothstep(0.2, 0.5, dist);
    float glow = exp(-dist * 3.0) * uGlowIntensity;
    alpha = max(alpha, glow * 0.5);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const FRAGMENT_SHADER_SIMPLE = /* glsl */ `
  varying vec3 vColor;

  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
    gl_FragColor = vec4(vColor, alpha * 0.8);
  }
`;
```

---

## Material Configuration

Key material settings for the particle system:

```typescript
new THREE.ShaderMaterial({
  transparent: true,       // Required for alpha blending
  depthWrite: false,       // Particles don't occlude each other
  blending: THREE.AdditiveBlending, // Bright overlaps = brighter (neon effect)
  vertexColors: true,      // Per-particle colors from 'color' attribute
});
```

**Why AdditiveBlending?** Overlapping neon particles create brighter spots, matching the portfolio's neon aesthetic. This is critical for the glow-like look.

---

## Color Integration

Colors map directly to the portfolio design system tokens:

```typescript
// Design system colors as THREE.Color
const NEON_GREEN = new THREE.Color(0x00e699);   // --color-neon-green
const NEON_CYAN = new THREE.Color(0x00d4ff);    // --color-neon-cyan
const NEON_MAGENTA = new THREE.Color(0xff00ff); // --color-neon-magenta
const BG_VOID = new THREE.Color(0x0a0a0a);      // --color-bg-void
```

### Color Assignment Helper

```typescript
function setParticleColor(
  colors: Float32Array,
  index: number,
  color: THREE.Color
) {
  const i3 = index * 3;
  colors[i3] = color.r;
  colors[i3 + 1] = color.g;
  colors[i3 + 2] = color.b;
}

function setParticleColorLerp(
  colors: Float32Array,
  index: number,
  colorA: THREE.Color,
  colorB: THREE.Color,
  factor: number
) {
  const i3 = index * 3;
  colors[i3] = colorA.r + (colorB.r - colorA.r) * factor;
  colors[i3 + 1] = colorA.g + (colorB.g - colorA.g) * factor;
  colors[i3 + 2] = colorA.b + (colorB.b - colorA.b) * factor;
}
```

### Per-Scene Color Distribution

| Scene | Primary | Secondary | Distribution |
|-------|---------|-----------|-------------|
| Hero | Neon Green | Cyan | 90% green, 10% cyan |
| About | Green → Cyan | — | Gradient by position |
| Skills | Cyan | Green | 70% cyan, 30% green |
| Projects | Green + Cyan + Magenta | — | 40/30/30 mix |
| Experience | Green | Cyan | Gradient along curve |
| Contact | Green (dimming) | — | 100% green, fading alpha |

---

## Brownian Motion Drift

Particles are never perfectly still. Even when not scrolling, they drift gently:

```typescript
// Per-particle drift formula
const driftAmplitude = 0.03; // Small, subtle movement
const driftFreq = 0.5 + offset * 0.3; // Varied per particle

position.x += Math.sin(time * driftFreq + offset) * driftAmplitude;
position.y += Math.cos(time * driftFreq * 0.7 + offset * 2) * driftAmplitude;
position.z += Math.sin(time * driftFreq * 0.5 + offset * 3) * driftAmplitude * 0.5;
```

- `offset` is a random per-particle value (0 to 2PI) set at init
- Different frequencies on X/Y/Z prevent synchronized motion
- Z-axis drift is halved to maintain depth layering
- The result: organic, firefly-like floating

---

## Buffer Update Strategy

### Every Frame

- `position` attribute — always updated (drift + morph lerp)
- `color` attribute — updated during scene transitions
- `aSize` attribute — updated during scene transitions + pulse

### Optimization

Mark `needsUpdate = true` only for attributes that changed:

```typescript
// Always update position (drift is always active)
(this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

// Only update color/size during transitions
if (this.isTransitioning) {
  (this.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  (this.geometry.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
}
```

---

## See Also

- `scene-morphing.md` — How target positions/colors are generated per scene
- `performance-mobile.md` — Particle count tiers and buffer sizing
- `interaction-system.md` — Burst effect implementation
- `design-harmony.md` — Color token mapping
