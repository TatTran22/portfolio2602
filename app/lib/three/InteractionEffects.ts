export class InteractionEffects {
  private canvas: HTMLCanvasElement;
  private burstCallbacks: Array<(x: number, y: number) => void> = [];
  private boundClick: (e: MouseEvent) => void;
  private boundTouch: (e: TouchEvent) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.boundClick = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.emit(x, y);
    };

    this.boundTouch = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const touch = e.touches[0];
      const x = (touch.clientX / window.innerWidth) * 2 - 1;
      const y = -(touch.clientY / window.innerHeight) * 2 + 1;
      this.emit(x, y);
    };

    // Use document instead of canvas since canvas has pointer-events: none
    document.addEventListener("click", this.boundClick);
    document.addEventListener("touchstart", this.boundTouch, {
      passive: true,
    });
  }

  onBurst(callback: (x: number, y: number) => void) {
    this.burstCallbacks.push(callback);
  }

  private emit(x: number, y: number) {
    for (const cb of this.burstCallbacks) {
      cb(x, y);
    }
  }

  dispose() {
    document.removeEventListener("click", this.boundClick);
    document.removeEventListener("touchstart", this.boundTouch);
    this.burstCallbacks = [];
  }
}
