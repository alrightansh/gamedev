/** 2:1 dimetric projection. World units are tiles; one tile is a 64×32 px diamond. */
export const TILE_W = 64, TILE_H = 32;

export function worldToScreen(wx: number, wy: number): { x: number; y: number } {
  return { x: (wx - wy) * (TILE_W / 2), y: (wx + wy) * (TILE_H / 2) };
}

export function screenToWorld(sx: number, sy: number): { x: number; y: number } {
  const a = sx / (TILE_W / 2), b = sy / (TILE_H / 2);
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

/** Screen-space direction (right = +x, down = +y) to a world-space direction. */
export function screenDirToWorld(dx: number, dy: number): { x: number; y: number } {
  return { x: dx + dy, y: dy - dx };
}

/** Depth key for anything standing on the ground: further south-east draws later. */
export const depthOf = (wx: number, wy: number): number => (wx + wy) * (TILE_H / 2);
