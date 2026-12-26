import { el, keyButton } from './dom';

export type KeyState = 'off' | 'lit' | 'wrong' | 'missed';

/** The tray of keys. It only draws states and reports taps; the rules decide what they mean. */
export class Grid {
  readonly element: HTMLElement;
  private readonly tray: HTMLElement;
  private readonly keys: HTMLButtonElement[];

  constructor(
    readonly size: number,
    onTap: (key: number) => void,
  ) {
    this.keys = Array.from({ length: size * size }, (_, i) => {
      const key = keyButton('grid-key');
      key.setAttribute('aria-label', `Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}`);
      // Pointer taps are handled by the tray. A click with detail 0 comes from a keyboard or screen reader.
      key.addEventListener('click', (e) => {
        if (e.detail === 0) onTap(i);
      });
      return key;
    });
    this.tray = el('div', 'tray', ...this.keys);
    this.tray.dataset.size = String(size);
    this.tray.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const key = this.nearest(e.clientX, e.clientY);
      this.press(key);
      onTap(key);
    });
    this.element = el('div', 'shaker', this.tray);
  }

  set(key: number, state: KeyState): void {
    const node = this.keys[key];
    if (node) node.dataset.state = state;
  }

  setAll(state: KeyState): void {
    this.keys.forEach((_, i) => this.set(i, state));
  }

  setEnabled(enabled: boolean): void {
    this.tray.classList.toggle('is-idle', !enabled);
  }

  shake(): void {
    restartAnimation(this.element, 'is-shaking');
  }

  /** A short wave across the keys, starting at the last tapped one. */
  ripple(from: number): void {
    const row = Math.floor(from / this.size);
    const column = from % this.size;
    this.keys.forEach((key, i) => {
      const distance = Math.hypot(Math.floor(i / this.size) - row, (i % this.size) - column);
      key.style.setProperty('--delay', `${Math.round(distance * 45)}ms`);
    });
    restartAnimation(this.tray, 'is-rippling');
  }

  /** Taps in a gap count toward the nearest key. */
  private nearest(x: number, y: number): number {
    let best = 0;
    let bestDistance = Infinity;
    this.keys.forEach((key, i) => {
      const box = key.getBoundingClientRect();
      const distance = Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2);
      if (distance < bestDistance) [best, bestDistance] = [i, distance];
    });
    return best;
  }

  private press(key: number): void {
    const node = this.keys[key]!;
    node.classList.add('is-pressed');
    const release = () => {
      node.classList.remove('is-pressed');
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  }
}

function restartAnimation(node: HTMLElement, className: string): void {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}
