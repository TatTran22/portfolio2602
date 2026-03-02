import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  FogExp2,
} from "three";
import { detectTier, getTierConfig } from "./PerformanceTier";
import { ParticleField } from "./ParticleField";
import { ScrollController } from "./ScrollController";
import { MouseController } from "./MouseController";
import { InteractionEffects } from "./InteractionEffects";
import { FPSMonitor } from "./FPSMonitor";
import {
  getCenterClusterSceneData,
  getHeroSceneData,
  getSceneNameAtProgress,
  getSceneAtProgress,
} from "./SceneStateManager";
import type { TierConfig } from "./types";

type SceneDataSnapshot = {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  cameraOffset: [number, number, number];
  fogDensity: number;
};

type IntroPhase = "idle" | "converge" | "spread";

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
  private introPhase: IntroPhase = "idle";
  private introStartedAt = 0;
  private introLastAppliedPhase: Exclude<IntroPhase, "idle"> | null = null;
  private introData: {
    center: SceneDataSnapshot;
    hero: SceneDataSnapshot;
  } | null = null;
  private introExitLock: {
    progress: number;
    applied: boolean;
    snapshot: SceneDataSnapshot;
  } | null = null;

  private readonly introConvergeMs = 650;
  private readonly introSpreadMs = 900;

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
      const sceneName = getSceneNameAtProgress(this.scroll.progress);
      if (sceneName !== "hero" && sceneName !== "projects") return;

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

  private applySceneSnapshot(snapshot: SceneDataSnapshot, timestamp: number) {
    (this.scene.fog as FogExp2).density = snapshot.fogDensity;

    this.camera.position.x +=
      (snapshot.cameraOffset[0] + this.mouse.x * 2 - this.camera.position.x) *
      0.02;
    this.camera.position.y +=
      (snapshot.cameraOffset[1] + this.mouse.y * 1.5 - this.camera.position.y) *
      0.02;
    this.camera.position.z +=
      (15 +
        snapshot.cameraOffset[2] +
        Math.sin(timestamp * 0.0005) * 0.3 -
        this.camera.position.z) *
      0.02;
  }

  private updateScene(force = false, timestamp = performance.now()) {
    const progress = this.scroll.progress;

    // Only regenerate scene data when progress changes significantly
    const quantized = Math.round(progress * 200) / 200;

    if (!force && this.introExitLock) {
      if (quantized === this.introExitLock.progress) {
        if (!this.introExitLock.applied) {
          this.particles.setTargets(
            this.introExitLock.snapshot.positions,
            this.introExitLock.snapshot.colors,
            this.introExitLock.snapshot.sizes,
            this.tierConfig.particleCount
          );
          this.introExitLock.applied = true;
        }
        this.lastSceneProgress = quantized;
        this.applySceneSnapshot(this.introExitLock.snapshot, timestamp);
        return;
      }
      this.introExitLock = null;
    }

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

    this.applySceneSnapshot(
      {
        positions,
        colors,
        sizes,
        cameraOffset,
        fogDensity,
      },
      timestamp
    );
  }

  triggerHeroIntro() {
    const count = this.tierConfig.particleCount;
    this.introData = {
      center: getCenterClusterSceneData(count),
      hero: getHeroSceneData(count),
    };
    this.introPhase = "converge";
    this.introLastAppliedPhase = null;
    this.introExitLock = null;
    this.introStartedAt = performance.now();
    this.lastSceneProgress = -1;
  }

  private updateIntro(timestamp: number): boolean {
    if (this.introPhase === "idle" || !this.introData) return false;

    const elapsed = timestamp - this.introStartedAt;
    const totalDuration = this.introConvergeMs + this.introSpreadMs;

    if (elapsed >= totalDuration) {
      const quantizedProgress = Math.round(this.scroll.progress * 200) / 200;
      this.introExitLock = {
        progress: quantizedProgress,
        applied: false,
        snapshot: this.introData.hero,
      };
      this.introPhase = "idle";
      this.introLastAppliedPhase = null;
      this.introData = null;
      this.lastSceneProgress = -1;
      return false;
    }

    const spreadLeadMs = 120;
    const spreadStart = Math.max(0, this.introConvergeMs - spreadLeadMs);
    const nextPhase: Exclude<IntroPhase, "idle"> =
      elapsed < spreadStart ? "converge" : "spread";

    if (this.introLastAppliedPhase !== nextPhase) {
      const target = nextPhase === "converge" ? this.introData.center : this.introData.hero;
      this.particles.setTargets(
        target.positions,
        target.colors,
        target.sizes,
        this.tierConfig.particleCount
      );
      this.introLastAppliedPhase = nextPhase;
    }

    const snapshot =
      nextPhase === "converge" ? this.introData.center : this.introData.hero;
    this.applySceneSnapshot(snapshot, timestamp);

    return true;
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

    const introActive = this.updateIntro(timestamp);
    if (!introActive) {
      this.updateScene(false, timestamp);
    }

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
