import {
  IcosahedronGeometry,
  CatmullRomCurve3,
  Vector3,
  Color,
} from "three";
import type { SceneState } from "./types";

// Design system colors
const GREEN = new Color(0x00e699);
const CYAN = new Color(0x00d4ff);
const MAGENTA = new Color(0xff00ff);
const DIM_GREEN = new Color(0x005533);

function randomSpherePoint(radius: number): [number, number, number] {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
  ];
}

function writeColor(arr: Float32Array, idx: number, color: Color) {
  arr[idx * 3] = color.r;
  arr[idx * 3 + 1] = color.g;
  arr[idx * 3 + 2] = color.b;
}

type SceneSnapshot = {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  cameraOffset: [number, number, number];
  fogDensity: number;
};

const sceneSnapshotCache = new Map<string, SceneSnapshot>();
const transitionSnapshotCache = new Map<string, SceneSnapshot>();

function cacheKey(sceneName: string, count: number): string {
  return `${sceneName}:${count}`;
}

function transitionKey(
  fromSceneName: string,
  toSceneName: string,
  count: number,
  blend: number
): string {
  return `${fromSceneName}:${toSceneName}:${count}:${blend.toFixed(3)}`;
}

function getSceneSnapshot(scene: SceneState, particleCount: number): SceneSnapshot {
  const key = cacheKey(scene.name, particleCount);
  const cached = sceneSnapshotCache.get(key);
  if (cached) return cached;

  const snapshot: SceneSnapshot = {
    positions: scene.generatePositions(particleCount),
    colors: scene.generateColors(particleCount),
    sizes: scene.generateSizes(particleCount),
    cameraOffset: scene.cameraOffset,
    fogDensity: scene.fogDensity,
  };

  sceneSnapshotCache.set(key, snapshot);
  return snapshot;
}

// === Scene Definitions ===

const heroScene: SceneState = {
  name: "hero",
  startProgress: 0,
  endProgress: 0.15,
  cameraOffset: [0, 0, 0],
  fogDensity: 0.02,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Keep particles away from center (min radius 6) so text is readable
      const [x, y, z] = randomSpherePoint(6 + Math.random() * 8);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }
    return positions;
  },
  generateColors(count) {
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      writeColor(colors, i, Math.random() < 0.9 ? GREEN : CYAN);
    }
    return colors;
  },
  generateSizes(count) {
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sizes[i] = 0.5 + Math.random() * 1.5;
    }
    return sizes;
  },
};

const aboutScene: SceneState = {
  name: "about",
  startProgress: 0.15,
  endProgress: 0.3,
  cameraOffset: [1, 0.5, 0],
  fogDensity: 0.025,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    const gridSize = Math.ceil(Math.sqrt(count));
    const spacing = 16 / gridSize;
    for (let i = 0; i < count; i++) {
      const gx = (i % gridSize) - gridSize / 2;
      const gy = Math.floor(i / gridSize) - gridSize / 2;
      positions[i * 3] = gx * spacing + (Math.random() - 0.5) * 0.25;
      positions[i * 3 + 1] = gy * spacing + (Math.random() - 0.5) * 0.25;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    }
    return positions;
  },
  generateColors(count) {
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const c = new Color().lerpColors(GREEN, CYAN, t);
      writeColor(colors, i, c);
    }
    return colors;
  },
  generateSizes(count) {
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sizes[i] = 0.8 + Math.random() * 1.2;
    }
    return sizes;
  },
};

const skillsScene: SceneState = {
  name: "skills",
  startProgress: 0.3,
  endProgress: 0.5,
  cameraOffset: [-1, 0, 1],
  fogDensity: 0.02,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    const geo = new IcosahedronGeometry(7, 2);
    const verts = geo.getAttribute("position");
    const vertCount = verts.count;
    for (let i = 0; i < count; i++) {
      const vi = i % vertCount;
      positions[i * 3] = verts.getX(vi) + (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 1] = verts.getY(vi) + (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 2] = verts.getZ(vi) + (Math.random() - 0.5) * 0.8;
    }
    geo.dispose();
    return positions;
  },
  generateColors(count) {
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      writeColor(colors, i, Math.random() < 0.7 ? CYAN : GREEN);
    }
    return colors;
  },
  generateSizes(count) {
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sizes[i] = 0.8 + Math.random() * 1.5;
    }
    return sizes;
  },
};

const projectsScene: SceneState = {
  name: "projects",
  startProgress: 0.5,
  endProgress: 0.7,
  cameraOffset: [0.5, -0.5, 1],
  fogDensity: 0.02,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    const clusterCount = 5;
    for (let i = 0; i < count; i++) {
      const cluster = i % clusterCount;
      const angle = (cluster / clusterCount) * Math.PI * 2;
      const cx = Math.cos(angle) * 5;
      const cy = Math.sin(angle) * 5;
      positions[i * 3] = cx + (Math.random() - 0.5) * 3;
      positions[i * 3 + 1] = cy + (Math.random() - 0.5) * 3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return positions;
  },
  generateColors(count) {
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      writeColor(colors, i, r < 0.4 ? GREEN : r < 0.7 ? CYAN : MAGENTA);
    }
    return colors;
  },
  generateSizes(count) {
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sizes[i] = 0.8 + Math.random() * 1.5;
    }
    return sizes;
  },
};

