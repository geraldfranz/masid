import { describe, expect, it } from 'vitest';
import { LEVEL_ROWS, levelSpec } from '../src/config/levels';

describe('level table', () => {
  it.each([
    [1, 3, 2, 1500],
    [5, 3, 4, 1100],
    [6, 4, 4, 1400],
    [12, 4, 6, 1000],
    [13, 5, 6, 1300],
    [20, 5, 9, 900],
    [21, 6, 8, 1200],
    [30, 6, 12, 800],
    [31, 7, 11, 1100],
    [50, 7, 18, 600],
  ])('level %i: grid %i, %i keys, visible %i ms', (level, grid, keys, visibleMs) => {
    expect(levelSpec(level)).toMatchObject({ grid, keys, visibleMs });
  });

  it('matches the design: level 8 has 5 keys', () => {
    expect(levelSpec(8)).toMatchObject({ grid: 4, keys: 5 });
  });

  it('covers every level without gaps between rows', () => {
    LEVEL_ROWS.slice(1).forEach((row, i) => expect(row.from).toBe(LEVEL_ROWS[i]!.to + 1));
  });

  it('keeps growing after level 50, up to its limits', () => {
    expect(levelSpec(51)).toMatchObject({ grid: 7, keys: 18, visibleMs: 597 });
    expect(levelSpec(60)).toMatchObject({ grid: 7, keys: 19, visibleMs: 570 });
    expect(levelSpec(500)).toMatchObject({ grid: 7, keys: 24, visibleMs: 450 });
  });

  it.each([
    [1, 525],
    [8, 443],
    [20, 315],
    [50, 250],
    [500, 250],
  ])('level %i: the replay after a mistake lasts %i ms', (level, replayMs) => {
    expect(levelSpec(level).replayMs).toBe(replayMs);
  });

  it('gives 2 s plus a shrinking allowance per key', () => {
    expect(levelSpec(1).tapTimeMs).toBe(2000 + 2 * 1100);
    expect(levelSpec(50).tapTimeMs).toBe(2000 + 18 * 550);
    expect(levelSpec(60).tapTimeMs).toBe(2000 + 19 * 550);
  });
});
