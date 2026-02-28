---
title: Scene Morphing
description: 6 scene states with position/color generators, morph transitions between scenes, extra objects management (wireframes, lines, meshes)
tags: [scene, morphing, transition, state-machine, wireframe, geometry, lerp, easing]
---

# Scene Morphing

The background morphs between 6 distinct visual scenes as the user scrolls through portfolio sections. Each scene defines target positions, colors, sizes, camera offsets, and optional extra 3D objects (wireframes, lines). The morph system smoothly interpolates all these properties during transitions.

## SceneState Interface

```typescript
// app/lib/three/SceneStateManager.ts
import * as THREE from "three";

export interface SceneState {
  id: string;
  scrollRange: [number, number]; // [start, end] as 0-1 progress
  generatePositions: (count: number) => Float32Array;
  generateColors: (count: number) => Float32Array;
  generateSizes: (count: number) => Float32Array;
  cameraOffset: THREE.Vector3;
  fogDensity: number;
  extraObjects: THREE.Object3D[];
}
```

---

## 6 Scene Definitions

### Scene 1: Hero (0.00 – 0.15) — Dense Particle Field

Particles fill a sphere volume. High energy, dense, neon green dominant.

```typescript
// app/lib/three/scenes/HeroScene.ts
import * as THREE from "three";
import type { SceneState } from "../SceneStateManager";

const NEON_GREEN = new THREE.Color(0x00e699);
const NEON_CYAN = new THREE.Color(0x00d4ff);

export function createHeroScene(): SceneState {
  return {
    id: "hero",
    scrollRange: [0.0, 0.15],
    generatePositions(count: number): Float32Array {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 15 * Math.cbrt(Math.random()); // Uniform sphere volume
        const i3 = i * 3;
        positions[i3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = r * Math.cos(phi);
      }
      return positions;
    },
    generateColors(count: number): Float32Array {
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        // 90% neon green, 10% cyan
        const color = Math.random() < 0.9 ? NEON_GREEN : NEON_CYAN;
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      }
      return colors;
    },
    generateSizes(count: number): Float32Array {
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        sizes[i] = 2 + Math.random() * 4; // 2-6px, varied
      }
      return sizes;
    },
    cameraOffset: new THREE.Vector3(0, 0, 0),
    fogDensity: 0.02,
    extraObjects: [],
  };
}
```

### Scene 2: About (0.15 – 0.30) — Grid Constellation

Particles organize into a 2D grid with connecting lines between nearby particles.

```typescript
// app/lib/three/scenes/AboutScene.ts
import * as THREE from "three";
import type { SceneState } from "../SceneStateManager";

const NEON_GREEN = new THREE.Color(0x00e699);
const NEON_CYAN = new THREE.Color(0x00d4ff);

export function createAboutScene(maxExtraObjects: number): SceneState {
  // Pre-create constellation line segments
  const lineGeometry = new THREE.BufferGeometry();
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x00e699,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
  });

  return {
    id: "about",
    scrollRange: [0.15, 0.3],
    generatePositions(count: number): Float32Array {
      const positions = new Float32Array(count * 3);
      const gridSize = Math.ceil(Math.sqrt(count));
      const spacing = 24 / gridSize;

      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / gridSize);
        const col = i % gridSize;
        const i3 = i * 3;

        // Grid positions with slight randomness
        positions[i3] = (col - gridSize / 2) * spacing + (Math.random() - 0.5) * 0.5;
        positions[i3 + 1] = (row - gridSize / 2) * spacing + (Math.random() - 0.5) * 0.5;
        positions[i3 + 2] = (Math.random() - 0.5) * 2; // Slight depth
      }

      // Update constellation lines based on grid positions
      updateConstellationLines(lineGeometry, positions, count, 2.5);

      return positions;
    },
    generateColors(count: number): Float32Array {
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const t = i / count; // Gradient from green to cyan
        colors[i3] = NEON_GREEN.r + (NEON_CYAN.r - NEON_GREEN.r) * t;
        colors[i3 + 1] = NEON_GREEN.g + (NEON_CYAN.g - NEON_GREEN.g) * t;
        colors[i3 + 2] = NEON_GREEN.b + (NEON_CYAN.b - NEON_GREEN.b) * t;
      }
      return colors;
    },
    generateSizes(count: number): Float32Array {
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        sizes[i] = 3; // Uniform node-like size
      }
      return sizes;
    },
    cameraOffset: new THREE.Vector3(0, 0, 3), // Pull back slightly
    fogDensity: 0.015,
    extraObjects:
      maxExtraObjects > 0
        ? [new THREE.LineSegments(lineGeometry, lineMaterial)]
        : [],
  };
}

function updateConstellationLines(
  geometry: THREE.BufferGeometry,
  positions: Float32Array,
  count: number,
  maxDistance: number
) {
  const linePositions: number[] = [];
  const sampleCount = Math.min(count, 200); // Limit for performance

  for (let i = 0; i < sampleCount; i++) {
    for (let j = i + 1; j < sampleCount; j++) {
      const i3 = i * 3;
      const j3 = j * 3;
      const dx = positions[i3] - positions[j3];
      const dy = positions[i3 + 1] - positions[j3 + 1];
      const dz = positions[i3 + 2] - positions[j3 + 2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < maxDistance) {
        linePositions.push(
          positions[i3], positions[i3 + 1], positions[i3 + 2],
          positions[j3], positions[j3 + 1], positions[j3 + 2]
        );
      }
    }
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(linePositions, 3)
  );
}
```

