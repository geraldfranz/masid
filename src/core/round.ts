import { LIVES } from '../config/timings';

export type Phase = 'watch' | 'turn' | 'mistake' | 'cleared' | 'failed';
export type TapResult = 'ignored' | 'found' | 'cleared' | 'wrong' | 'timeout';

/**
 * One attempt at a level: the same pattern, up to three tries.
 * It never reads a clock. Every call that depends on time receives `now` in milliseconds.
 */
export class Round {
  phase: Phase = 'watch';
  lives = LIVES;
  /** The last wrong key, or null when the try ended by running out of time. */
  wrongKey: number | null = null;

  private readonly pattern: ReadonlySet<number>;
  private readonly foundKeys = new Set<number>();
  private startedAt = 0;
  private endedAt = 0;

  constructor(
    pattern: Iterable<number>,
    readonly tapTimeMs: number,
  ) {
    this.pattern = new Set(pattern);
  }

  get found(): ReadonlySet<number> {
    return this.foundKeys;
  }

  get remaining(): number {
    return this.pattern.size - this.foundKeys.size;
  }

  get missed(): number[] {
    return [...this.pattern].filter((key) => !this.foundKeys.has(key));
  }

  /** Length of the current or last try. */
  elapsedMs(now: number): number {
    if (this.phase === 'watch') return 0;
    const end = this.phase === 'turn' ? now : this.endedAt;
    return Math.min(this.tapTimeMs, Math.max(0, end - this.startedAt));
  }

  /** 1 when the timer is full, 0 when time is up. */
  timeLeft(now: number): number {
    return 1 - this.elapsedMs(now) / this.tapTimeMs;
  }

  /** The pattern went dark: start the first try. */
  startTurn(now: number): void {
    if (this.phase !== 'watch') return;
    this.beginTry(now);
  }

  tap(key: number, now: number): TapResult {
    if (this.phase !== 'turn') return 'ignored';
    if (this.checkTime(now)) return 'timeout';
    if (this.foundKeys.has(key)) return 'ignored';

    if (!this.pattern.has(key)) {
      this.loseLife(key, now);
      return 'wrong';
    }

    this.foundKeys.add(key);
    if (this.remaining > 0) return 'found';
    this.endedAt = now;
    this.phase = 'cleared';
    return 'cleared';
  }

  /** Returns true when time has just run out. */
  checkTime(now: number): boolean {
    if (this.phase !== 'turn' || now - this.startedAt < this.tapTimeMs) return false;
    this.loseLife(null, now);
    return true;
  }

  /** The mistake effect is over: next try with an empty board, or the end. */
  finishMistake(now: number): void {
    if (this.phase !== 'mistake') return;
    if (this.lives === 0) this.phase = 'failed';
    else this.beginTry(now);
  }

  private beginTry(now: number): void {
    this.foundKeys.clear();
    this.wrongKey = null;
    this.startedAt = now;
    this.phase = 'turn';
  }

  private loseLife(wrongKey: number | null, now: number): void {
    this.lives--;
    this.wrongKey = wrongKey;
    this.endedAt = now;
    this.phase = 'mistake';
  }
}
