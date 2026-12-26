import { REPLAY } from './timings';

export interface LevelSpec {
  level: number;
  /** Keys per side of the square grid. */
  grid: number;
  /** How many keys light up. */
  keys: number;
  visibleMs: number;
  /** The quick look at the same pattern after a mistake. */
  replayMs: number;
  tapTimeMs: number;
}

interface LevelRow {
  from: number;
  to: number;
  grid: number;
  keys: [first: number, last: number];
  visibleMs: [first: number, last: number];
}

/** Values move evenly from the first to the last number within each row. */
export const LEVEL_ROWS: readonly LevelRow[] = [
  { from: 1, to: 5, grid: 3, keys: [2, 4], visibleMs: [1500, 1100] },
  { from: 6, to: 12, grid: 4, keys: [4, 6], visibleMs: [1400, 1000] },
  { from: 13, to: 20, grid: 5, keys: [6, 9], visibleMs: [1300, 900] },
  { from: 21, to: 30, grid: 6, keys: [8, 12], visibleMs: [1200, 800] },
  { from: 31, to: 50, grid: 7, keys: [11, 18], visibleMs: [1100, 600] },
];

/** After the last row the grid stays the same and only these values change. */
const ENDLESS = { levelsPerExtraKey: 10, maxKeys: 24, visibleStepMs: 3, minVisibleMs: 450 };

const TAP_TIME = { baseMs: 2000, perKeyMs: [1100, 550] as const, lastLevel: 50 };

const mix = (first: number, last: number, t: number) => first + (last - first) * t;

export function levelSpec(level: number): LevelSpec {
  const lastRow = LEVEL_ROWS[LEVEL_ROWS.length - 1]!;
  const row = LEVEL_ROWS.find((r) => level <= r.to) ?? lastRow;
  const t = Math.min(1, (level - row.from) / (row.to - row.from));
  const extraLevels = Math.max(0, level - lastRow.to);

  const keys = Math.min(
    ENDLESS.maxKeys,
    Math.round(mix(...row.keys, t)) + Math.floor(extraLevels / ENDLESS.levelsPerExtraKey),
  );
  const visibleMs = Math.max(
    ENDLESS.minVisibleMs,
    Math.round(mix(...row.visibleMs, t)) - extraLevels * ENDLESS.visibleStepMs,
  );
  const perKeyMs = mix(...TAP_TIME.perKeyMs, Math.min(1, (level - 1) / (TAP_TIME.lastLevel - 1)));

  return {
    level,
    grid: row.grid,
    keys,
    visibleMs,
    replayMs: Math.max(REPLAY.minMs, Math.round(visibleMs * REPLAY.share)),
    tapTimeMs: Math.round(TAP_TIME.baseMs + perKeyMs * keys),
  };
}