const experienceScene: SceneState = {
  name: "experience",
  startProgress: 0.7,
  endProgress: 0.85,
  cameraOffset: [0, 1, 0.5],
  fogDensity: 0.025,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    const curve = new CatmullRomCurve3([
      new Vector3(-8, -4, 0),
      new Vector3(-3, 2, 3),
      new Vector3(2, -1, -2),
      new Vector3(6, 3, 1),
      new Vector3(10, 0, -1),
    ]);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const point = curve.getPointAt(t);
      positions[i * 3] = point.x + (Math.random() - 0.5) * 1.0;
      positions[i * 3 + 1] = point.y + (Math.random() - 0.5) * 1.0;
      positions[i * 3 + 2] = point.z + (Math.random() - 0.5) * 1.0;
    }
    return positions;
  },
  generateColors(count) {
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const c = new Color().lerpColors(DIM_GREEN, CYAN, t * 0.55);
      writeColor(colors, i, c);
    }
    return colors;
  },
  generateSizes(count) {
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sizes[i] = 0.7 + Math.random() * 0.9;
    }
    return sizes;
  },
};

const contactScene: SceneState = {
  name: "contact",
  startProgress: 0.85,
  endProgress: 1.0,
  cameraOffset: [0, 0, -1],
  fogDensity: 0.03,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  },
  generateColors(count) {
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      writeColor(colors, i, DIM_GREEN);
    }
    return colors;
  },
  generateSizes(count) {
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sizes[i] = 0.45 + Math.random() * 0.75;
    }
    return sizes;
  },
};

export const SCENES: SceneState[] = [
  heroScene,
  aboutScene,
  skillsScene,
  projectsScene,
  experienceScene,
  contactScene,
];

function smootherstep(x: number): number {
  x = Math.max(0, Math.min(1, x));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function getHeroSceneData(particleCount: number): {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  cameraOffset: [number, number, number];
  fogDensity: number;
} {
  return getSceneSnapshot(SCENES[0], particleCount);
}

export function getCenterClusterSceneData(particleCount: number): {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  cameraOffset: [number, number, number];
  fogDensity: number;
} {
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const radius = Math.random() * 1.8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    writeColor(colors, i, Math.random() < 0.85 ? GREEN : CYAN);
    sizes[i] = 0.7 + Math.random() * 1.4;
  }

  return {
    positions,
    colors,
    sizes,
    cameraOffset: [0, 0, 0],
    fogDensity: 0.018,
  };
}

export function getSceneAtProgress(
  progress: number,
  particleCount: number
): {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  cameraOffset: [number, number, number];
  fogDensity: number;
} {
  const clamped = Math.max(0, Math.min(1, progress));

  // Find current and next scenes
  let currentIdx = 0;
  for (let i = SCENES.length - 1; i >= 0; i--) {
    if (clamped >= SCENES[i].startProgress) {
      currentIdx = i;
      break;
    }
  }

  const current = SCENES[currentIdx];
  const next = SCENES[Math.min(currentIdx + 1, SCENES.length - 1)];

  // Calculate blend factor in transition zone (5% overlap)
  const transitionStart = current.endProgress - 0.025;
  const transitionEnd = current.endProgress + 0.025;

  let blend = 0;
  if (clamped > transitionStart && currentIdx < SCENES.length - 1) {
    blend = smootherstep(
      (clamped - transitionStart) / (transitionEnd - transitionStart)
    );
  }

  const currentSnapshot = getSceneSnapshot(current, particleCount);

  if (blend <= 0) {
    return currentSnapshot;
  }

  const nextSnapshot = getSceneSnapshot(next, particleCount);
  const quantizedBlend = Math.round(blend * 40) / 40;
  const blendCacheKey = transitionKey(
    current.name,
    next.name,
    particleCount,
    quantizedBlend
  );
  const cachedTransition = transitionSnapshotCache.get(blendCacheKey);
  if (cachedTransition) return cachedTransition;

  // Lerp everything
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] =
      currentSnapshot.positions[i] +
      (nextSnapshot.positions[i] - currentSnapshot.positions[i]) * quantizedBlend;
    colors[i] =
      currentSnapshot.colors[i] +
      (nextSnapshot.colors[i] - currentSnapshot.colors[i]) * quantizedBlend;
  }
  for (let i = 0; i < particleCount; i++) {
    sizes[i] =
      currentSnapshot.sizes[i] +
      (nextSnapshot.sizes[i] - currentSnapshot.sizes[i]) * quantizedBlend;
  }

  const cameraOffset: [number, number, number] = [
    current.cameraOffset[0] +
      (next.cameraOffset[0] - current.cameraOffset[0]) * quantizedBlend,
    current.cameraOffset[1] +
      (next.cameraOffset[1] - current.cameraOffset[1]) * quantizedBlend,
    current.cameraOffset[2] +
      (next.cameraOffset[2] - current.cameraOffset[2]) * quantizedBlend,
  ];

  const fogDensity =
    current.fogDensity + (next.fogDensity - current.fogDensity) * quantizedBlend;

  const transitionSnapshot: SceneSnapshot = {
    positions,
    colors,
    sizes,
    cameraOffset,
    fogDensity,
  };

  transitionSnapshotCache.set(blendCacheKey, transitionSnapshot);

  return transitionSnapshot;
}

export function getSceneNameAtProgress(progress: number): string {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = SCENES.length - 1; i >= 0; i--) {
    if (clamped >= SCENES[i].startProgress) {
      return SCENES[i].name;
    }
  }
  return SCENES[0].name;
}
