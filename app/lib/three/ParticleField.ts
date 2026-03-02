import {
  BufferGeometry,
  BufferAttribute,
  Points,
  ShaderMaterial,
  AdditiveBlending,
} from "three";

const VERTEX_SHADER = `
  attribute float size;
  varying vec3 vColor;

  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (80.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER_FULL = `
  varying vec3 vColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float alpha = (1.0 - smoothstep(0.2, 0.5, dist)) * 0.7;
    float glow = exp(-dist * 6.0) * 0.25;

    vec3 finalColor = vColor + vColor * glow;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const FRAGMENT_SHADER_SIMPLE = `
  varying vec3 vColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export class ParticleField {
  geometry: BufferGeometry;
  material: ShaderMaterial;
  points: Points;
  private maxCount: number;

  // Cached target state for smooth morphing
  private targetPositions: Float32Array;
  private targetColors: Float32Array;
  private targetSizes: Float32Array;
  private morphSpeed = 0.04;

  constructor(maxParticleCount: number, simplified: boolean) {
    this.maxCount = maxParticleCount;

    // Pre-allocate buffers
    const positions = new Float32Array(maxParticleCount * 3);
    const colors = new Float32Array(maxParticleCount * 3);
    const sizes = new Float32Array(maxParticleCount);

    this.targetPositions = new Float32Array(maxParticleCount * 3);
    this.targetColors = new Float32Array(maxParticleCount * 3);
    this.targetSizes = new Float32Array(maxParticleCount);

    // Initialize with random positions
    for (let i = 0; i < maxParticleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      colors[i * 3] = 0;
      colors[i * 3 + 1] = 0.9;
      colors[i * 3 + 2] = 0.6;
      sizes[i] = 2;
    }

    this.geometry = new BufferGeometry();
    this.geometry.setAttribute("position", new BufferAttribute(positions, 3));
    this.geometry.setAttribute("color", new BufferAttribute(colors, 3));
    this.geometry.setAttribute("size", new BufferAttribute(sizes, 1));
    this.geometry.setDrawRange(0, maxParticleCount);

    this.material = new ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: simplified
        ? FRAGMENT_SHADER_SIMPLE
        : FRAGMENT_SHADER_FULL,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    this.points = new Points(this.geometry, this.material);
  }

  setTargets(
    positions: Float32Array,
    colors: Float32Array,
    sizes: Float32Array,
    count: number
  ) {
    this.targetPositions.set(positions.subarray(0, count * 3));
    this.targetColors.set(colors.subarray(0, count * 3));
    this.targetSizes.set(sizes.subarray(0, count));
    this.geometry.setDrawRange(0, count);
  }

  update(time: number) {
    const posAttr = this.geometry.getAttribute("position") as BufferAttribute;
    const colAttr = this.geometry.getAttribute("color") as BufferAttribute;
    const sizeAttr = this.geometry.getAttribute("size") as BufferAttribute;

    const pos = posAttr.array as Float32Array;
    const col = colAttr.array as Float32Array;
    const sz = sizeAttr.array as Float32Array;

    const drawCount = this.geometry.drawRange.count;

    for (let i = 0; i < drawCount; i++) {
      const i3 = i * 3;

      // Brownian drift
      const drift = 0.02;
      const offset = i * 1.7;
      const driftX = Math.sin(time * 0.3 + offset) * drift;
      const driftY = Math.cos(time * 0.4 + offset * 1.3) * drift;
      const driftZ = Math.sin(time * 0.2 + offset * 0.7) * drift;

      // Lerp towards target + drift
      pos[i3] += (this.targetPositions[i3] + driftX - pos[i3]) * this.morphSpeed;
      pos[i3 + 1] += (this.targetPositions[i3 + 1] + driftY - pos[i3 + 1]) * this.morphSpeed;
      pos[i3 + 2] += (this.targetPositions[i3 + 2] + driftZ - pos[i3 + 2]) * this.morphSpeed;

      // Lerp colors
      col[i3] += (this.targetColors[i3] - col[i3]) * this.morphSpeed;
      col[i3 + 1] += (this.targetColors[i3 + 1] - col[i3 + 1]) * this.morphSpeed;
      col[i3 + 2] += (this.targetColors[i3 + 2] - col[i3 + 2]) * this.morphSpeed;

      // Lerp sizes
      sz[i] += (this.targetSizes[i] - sz[i]) * this.morphSpeed;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
