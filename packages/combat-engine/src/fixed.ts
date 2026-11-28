/** Fixed-point helpers. Positions are integers in 1/256 of a tile; time is integer ticks at 30 Hz. */
export const FP = 256;
export const TICK_HZ = 30;

export const toFp = (tiles: number): number => Math.round(tiles * FP);
export const msToTicks = (ms: number): number => Math.ceil((ms * TICK_HZ) / 1000);
export const perTick = (tilesPerSecond: number): number => Math.round((tilesPerSecond * FP) / TICK_HZ);

/** Integer square root. Math.sqrt is correctly rounded by IEEE 754, so this is identical on every engine. */
export function isqrt(n: number): number {
  if (n <= 0) return 0;
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}

export const dist = (dx: number, dy: number): number => isqrt(dx * dx + dy * dy);

/** Scale (dx,dy) to length FP. Returns [0,0] for the zero vector. */
export function norm(dx: number, dy: number): [number, number] {
  const len = dist(dx, dy);
  if (len === 0) return [0, 0];
  return [Math.trunc((dx * FP) / len), Math.trunc((dy * FP) / len)];
}

/** cos/sin × 256 for multiples of 22.5°, hard-coded so no trigonometry runs in the simulation. */
const C16 = [256, 237, 181, 98, 0, -98, -181, -237, -256, -237, -181, -98, 0, 98, 181, 237];

/** Rotate a vector by steps × 22.5° (positive = clockwise in world space where +y is south). */
export function rotate16(x: number, y: number, steps: number): [number, number] {
  const i = ((steps % 16) + 16) % 16;
  const c = C16[i]!, s = C16[(i + 12) % 16]!;
  return [Math.trunc((x * c - y * s) / FP), Math.trunc((x * s + y * c) / FP)];
}

export const mulBp = (v: number, bp: number): number => Math.trunc((v * bp) / 10000);