### Scene 3: Skills (0.30 – 0.50) — Wireframe Geometry

Particles map to vertices of rotating icosahedron and octahedron. Wireframe edges visible.

```typescript
// app/lib/three/scenes/SkillsScene.ts
import * as THREE from "three";
import type { SceneState } from "../SceneStateManager";

const NEON_CYAN = new THREE.Color(0x00d4ff);
const NEON_GREEN = new THREE.Color(0x00e699);

export function createSkillsScene(maxExtraObjects: number): SceneState {
  // Create wireframe objects
  const extraObjects: THREE.Object3D[] = [];

  if (maxExtraObjects > 0) {
    const icoGeo = new THREE.IcosahedronGeometry(8, 1);
    const icoEdges = new THREE.EdgesGeometry(icoGeo);
    const icoLine = new THREE.LineSegments(
      icoEdges,
      new THREE.LineBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      })
    );
    extraObjects.push(icoLine);
    icoGeo.dispose();

    if (maxExtraObjects > 3) {
      const octGeo = new THREE.OctahedronGeometry(5, 0);
      const octEdges = new THREE.EdgesGeometry(octGeo);
      const octLine = new THREE.LineSegments(
        octEdges,
        new THREE.LineBasicMaterial({
          color: 0x00e699,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
        })
      );
      octLine.position.set(6, -3, -2);
      extraObjects.push(octLine);
      octGeo.dispose();
    }
  }

  return {
    id: "skills",
    scrollRange: [0.3, 0.5],
    generatePositions(count: number): Float32Array {
      const positions = new Float32Array(count * 3);
      // Distribute particles on icosahedron surface
      const icoGeo = new THREE.IcosahedronGeometry(8, 2);
      const vertices = icoGeo.attributes.position;
      const vertCount = vertices.count;

      for (let i = 0; i < count; i++) {
        const vi = i % vertCount;
        const i3 = i * 3;
        positions[i3] = vertices.getX(vi) + (Math.random() - 0.5) * 1.5;
        positions[i3 + 1] = vertices.getY(vi) + (Math.random() - 0.5) * 1.5;
        positions[i3 + 2] = vertices.getZ(vi) + (Math.random() - 0.5) * 1.5;
      }

      icoGeo.dispose();
      return positions;
    },
    generateColors(count: number): Float32Array {
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const color = Math.random() < 0.7 ? NEON_CYAN : NEON_GREEN;
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      }
      return colors;
    },
    generateSizes(count: number): Float32Array {
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        sizes[i] = 2 + Math.random() * 2;
      }
      return sizes;
    },
    cameraOffset: new THREE.Vector3(2, 1, 2),
    fogDensity: 0.018,
    extraObjects,
  };
}
```

