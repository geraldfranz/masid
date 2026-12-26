import { beforeEach, describe, expect, it } from 'vitest';
import { createPattern } from '../src/core/pattern';
import { Round } from '../src/core/round';

const LIMIT = 5000;
let round: Round;

beforeEach(() => {
  round = new Round([1, 4, 7], LIMIT);
  round.startTurn(1000);
});

describe('round', () => {
  it('ignores taps while the pattern is showing', () => {
    const watching = new Round([1], LIMIT);
    expect(watching.tap(1, 0)).toBe('ignored');
    expect(watching.lives).toBe(3);
  });

  it('is cleared when all keys are found, in any order', () => {
    expect(round.tap(7, 1500)).toBe('found');
    expect(round.tap(1, 2000)).toBe('found');
    expect(round.tap(4, 4800)).toBe('cleared');
    expect(round.phase).toBe('cleared');
    expect(round.elapsedMs(99999)).toBe(3800);
    expect(round.lives).toBe(3);
  });

  it('does nothing when a found key is tapped again', () => {
    round.tap(1, 1100);
    expect(round.tap(1, 1200)).toBe('ignored');
    expect(round.remaining).toBe(2);
    expect(round.lives).toBe(3);
  });

  it('a wrong tap costs a life, clears the board, shows the pattern again and refills the timer', () => {
    round.tap(1, 1100);
    expect(round.tap(0, 2000)).toBe('wrong');
    expect(round.phase).toBe('mistake');
    expect(round.lives).toBe(2);
    expect(round.tap(4, 2100)).toBe('ignored');

    round.finishMistake();
    expect(round.phase).toBe('watch');
    expect(round.found.size).toBe(0);
    expect(round.tap(1, 2700)).toBe('ignored');
    expect(round.checkTime(99999)).toBe(false);
    expect(round.timeLeft(99999)).toBe(1);

    round.startTurn(2900);
    expect(round.phase).toBe('turn');
    expect(round.lives).toBe(2);
    expect(round.timeLeft(2900)).toBe(1);
    [1, 4, 7].forEach((key) => round.tap(key, 3000));
    expect(round.phase).toBe('cleared');
  });

  it('running out of time costs a life and clears the board', () => {
    round.tap(1, 1100);
    expect(round.checkTime(1000 + LIMIT - 1)).toBe(false);
    expect(round.checkTime(1000 + LIMIT)).toBe(true);
    expect(round.lives).toBe(2);
    expect(round.wrongKey).toBeNull();
    expect(round.timeLeft(99999)).toBe(0);
    round.finishMistake();
    expect(round.phase).toBe('watch');
    expect(round.found.size).toBe(0);
  });

  it('counts a tap after the deadline as a timeout, even if the key is right', () => {
    expect(round.tap(1, 1000 + LIMIT)).toBe('timeout');
    expect(round.lives).toBe(2);
  });

  it('fails after three mistakes and keeps the last try for the result', () => {
    round.tap(0, 1100);
    round.finishMistake();
    round.startTurn(2000);
    round.checkTime(2000 + LIMIT);
    round.finishMistake();
    round.startTurn(8000);
    round.tap(4, 8100);
    round.tap(8, 8200);
    expect(round.lives).toBe(0);
    round.finishMistake();

    expect(round.phase).toBe('failed');
    expect([...round.found]).toEqual([4]);
    expect(round.missed).toEqual([1, 7]);
    expect(round.wrongKey).toBe(8);
    expect(round.tap(1, 9100)).toBe('ignored');
  });
});

describe('pattern', () => {
  it('has the right number of different keys, all on the grid', () => {
    for (let n = 0; n < 200; n++) {
      const pattern = createPattern(49, 24);
      expect(new Set(pattern).size).toBe(24);
      expect(pattern.every((key) => key >= 0 && key < 49)).toBe(true);
    }
  });
});
