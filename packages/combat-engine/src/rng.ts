/** xoshiro128** with named substreams. State is four uint32 kept in a plain array so it snapshots as JSON. */
export type RngState = [number, number, number, number];

function fnv1a(text: string, seed: number): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h;
}

function splitmix(a: number): () => number {
  return () => {
    a = (a + 0x9e3779b9) >>> 0;
    let z = a;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
}

export function makeStream(seed: number, name: string): RngState {
  const next = splitmix(fnv1a(name, seed >>> 0));
  return [next() | 1, next(), next(), next()];
}

const rotl = (x: number, k: number): number => ((x << k) | (x >>> (32 - k))) >>> 0;

export function nextU32(s: RngState): number {
  const result = Math.imul(rotl(Math.imul(s[1], 5) >>> 0, 7), 9) >>> 0;
  const t = (s[1] << 9) >>> 0;
  s[2] = (s[2] ^ s[0]) >>> 0; s[3] = (s[3] ^ s[1]) >>> 0; s[1] = (s[1] ^ s[2]) >>> 0; s[0] = (s[0] ^ s[3]) >>> 0;
  s[2] = (s[2] ^ t) >>> 0; s[3] = rotl(s[3], 11);
  return result;
}

/** Uniform integer in [0, n). n must be below 2^21 so the product stays exact. */
export const randInt = (s: RngState, n: number): number => Math.floor((nextU32(s) * n) / 4294967296);
export const chanceBp = (s: RngState, bp: number): boolean => randInt(s, 10000) < bp;
