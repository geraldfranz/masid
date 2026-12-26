import { Haptics, ImpactStyle } from '@capacitor/haptics';
import type { Progress } from '../core/progress';

type Settings = Pick<Progress, 'sound' | 'vibration'>;

/** Short generated tones and vibration. Both follow the switches on the level screen. */
export class Feedback {
  private context: AudioContext | null = null;

  constructor(private readonly settings: () => Settings) {}

  press(): void {
    this.tone(330, 0.05, 0.1);
    this.vibrate(() => Haptics.impact({ style: ImpactStyle.Light }));
  }

  pattern(): void {
    this.tone(520, 0.12, 0.08);
  }

  /** Each found key sounds a little higher than the one before. */
  found(count: number): void {
    this.tone(440 * 2 ** (Math.min(count, 24) / 12), 0.09, 0.14);
    this.vibrate(() => Haptics.impact({ style: ImpactStyle.Light }));
  }

  mistake(): void {
    this.tone(150, 0.28, 0.12, 0, 'square');
    this.vibrate(() => Haptics.vibrate({ duration: 180 }));
  }

  cleared(): void {
    [523, 659, 784, 1047].forEach((hz, i) => this.tone(hz, 0.16, 0.13, i * 0.07));
    this.vibrate(() => Haptics.impact({ style: ImpactStyle.Heavy }));
  }

  private vibrate(run: () => Promise<void>): void {
    // Rejects on devices without a vibration motor, which is fine.
    if (this.settings().vibration) run().catch(() => {});
  }

  private tone(hz: number, seconds: number, volume: number, delay = 0, type: OscillatorType = 'triangle'): void {
    if (!this.settings().sound || !window.AudioContext) return;
    this.context ??= new AudioContext();
    if (this.context.state !== 'running') void this.context.resume();

    const start = this.context.currentTime + delay;
    const oscillator = new OscillatorNode(this.context, { type, frequency: hz });
    const gain = new GainNode(this.context, { gain: 0 });
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  }
}
