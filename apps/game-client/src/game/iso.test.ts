import { describe, expect, it } from 'vitest';
import { depthOf, screenDirToWorld, screenToWorld, worldToScreen } from './iso';

describe('isometric projection', () => {
  it('round-trips world → screen → world', () => {
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [12.5, 7.25], [139, 111]] as const) {
      const s = worldToScreen(x, y);
      const w = screenToWorld(s.x, s.y);
      expect(w.x).toBeCloseTo(x, 9); expect(w.y).toBeCloseTo(y, 9);
    }
  });
  it('projects a tile to a 64×32 diamond', () => {
    expect(worldToScreen(1, 0)).toEqual({ x: 32, y: 16 });
    expect(worldToScreen(0, 1)).toEqual({ x: -32, y: 16 });
    expect(worldToScreen(1, 1)).toEqual({ x: 0, y: 32 });
  });
  it('maps screen directions to world directions', () => {
    expect(screenDirToWorld(0, -1)).toEqual({ x: -1, y: -1 }); // up
    expect(screenDirToWorld(1, 0)).toEqual({ x: 1, y: -1 }); // right
    expect(screenDirToWorld(0, 1)).toEqual({ x: 1, y: 1 }); // down
  });
  it('orders depth south-east', () => {
    expect(depthOf(3, 3)).toBeGreaterThan(depthOf(2, 3));
    expect(depthOf(2, 3)).toBe(depthOf(3, 2));
  });
});