### Scene 4: Projects (0.50 – 0.70) — Floating Polyhedra

Particles cluster around floating cubes and dodecahedra. Multi-color with magenta accent.

```typescript
// app/lib/three/scenes/ProjectsScene.ts
import * as THREE from "three";
import type { SceneState } from "../SceneStateManager";

const NEON_GREEN = new THREE.Color(0x00e699);
const NEON_CYAN = new THREE.Color(0x00d4ff);
const NEON_MAGENTA = new THREE.Color(0xff00ff);

export function createProjectsScene(maxExtraObjects: number): SceneState {
  const extraObjects: THREE.Object3D[] = [];
  const shapeCenters: THREE.Vector3[] = [
    new THREE.Vector3(-6, 3, -2),
    new THREE.Vector3(5, -2, 1),
    new THREE.Vector3(0, 5, -4),
    new THREE.Vector3(-3, -4, 3),
    new THREE.Vector3(7, 4, -1),
  ];

  if (maxExtraObjects > 0) {
    const wireframeMat = new THREE.MeshBasicMaterial({
      wireframe: true,
      color: 0x00e699,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });

    const shapes = [
      new THREE.BoxGeometry(3, 3, 3),
      new THREE.DodecahedronGeometry(2, 0),
      new THREE.TetrahedronGeometry(2.5, 0),
    ];

    for (let i = 0; i < Math.min(maxExtraObjects, shapeCenters.length); i++) {
      const mesh = new THREE.Mesh(
        shapes[i % shapes.length],
        wireframeMat.clone()
      );
      mesh.position.copy(shapeCenters[i]);
      extraObjects.push(mesh);
    }

    shapes.forEach((g) => g.dispose());
  }

  return {
    id: "projects",
    scrollRange: [0.5, 0.7],
    generatePositions(count: number): Float32Array {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const center = shapeCenters[i % shapeCenters.length];
        const i3 = i * 3;
        // Cluster around shape centers with spread
        positions[i3] = center.x + (Math.random() - 0.5) * 6;
        positions[i3 + 1] = center.y + (Math.random() - 0.5) * 6;
        positions[i3 + 2] = center.z + (Math.random() - 0.5) * 6;
      }
      return positions;
    },
    generateColors(count: number): Float32Array {
      const colors = new Float32Array(count * 3);
      const palette = [NEON_GREEN, NEON_CYAN, NEON_MAGENTA];
      const weights = [0.4, 0.3, 0.3];

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const r = Math.random();
        const color =
          r < weights[0]
            ? palette[0]
            : r < weights[0] + weights[1]
              ? palette[1]
              : palette[2];
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      }
      return colors;
    },
    generateSizes(count: number): Float32Array {
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        sizes[i] = 3 + Math.random() * 2;
      }
      return sizes;
    },
    cameraOffset: new THREE.Vector3(-1, 0.5, 1),
    fogDensity: 0.015,
    extraObjects,
  };
}
```

### Scene 5: Experience (0.70 – 0.85) — Flowing Lines/Paths

Particles distribute along spline curves, creating a timeline-like flow.

