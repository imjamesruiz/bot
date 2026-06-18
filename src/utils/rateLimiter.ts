export class RateLimiter {
  private queue: Array<() => void> = [];
  private active = 0;

  constructor(
    private readonly maxConcurrent: number,
    private readonly delayMs: number,
  ) {}

  private acquire(): Promise<void> {
    if (this.active < this.maxConcurrent) {
      this.active++;
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => this.queue.push(resolve));
  }

  private release(): void {
    this.active--;
    if (this.queue.length > 0 && this.active < this.maxConcurrent) {
      const next = this.queue.shift()!;
      this.active++;
      setTimeout(next, this.delayMs);
    }
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }
}
