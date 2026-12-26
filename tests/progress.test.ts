import { describe, expect, it } from 'vitest';
import { clearLevel, isUnlocked, pageCount, pageOf, parseProgress } from '../src/core/progress';

describe('progress', () => {
  it('starts with only level 1 unlocked and both switches on', () => {
    const p = parseProgress(null);
    expect(p).toEqual({ cleared: 0, sound: true, vibration: true });
    expect(isUnlocked(p, 1)).toBe(true);
    expect(isUnlocked(p, 2)).toBe(false);
  });

  it('unlocks the next level, and replaying an old one loses nothing', () => {
    const p = clearLevel(parseProgress('{"cleared":7}'), 8);
    expect(isUnlocked(p, 9)).toBe(true);
    expect(isUnlocked(p, 10)).toBe(false);
    expect(clearLevel(p, 2).cleared).toBe(8);
  });

  it('survives saving and loading', () => {
    const p = { cleared: 12, sound: false, vibration: true };
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });

  it.each(['not json', 'null', '[]', '{"cleared":-3}', '{"cleared":"9"}', '{"cleared":1.5}'])(
    'falls back to level 1 for damaged data: %s',
    (text) => expect(parseProgress(text).cleared).toBe(0),
  );

  it('opens a new page after every 20 levels', () => {
    expect(pageOf(20)).toBe(0);
    expect(pageOf(21)).toBe(1);
    expect(pageCount(parseProgress('{"cleared":19}'))).toBe(1);
    expect(pageCount(parseProgress('{"cleared":20}'))).toBe(2);
  });
});
