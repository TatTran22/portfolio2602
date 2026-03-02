export class MouseController {
  private targetX = 0;
  private targetY = 0;
  private currentX = 0;
  private currentY = 0;
  private smoothing = 0.08;
  private enabled: boolean;
  private boundMouseMove: (e: MouseEvent) => void;

  constructor(enabled: boolean = true) {
    this.enabled = enabled;
    this.boundMouseMove = this.handleMouseMove.bind(this);
    if (enabled) {
      window.addEventListener("mousemove", this.boundMouseMove, {
        passive: true,
      });
    }
  }

  private handleMouseMove(e: MouseEvent) {
    this.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  update() {
    if (!this.enabled) return;
    this.currentX += (this.targetX - this.currentX) * this.smoothing;
    this.currentY += (this.targetY - this.currentY) * this.smoothing;
  }

  get x(): number {
    return this.currentX;
  }

  get y(): number {
    return this.currentY;
  }

  dispose() {
    window.removeEventListener("mousemove", this.boundMouseMove);
  }
}
