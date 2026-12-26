import type { Progress } from '../core/progress';
import type { Feedback } from '../services/feedback';



export interface Screen {
  element: HTMLElement;
  destroy(): void;
}

export interface App {
  readonly progress: Progress;
  readonly feedback: Feedback;
  update(progress: Progress): void;
  play(level: number): void;
  back(): void;
}
