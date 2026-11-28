import { TILE_FLOOR, TILE_WALL, type DungeonLayout, type LayoutRoom } from '@tw/game-definitions';

/** A single walled room for tests and the combat sandbox. Coordinates are tile centres. */
export function arenaLayout(w: number, h: number, room: Partial<LayoutRoom> = {}, dungeonId = 'dungeon.tithe_road_catacombs'): DungeonLayout {
  const tiles: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) tiles.push(x === 0 || y === 0 || x === w - 1 || y === h - 1 ? TILE_WALL : TILE_FLOOR);
  return {
    dungeonId, seed: 0, width: w, height: h, tiles,
    rooms: [{ id: 0, defId: 'room.test', type: 'combat', x: 0, y: 0, w, h, doors: [], spawns: [], zones: [], interactables: [], markers: {}, neighbors: [], onMainPath: true, depth: 0, ...room }],
    playerSpawn: { x: 3.5, y: h / 2 },
  };
}

/** The boss arena from the boss bible: 20 × 14 interior, four grave-rows, 24 plots, four headboards. */
export function sextonArena(): DungeonLayout {
  const rows = [3, 6, 9, 12];
  const plots = rows.flatMap((y) => [3, 6, 9, 12, 15, 18].map((x) => ({ x: x + 0.5, y: y + 0.5 })));
  return arenaLayout(22, 16, {
    type: 'boss',
    spawns: [{ enemy: 'boss.sexton', x: 16.5, y: 8, elite: false }],
    markers: { row: rows.map((y) => ({ x: 1.5, y: y + 0.5 })), plot: plots, bell: [{ x: 1.5, y: 8 }] },
    interactables: [0, 1, 2, 3].map((i) => ({ id: `headboard.${i}`, kind: 'headboard' as const, x: 9.5 + i * 3, y: 9.5 })),
  });
}
