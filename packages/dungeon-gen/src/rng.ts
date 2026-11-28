/** Small deterministic PRNG (mulberry32). Integer-only output; never touches Math.random. */
export interface Rng {
  /** Uniform unsigned 32-bit integer. */
  next(): number;
  /** Uniform integer in [0, n). n must be a positive integer below 2^21. */
  int(n: number): number;
  /** In-place Fisher–Yates shuffle. */
  shuffle<T>(items: T[]): T[];
  /** Weighted pick; weights are positive integers. */
  pick<T>(items: readonly T[], weight: (item: T) => number): T;
}

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  // (next * n) < 2^53, so the product and the floor are exact integers.
  const int = (n: number): number => Math.floor((next() * n) / 4294967296);
  return {
    next, int,
    shuffle<T>(items: T[]): T[] {
      for (let i = items.length - 1; i > 0; i--) {
        const j = int(i + 1);
        const tmp = items[i]!; items[i] = items[j]!; items[j] = tmp;
      }
      return items;
    },
    pick<T>(items: readonly T[], weight: (item: T) => number): T {
      let total = 0;
      for (const it of items) total += weight(it);
      let roll = int(total);
      for (const it of items) { roll -= weight(it); if (roll < 0) return it; }
      return items[items.length - 1]!;
    },
  };
}