```typescript
// app/lib/three/scenes/ExperienceScene.ts
import * as THREE from "three";
import type { SceneState } from "../SceneStateManager";

const NEON_GREEN = new THREE.Color(0x00e699);
const NEON_CYAN = new THREE.Color(0x00d4ff);

export function createExperienceScene(maxExtraObjects: number): SceneState {
  // Define flowing curves
  const curves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-15, 5, 0),
      new THREE.Vector3(-5, 3, 2),
      new THREE.Vector3(5, -1, -1),
      new THREE.Vector3(15, -3, 1),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12, -2, 3),
      new THREE.Vector3(-2, 0, -2),
      new THREE.Vector3(8, 2, 1),
      new THREE.Vector3(14, 4, -2),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-10, 8, -3),
      new THREE.Vector3(0, 6, 2),
      new THREE.Vector3(10, 7, -1),
      new THREE.Vector3(16, 5, 3),
    ]),
  ];

  const extraObjects: THREE.Object3D[] = [];

  if (maxExtraObjects > 0) {
    curves.forEach((curve, idx) => {
      if (idx >= maxExtraObjects) return;
      const points = curve.getPoints(50);
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({
          color: idx === 0 ? 0x00e699 : 0x00d4ff,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
        })
      );
      extraObjects.push(line);
    });
  }

  return {
    id: "experience",
    scrollRange: [0.7, 0.85],
    generatePositions(count: number): Float32Array {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const curve = curves[i % curves.length];
        const t = Math.random(); // Random position along curve
        const point = curve.getPoint(t);
        const i3 = i * 3;

        // Spread around the curve
        positions[i3] = point.x + (Math.random() - 0.5) * 2;
        positions[i3 + 1] = point.y + (Math.random() - 0.5) * 2;
        positions[i3 + 2] = point.z + (Math.random() - 0.5) * 2;
      }
      return positions;
    },
    generateColors(count: number): Float32Array {
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        // Gradient along curve parameter
        const t = (i % 100) / 100;
        colors[i3] = NEON_GREEN.r + (NEON_CYAN.r - NEON_GREEN.r) * t;
        colors[i3 + 1] = NEON_GREEN.g + (NEON_CYAN.g - NEON_GREEN.g) * t;
        colors[i3 + 2] = NEON_GREEN.b + (NEON_CYAN.b - NEON_GREEN.b) * t;
      }
      return colors;
    },
    generateSizes(count: number): Float32Array {
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        sizes[i] = 2 + Math.random();
      }
      return sizes;
    },
    cameraOffset: new THREE.Vector3(0, 0, 5), // Pull back to see curves
    fogDensity: 0.012,
    extraObjects,
  };
}
```

### Scene 6: Contact (0.85 – 1.00) — Convergence

All particles converge toward center. Colors dim and fade. Minimal, focused.

```typescript
// app/lib/three/scenes/ContactScene.ts
import * as THREE from "three";
import type { SceneState } from "../SceneStateManager";

const NEON_GREEN = new THREE.Color(0x00e699);
const DIM_GREEN = new THREE.Color(0x005533);

export function createContactScene(): SceneState {
  return {
    id: "contact",
    scrollRange: [0.85, 1.0],
    generatePositions(count: number): Float32Array {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        // Tight cluster around origin
        positions[i3] = (Math.random() - 0.5) * 4;
        positions[i3 + 1] = (Math.random() - 0.5) * 4;
        positions[i3 + 2] = (Math.random() - 0.5) * 4;
      }
      return positions;
    },
    generateColors(count: number): Float32Array {
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        // Dimmed green
        const t = Math.random() * 0.5; // 0 to 0.5 blend
        colors[i3] = NEON_GREEN.r + (DIM_GREEN.r - NEON_GREEN.r) * t;
        colors[i3 + 1] = NEON_GREEN.g + (DIM_GREEN.g - NEON_GREEN.g) * t;
        colors[i3 + 2] = NEON_GREEN.b + (DIM_GREEN.b - NEON_GREEN.b) * t;
      }
      return colors;
    },
    generateSizes(count: number): Float32Array {
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        sizes[i] = 1 + Math.random(); // Small, 1-2px
      }
      return sizes;
    },
    cameraOffset: new THREE.Vector3(0, 0, -2), // Zoom in slightly
    fogDensity: 0.03,
    extraObjects: [],
  };
}
```

---

## SceneStateManager

Orchestrates scene transitions:

