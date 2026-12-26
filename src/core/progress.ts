export interface Progress {
  /** Highest cleared level. 0 means none yet. */
  cleared: number;
  sound: boolean;
  vibration: boolean;
}

export const LEVELS_PER_PAGE = 20;

export const nextLevel = (p: Progress) => p.cleared + 1;
export const isUnlocked = (p: Progress, level: number) => level <= nextLevel(p);
export const pageOf = (level: number) => Math.floor((level - 1) / LEVELS_PER_PAGE);
export const pageCount = (p: Progress) => pageOf(nextLevel(p)) + 1;

export function clearLevel(p: Progress, level: number): Progress {
  return { ...p, cleared: Math.max(p.cleared, level) };
}

/** Reads saved data. Anything missing or damaged falls back to its default. */
export function parseProgress(text: string | null): Progress {
  let saved: Partial<Record<keyof Progress, unknown>> = {};
  try {
    const value: unknown = JSON.parse(text ?? '{}');
    if (value && typeof value === 'object') saved = value;
  } catch {
    // Damaged data: use the defaults.
  }
  const { cleared, sound, vibration } = saved;
  return {
    cleared: Number.isSafeInteger(cleared) && (cleared as number) > 0 ? (cleared as number) : 0,
    sound: sound !== false,
    vibration: vibration !== false,
  };
}
