export class FPSMonitor {
  private frameTimes: number[] = [];
  private maxSamples = 60;
  private degradeCount = 0;
  private maxDegrades = 4;
  private lowFpsStart = 0;
  private lowFpsThreshold = 30;
  private lowFpsDuration = 3000; // ms
  private onDegrade: (() => void) | null = null;

  constructor(onDegrade?: () => void) {
    this.onDegrade = onDegrade ?? null;
  }

  tick(timestamp: number) {
    this.frameTimes.push(timestamp);
    if (this.frameTimes.length > this.maxSamples) {
      this.frameTimes.shift();
    }

    if (this.frameTimes.length < 10) return;

    const avgFps = this.getAverageFPS();

    if (avgFps < this.lowFpsThreshold) {
      if (this.lowFpsStart === 0) {
        this.lowFpsStart = timestamp;
      } else if (
        timestamp - this.lowFpsStart > this.lowFpsDuration &&
        this.degradeCount < this.maxDegrades
      ) {
        this.degradeCount++;
        this.lowFpsStart = 0;
        this.onDegrade?.();
      }
    } else {
      this.lowFpsStart = 0;
    }
  }

  getAverageFPS(): number {
    if (this.frameTimes.length < 2) return 60;
    const elapsed =
      this.frameTimes[this.frameTimes.length - 1] - this.frameTimes[0];
    return ((this.frameTimes.length - 1) / elapsed) * 1000;
  }
}
