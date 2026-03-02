export class ScrollController {
  private targetProgress = 0;
  private currentProgress = 0;
  private smoothing = 0.08;
  private velocity = 0;
  private prevProgress = 0;
  private boundHandler: () => void;
  private boundResize: () => void;
  private sectionAnchors: Array<{ scroll: number; progress: number }> = [];
  private lastMeasureAt = 0;

  private readonly sectionProgressMap = [
    { id: "hero", progress: 0.08 },
    { id: "about", progress: 0.225 },
    { id: "skills", progress: 0.4 },
    { id: "projects", progress: 0.6 },
    { id: "experience", progress: 0.775 },
    { id: "contact", progress: 0.925 },
  ];

  constructor() {
    this.boundHandler = this.handleScroll.bind(this);
    this.boundResize = this.handleResize.bind(this);
    window.addEventListener("scroll", this.boundHandler, { passive: true });
    window.addEventListener("resize", this.boundResize, { passive: true });

    this.measureSectionAnchors();
    requestAnimationFrame(() => this.measureSectionAnchors());
    this.handleScroll();
  }

  private handleResize() {
    this.measureSectionAnchors(true);
    this.handleScroll();
  }

  private measureSectionAnchors(force = false) {
    const now = performance.now();
    if (!force && now - this.lastMeasureAt < 250) return;
    this.lastMeasureAt = now;

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const anchors: Array<{ scroll: number; progress: number }> = [];

    for (const entry of this.sectionProgressMap) {
      const section =
        document.querySelector<HTMLElement>(`[data-section="${entry.id}"]`) ??
        document.getElementById(entry.id);
      if (!section) continue;

      const center = section.offsetTop + section.offsetHeight * 0.5;
      const normalizedScroll = Math.max(0, Math.min(1, center / maxScroll));
      anchors.push({ scroll: normalizedScroll, progress: entry.progress });
    }

    anchors.sort((left, right) => left.scroll - right.scroll);
    this.sectionAnchors = anchors;
  }

  private mapToSectionProgress(rawProgress: number): number {
    const anchors = this.sectionAnchors;
    if (anchors.length < 2) return rawProgress;

    if (rawProgress <= anchors[0].scroll) {
      return anchors[0].progress;
    }

    const last = anchors[anchors.length - 1];
    if (rawProgress >= last.scroll) {
      return last.progress;
    }

    for (let i = 0; i < anchors.length - 1; i++) {
      const start = anchors[i];
      const end = anchors[i + 1];
      if (rawProgress >= start.scroll && rawProgress <= end.scroll) {
        const range = end.scroll - start.scroll;
        const t = range > 0 ? (rawProgress - start.scroll) / range : 0;
        return start.progress + (end.progress - start.progress) * t;
      }
    }

    return rawProgress;
  }

  private handleScroll() {
    const scrollHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const rawProgress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;

    if (this.sectionAnchors.length < 2) {
      this.measureSectionAnchors();
    }

    this.targetProgress = this.mapToSectionProgress(rawProgress);
  }

  update() {
    this.prevProgress = this.currentProgress;
    this.currentProgress +=
      (this.targetProgress - this.currentProgress) * this.smoothing;
    this.velocity = this.currentProgress - this.prevProgress;
  }

  get progress(): number {
    return this.currentProgress;
  }

  get scrollVelocity(): number {
    return this.velocity;
  }

  dispose() {
    window.removeEventListener("scroll", this.boundHandler);
    window.removeEventListener("resize", this.boundResize);
  }
}
