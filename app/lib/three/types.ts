import type { Object3D } from "three";

export type TierLevel = "high" | "standard" | "low";

export interface TierConfig {
  particleCount: number;
  enableBloom: boolean;
  maxPixelRatio: number;
  enableMouseTracking: boolean;
  maxExtraObjects: number;
  useSimplifiedShader: boolean;
}

export interface SceneState {
  name: string;
  startProgress: number;
  endProgress: number;
  generatePositions: (count: number) => Float32Array;
  generateColors: (count: number) => Float32Array;
  generateSizes: (count: number) => Float32Array;
  cameraOffset: [number, number, number];
  fogDensity: number;
  extraObjects?: Object3D[];
}