```typescript
// app/lib/three/SceneStateManager.ts
import * as THREE from "three";
import type { PerformanceTier } from "./PerformanceTier";
import type { ParticleField } from "./ParticleField";
import { createHeroScene } from "./scenes/HeroScene";
import { createAboutScene } from "./scenes/AboutScene";
import { createSkillsScene } from "./scenes/SkillsScene";
import { createProjectsScene } from "./scenes/ProjectsScene";
import { createExperienceScene } from "./scenes/ExperienceScene";
import { createContactScene } from "./scenes/ContactScene";

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smootherstep(t: number): number {
  t = clamp(t, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export class SceneStateManager {
  private scenes: SceneState[];
  private currentIndex: number = 0;
  private morphFactor: number = 0;

  // Cached position arrays per scene (generated once)
  private cachedPositions: Map<string, Float32Array> = new Map();
  private cachedColors: Map<string, Float32Array> = new Map();
  private cachedSizes: Map<string, Float32Array> = new Map();

  // Currently visible extra objects in the scene
  private activeExtras: THREE.Object3D[] = [];

  constructor(tier: PerformanceTier) {
    const maxExtras = tier.maxExtraObjects;
    this.scenes = [
      createHeroScene(),
      createAboutScene(maxExtras),
      createSkillsScene(maxExtras),
      createProjectsScene(maxExtras),
      createExperienceScene(maxExtras),
      createContactScene(),
    ];
  }

  /**
   * Update scene state based on scroll progress.
   * Generates/caches target positions and applies them to particles.
   */
  update(
    progress: number,
    particles: ParticleField,
    scene: THREE.Scene
  ) {
    const count = particles.getCount();

    // Find current scene index
    let idx = this.scenes.findIndex(
      (s) => progress >= s.scrollRange[0] && progress < s.scrollRange[1]
    );
    if (idx === -1) idx = this.scenes.length - 1;

    const current = this.scenes[idx];
    const transitionSize = 0.05;
    const transitionStart = current.scrollRange[1] - transitionSize;

    // Check if in transition zone
    if (progress > transitionStart && idx < this.scenes.length - 1) {
      const next = this.scenes[idx + 1];
      this.morphFactor = smootherstep(
        clamp((progress - transitionStart) / transitionSize, 0, 1)
      );

      // Get/cache positions for both scenes
      const currentPos = this.getCachedPositions(current, count);
      const nextPos = this.getCachedPositions(next, count);

      particles.setInterpolatedTargets(currentPos, nextPos, this.morphFactor);

      // Lerp colors
      const currentColors = this.getCachedColors(current, count);
      const nextColors = this.getCachedColors(next, count);
      const lerpedColors = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) {
        lerpedColors[i] =
          currentColors[i] + (nextColors[i] - currentColors[i]) * this.morphFactor;
      }
      particles.setTargetColors(lerpedColors);

      // Lerp sizes
      const currentSizes = this.getCachedSizes(current, count);
      const nextSizes = this.getCachedSizes(next, count);
      const lerpedSizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        lerpedSizes[i] =
          currentSizes[i] + (nextSizes[i] - currentSizes[i]) * this.morphFactor;
      }
      particles.setTargetSizes(lerpedSizes);

      // Fade extra objects
      this.updateExtraObjects(scene, current, next, this.morphFactor);

      if (idx !== this.currentIndex) {
        this.currentIndex = idx;
      }
    } else {
      this.morphFactor = 0;

      // Fully in one scene
      particles.setTargetPositions(this.getCachedPositions(current, count));
      particles.setTargetColors(this.getCachedColors(current, count));
      particles.setTargetSizes(this.getCachedSizes(current, count));

      // Show only current scene's extra objects
      this.showExtraObjects(scene, current);

      this.currentIndex = idx;
    }

    // Update fog
    const fogDensity = this.morphFactor > 0 && idx < this.scenes.length - 1
      ? current.fogDensity + (this.scenes[idx + 1].fogDensity - current.fogDensity) * this.morphFactor
      : current.fogDensity;
    (scene.fog as THREE.FogExp2).density = fogDensity;
  }

  getCurrentCameraOffset(): THREE.Vector3 {
    const current = this.scenes[this.currentIndex];
    if (this.morphFactor > 0 && this.currentIndex < this.scenes.length - 1) {
      const next = this.scenes[this.currentIndex + 1];
      return new THREE.Vector3().lerpVectors(
        current.cameraOffset,
        next.cameraOffset,
        this.morphFactor
      );
    }
    return current.cameraOffset;
  }

  private getCachedPositions(state: SceneState, count: number): Float32Array {
    if (!this.cachedPositions.has(state.id)) {
      this.cachedPositions.set(state.id, state.generatePositions(count));
    }
    return this.cachedPositions.get(state.id)!;
  }

  private getCachedColors(state: SceneState, count: number): Float32Array {
    if (!this.cachedColors.has(state.id)) {
      this.cachedColors.set(state.id, state.generateColors(count));
    }
    return this.cachedColors.get(state.id)!;
  }

  private getCachedSizes(state: SceneState, count: number): Float32Array {
    if (!this.cachedSizes.has(state.id)) {
      this.cachedSizes.set(state.id, state.generateSizes(count));
    }
    return this.cachedSizes.get(state.id)!;
  }

  private updateExtraObjects(
    scene: THREE.Scene,
    current: SceneState,
    next: SceneState,
    factor: number
  ) {
    // Remove all current extras first
    this.removeActiveExtras(scene);

    // Add current scene extras (fading out)
    current.extraObjects.forEach((obj) => {
      scene.add(obj);
      this.activeExtras.push(obj);
      if ("material" in obj) {
        const mat = (obj as any).material as THREE.Material;
        if ("opacity" in mat) {
          (mat as any).opacity = (1 - factor) * 0.3; // Fade out
        }
      }
    });

    // Add next scene extras (fading in)
    next.extraObjects.forEach((obj) => {
      scene.add(obj);
      this.activeExtras.push(obj);
      if ("material" in obj) {
        const mat = (obj as any).material as THREE.Material;
        if ("opacity" in mat) {
          (mat as any).opacity = factor * 0.3; // Fade in
        }
      }
    });
  }

  private showExtraObjects(scene: THREE.Scene, state: SceneState) {
    this.removeActiveExtras(scene);
    state.extraObjects.forEach((obj) => {
      scene.add(obj);
      this.activeExtras.push(obj);
      if ("material" in obj) {
        const mat = (obj as any).material as THREE.Material;
        if ("opacity" in mat) {
          (mat as any).opacity = 0.3;
        }
      }
    });
  }

  private removeActiveExtras(scene: THREE.Scene) {
    this.activeExtras.forEach((obj) => scene.remove(obj));
    this.activeExtras.length = 0;
  }

  removeExtraObjects(scene: THREE.Scene) {
    this.removeActiveExtras(scene);
    this.scenes.forEach((s) => (s.extraObjects = []));
  }

  dispose(scene: THREE.Scene) {
    this.removeActiveExtras(scene);
    this.scenes.forEach((s) => {
      s.extraObjects.forEach((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    });
    this.cachedPositions.clear();
    this.cachedColors.clear();
    this.cachedSizes.clear();
  }
}
```

---

## Morph Transition Diagram

```
Scroll Progress:  0.0    0.15    0.30    0.50    0.70    0.85    1.0
                   |-------|-------|-------|-------|-------|-------|
Scene:             Hero    About   Skills  Projects Exper. Contact
Transition zones:      ↕↕↕   ↕↕↕    ↕↕↕     ↕↕↕    ↕↕↕
                   (5% overlap between adjacent scenes)

During transition:
  - Particle positions lerp from current → next
  - Colors lerp from current → next
  - Extra objects crossfade (opacity)
  - Camera offset interpolates
  - Fog density interpolates
```

---

## Adding a New Scene

To add a scene for a new portfolio section:

1. Create `app/lib/three/scenes/NewScene.ts`
2. Implement `SceneState` with position/color/size generators
3. Add to `SceneStateManager.scenes` array in correct order
4. Adjust `scrollRange` values for all scenes to accommodate
5. Update `SECTION_RANGES` in `scroll-controller.md`

---

## See Also

- `scroll-controller.md` — How scroll progress drives scene selection
- `particle-system.md` — How particles consume target positions/colors
- `performance-mobile.md` — maxExtraObjects per tier
- `design-harmony.md` — Color choices per scene
