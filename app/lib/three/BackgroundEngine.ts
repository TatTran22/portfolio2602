import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  FogExp2,
  Color,
} from "three";
import { detectTier, getTierConfig } from "./PerformanceTier";
import { ParticleField } from "./ParticleField";
import { ScrollController } from "./ScrollController";
import { MouseController } from "./MouseController";
import { InteractionEffects } from "./InteractionEffects";
import { FPSMonitor } from "./FPSMonitor";
import { getSceneAtProgress } from "./SceneStateManager";
import type { TierConfig } from "./types";

export class BackgroundEngine {
  private scene: Scene;
  private camera: PerspectiveCamera;
  private renderer: WebGLRenderer;
  private particles: ParticleField;
  private scroll: ScrollController;
  private mouse: MouseController;
  private interactions: InteractionEffects;
  private fpsMonitor: FPSMonitor;
  private tierConfig: TierConfig;
  private animationId: number = 0;
  private running = false;
  private lastSceneProgress = -1;

  constructor(canvas: HTMLCanvasElement) {
    const tier = detectTier();
    this.tierConfig = getTierConfig(tier);

    // Scene
    this.scene = new Scene();
    this.scene.fog = new FogExp2(0x0a0a0a, 0.04);

    // Camera
    this.camera = new PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 15);

    // Renderer
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, this.tierConfig.maxPixelRatio)
    );
    this.renderer.setClearColor(0x0a0a0a, 1);

    // Particles
    this.particles = new ParticleField(
      this.tierConfig.particleCount,
      this.tierConfig.useSimplifiedShader
    );
    this.scene.add(this.particles.points);

    // Controllers
    this.scroll = new ScrollController();
    this.mouse = new MouseController(this.tierConfig.enableMouseTracking);
    this.interactions = new InteractionEffects(canvas);

    // Burst effect: push particles outward temporarily
    this.interactions.onBurst((bx, by) => {
      const posAttr = this.particles.geometry.getAttribute("position");
      const pos = posAttr.array as Float32Array;
      const count = this.particles.geometry.drawRange.count;
      const burstRadius = 3;
      const burstForce = 2;

      // Convert NDC to approximate world coords
      const worldX = bx * 10;
      const worldY = by * 7;

      for (let i = 0; i < count; i++) {
        const dx = pos[i * 3] - worldX;
        const dy = pos[i * 3 + 1] - worldY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < burstRadius && dist > 0.01) {
          const force = (1 - dist / burstRadius) * burstForce;
          pos[i * 3] += (dx / dist) * force;
          pos[i * 3 + 1] += (dy / dist) * force;
        }
      }
      posAttr.needsUpdate = true;
    });

    // FPS monitoring with degradation
    this.fpsMonitor = new FPSMonitor(() => {
      this.tierConfig.particleCount = Math.max(
        300,
        Math.floor(this.tierConfig.particleCount * 0.7)
      );
    });

    // Resize handler
    this._onResize = this._onResize.bind(this);
    window.addEventListener("resize", this._onResize);

    // Set initial scene
    this.updateScene(true);
  }

  private _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private updateScene(force = false) {
    const progress = this.scroll.progress;

    // Only regenerate scene data when progress changes significantly
    const quantized = Math.round(progress * 200) / 200;
    if (!force && quantized === this.lastSceneProgress) return;
    this.lastSceneProgress = quantized;

    const { positions, colors, sizes, cameraOffset, fogDensity } =
      getSceneAtProgress(progress, this.tierConfig.particleCount);

    this.particles.setTargets(
      positions,
      colors,
      sizes,
      this.tierConfig.particleCount
    );

    // Update fog
    (this.scene.fog as FogExp2).density = fogDensity;

    // Smooth camera offset
    this.camera.position.x +=
      (cameraOffset[0] + this.mouse.x * 2 - this.camera.position.x) * 0.02;
    this.camera.position.y +=
      (cameraOffset[1] + this.mouse.y * 1.5 - this.camera.position.y) * 0.02;
    this.camera.position.z +=
      (15 + cameraOffset[2] + Math.sin(Date.now() * 0.0005) * 0.3 - this.camera.position.z) * 0.02;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.animate(performance.now());
  }

  private animate = (timestamp: number) => {
    if (!this.running) return;

    this.fpsMonitor.tick(timestamp);
    this.scroll.update();
    this.mouse.update();

    this.updateScene();

    const time = timestamp * 0.001;
    this.particles.update(time);

    // Camera always looks at origin
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
    this.animationId = requestAnimationFrame(this.animate);
  };

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.animationId);
    window.removeEventListener("resize", this._onResize);

    this.scroll.dispose();
    this.mouse.dispose();
    this.interactions.dispose();
    this.particles.dispose();

    this.scene.clear();
    this.renderer.dispose();
  }
}
