export class ScrollController {
  private targetProgress = 0;
  private currentProgress = 0;
  private smoothing = 0.08;
  private velocity = 0;
  private prevProgress = 0;
  private boundHandler: () => void;

  constructor() {
    this.boundHandler = this.handleScroll.bind(this);
    window.addEventListener("scroll", this.boundHandler, { passive: true });
    this.handleScroll();
  }

  private handleScroll() {
    const scrollHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    this.targetProgress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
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
  }
}
