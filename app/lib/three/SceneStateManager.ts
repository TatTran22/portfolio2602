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
      positions[i * 3] = gx * spacing + (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 1] = gy * spacing + (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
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
      positions[i * 3] = point.x + (Math.random() - 0.5) * 1.5;
      positions[i * 3 + 1] = point.y + (Math.random() - 0.5) * 1.5;
      positions[i * 3 + 2] = point.z + (Math.random() - 0.5) * 1.5;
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

const contactScene: SceneState = {
  name: "contact",
  startProgress: 0.85,
  endProgress: 1.0,
  cameraOffset: [0, 0, -1],
  fogDensity: 0.03,
  generatePositions(count) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = Math.random() * 3;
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
      sizes[i] = 0.5 + Math.random() * 1;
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

  const currentPositions = current.generatePositions(particleCount);
  const currentColors = current.generateColors(particleCount);
  const currentSizes = current.generateSizes(particleCount);

  if (blend <= 0) {
    return {
      positions: currentPositions,
      colors: currentColors,
      sizes: currentSizes,
      cameraOffset: current.cameraOffset,
      fogDensity: current.fogDensity,
    };
  }

  const nextPositions = next.generatePositions(particleCount);
  const nextColors = next.generateColors(particleCount);
  const nextSizes = next.generateSizes(particleCount);

  // Lerp everything
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] =
      currentPositions[i] + (nextPositions[i] - currentPositions[i]) * blend;
    colors[i] =
      currentColors[i] + (nextColors[i] - currentColors[i]) * blend;
  }
  for (let i = 0; i < particleCount; i++) {
    sizes[i] = currentSizes[i] + (nextSizes[i] - currentSizes[i]) * blend;
  }

  const cameraOffset: [number, number, number] = [
    current.cameraOffset[0] +
      (next.cameraOffset[0] - current.cameraOffset[0]) * blend,
    current.cameraOffset[1] +
      (next.cameraOffset[1] - current.cameraOffset[1]) * blend,
    current.cameraOffset[2] +
      (next.cameraOffset[2] - current.cameraOffset[2]) * blend,
  ];

  const fogDensity =
    current.fogDensity + (next.fogDensity - current.fogDensity) * blend;

  return { positions, colors, sizes, cameraOffset, fogDensity };
}
