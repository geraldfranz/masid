/** Picks `count` different keys out of `total`, in random order. */
export function createPattern(total: number, count: number, random: () => number = Math.random): number[] {
  const keys = Array.from({ length: total }, (_, i) => i);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(random() * (total - i));
    [keys[i], keys[j]] = [keys[j]!, keys[i]!];
  }
  return keys.slice(0, count);
}
