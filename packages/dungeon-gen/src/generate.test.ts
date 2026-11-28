import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTENT_ROOT } from '@tw/content-validation';
import {
  DungeonSchema, EncounterTableSchema, RoomSchema, TILE_CRACKED, TILE_FLOOR, TILE_WALL,
  type Definitions, type RoomDef,
} from '@tw/game-definitions';
import { CELL, generateDungeon, validateLayout } from './index';

const DUNGEON = 'dungeon.tithe_road_catacombs';

function readDir<T extends { id: string }>(dir: string, parse: (raw: unknown) => T): Record<string, T> {
  const out: Record<string, T> = {};
  for (const file of readdirSync(join(CONTENT_ROOT, dir)).filter((f) => f.endsWith('.json')).sort()) {
    const data: unknown = JSON.parse(readFileSync(join(CONTENT_ROOT, dir, file), 'utf8'));
    for (const raw of Array.isArray(data) ? data : [data]) { const def = parse(raw); out[def.id] = def; }
  }
  return out;
}

// Only the tables the generator reads; the rest of the content is authored elsewhere.
const defs: Definitions = {
  abilities: {}, statuses: {}, zones: {}, enemies: {}, classes: {}, strings: {},
  rooms: readDir('rooms', (r) => RoomSchema.parse(r)),
  encounters: readDir('encounters', (r) => EncounterTableSchema.parse(r)),
  dungeons: readDir('dungeons', (r) => DungeonSchema.parse(r)),
};
const dungeon = defs.dungeons[DUNGEON]!;

describe('room definitions', () => {
  const pool = [dungeon.entryRoom, dungeon.bossRoom, ...dungeon.rooms].map((id) => defs.rooms[id]!);

  it('covers the required room types', () => {
    const count = (type: string): number => pool.filter((r) => r.type === type).length;
    expect(pool.length).toBeGreaterThanOrEqual(14);
    expect(count('entry')).toBe(1);
    expect(count('combat')).toBeGreaterThanOrEqual(4);
    expect(count('hazard')).toBeGreaterThanOrEqual(2);
    expect(count('elite')).toBeGreaterThanOrEqual(2);
    expect(count('treasure')).toBe(1);
    expect(count('secret')).toBe(1);
    expect(count('lore')).toBeGreaterThanOrEqual(2);
    expect(count('rest')).toBe(1);
    expect(count('boss')).toBe(1);
  });

  const floorConnected = (room: RoomDef): boolean => {
    const h = room.grid.length, w = room.grid[0]!.length;
    const open = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && room.grid[y]![x] !== '#' && room.grid[y]![x] !== ' ';
    let total = 0, start: [number, number] | null = null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y)) { total++; start ??= [x, y]; }
    const seen = new Set<string>([start!.join()]);
    const stack = [start!];
    while (stack.length) {
      const [x, y] = stack.pop()!;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as [number, number][])
        if (open(nx, ny) && !seen.has(`${nx},${ny}`)) { seen.add(`${nx},${ny}`); stack.push([nx, ny]); }
    }
    return seen.size === total;
  };

  it.each(pool.map((r) => [r.id, r] as const))('%s is well formed', (_id, room) => {
    const h = room.grid.length, w = room.grid[0]!.length;
    expect(room.grid.every((row) => row.length === w)).toBe(true);
    expect(w).toBeLessThanOrEqual(CELL - 6);
    expect(h).toBeLessThanOrEqual(CELL - 6);
    expect(floorConnected(room)).toBe(true);
    const walkable = (x: number, y: number): boolean => room.grid[y]![x] !== '#' && room.grid[y]![x] !== ' ';
    // Each door socket sits in the wall line, clear of the corners, with two open tiles behind it.
    for (const [side, offset] of Object.entries(room.doors)) {
      const along = side === 'N' || side === 'S' ? w : h;
      expect(offset).toBeGreaterThanOrEqual(1);
      expect(offset + 1).toBeLessThanOrEqual(along - 2);
      for (let i = 0; i < 2; i++) for (let depth = 1; depth <= 2; depth++) {
        const [x, y] = side === 'N' ? [offset + i, depth] : side === 'S' ? [offset + i, h - 1 - depth] : side === 'W' ? [depth, offset + i] : [w - 1 - depth, offset + i];
        expect(walkable(x, y), `${room.id} ${side} door clearance at ${x},${y}`).toBe(true);
      }
    }
    if (room.type !== 'boss') expect(Object.keys(room.doors).sort()).toEqual(['E', 'N', 'S', 'W']);
  });
});

describe('generateDungeon', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    const a = generateDungeon(defs, DUNGEON, 1186);
    const b = generateDungeon(defs, DUNGEON, 1186);
    expect(b).toEqual(a);
    expect(JSON.stringify(generateDungeon(defs, DUNGEON, 1187))).not.toBe(JSON.stringify(a));
  });

  it('produces a valid layout for 5,000 seeds', () => {
    const failures: string[] = [];
    for (let seed = 0; seed < 5000; seed++) {
      const errors = validateLayout(generateDungeon(defs, DUNGEON, seed));
      if (errors.length) failures.push(`seed ${seed}: ${errors.slice(0, 3).join('; ')}`);
      if (failures.length >= 5) break;
    }
    expect(failures).toEqual([]);
  }, 60_000);

  it('follows the dungeon definition: room counts, types and order', () => {
    for (let seed = 100; seed < 400; seed++) {
      const layout = generateDungeon(defs, DUNGEON, seed);
      const main = layout.rooms.filter((r) => r.onMainPath).sort((a, b) => a.depth - b.depth);
      const side = layout.rooms.filter((r) => !r.onMainPath);
      expect(main.length).toBeGreaterThanOrEqual(dungeon.mainPath.min);
      expect(main.length).toBeLessThanOrEqual(dungeon.mainPath.max);
      expect(main.map((r) => r.depth)).toEqual(main.map((_, i) => i));
      expect(main[0]!.type).toBe('entry');
      expect(main[1]!.type).toBe('combat');
      expect(main[main.length - 2]!.type).toBe('rest');
      expect(main[main.length - 1]!.type).toBe('boss');
      for (const r of main.slice(1, -2)) expect(['combat', 'hazard', 'elite']).toContain(r.type);
      const sideCount = (type: string): number => side.filter((r) => r.type === type).length;
      expect(sideCount('treasure')).toBe(dungeon.branches.treasure);
      expect(sideCount('secret')).toBe(dungeon.branches.secret);
      expect(sideCount('lore')).toBe(dungeon.branches.lore);
      expect(sideCount('elite')).toBe(dungeon.branches.elite);
      expect(side.length).toBe(4 + 1);
      for (const r of side) {
        expect(r.neighbors.length).toBe(1);
        expect(layout.rooms[r.neighbors[0]!]!.onMainPath).toBe(true);
        expect(r.depth).toBe(layout.rooms[r.neighbors[0]!]!.depth + 1);
      }
      expect(layout.width % CELL).toBe(0);
      expect(layout.width).toBeLessThanOrEqual(5 * CELL);
      expect(layout.height).toBeLessThanOrEqual(4 * CELL);
    }
  });

  it('fills encounters from the table within budget', () => {
    const table = defs.encounters[dungeon.encounterTable]!;
    const cost = Object.fromEntries(table.enemies.map((e) => [e.enemy, e]));
    for (let seed = 0; seed < 200; seed++) {
      for (const room of generateDungeon(defs, DUNGEON, seed).rooms) {
        const regular = room.spawns.filter((s) => !s.elite);
        const elite = room.spawns.filter((s) => s.elite);
        if (room.type === 'boss') { expect(room.spawns).toEqual([{ enemy: dungeon.boss, x: expect.any(Number), y: expect.any(Number), elite: false }]); continue; }
        if (room.type === 'combat' || room.type === 'hazard' || room.type === 'elite') {
          const budget = table.budgets[room.type]!.base + table.budgets[room.type]!.perDepth * room.depth;
          expect(regular.length).toBeGreaterThan(0);
          expect(regular.reduce((sum, s) => sum + cost[s.enemy]!.cost, 0)).toBeLessThanOrEqual(budget);
          for (const s of regular) expect(cost[s.enemy]!.minDepth).toBeLessThanOrEqual(room.depth);
          expect(elite.length).toBe(room.type === 'elite' ? 1 : 0);
          if (elite[0]) expect(table.elites).toContain(elite[0].enemy);
          const spots = new Set(room.spawns.map((s) => `${s.x},${s.y}`));
          expect(spots.size).toBe(room.spawns.length);
        } else expect(room.spawns).toEqual([]);
      }
    }
  });

  it('hides the secret room behind a cracked wall and gives every other link a two-tile door', () => {
    const layout = generateDungeon(defs, DUNGEON, 7);
    const secret = layout.rooms.find((r) => r.type === 'secret')!;
    const parent = layout.rooms[secret.neighbors[0]!]!;
    const cracked = layout.tiles.map((t, i) => (t === TILE_CRACKED ? i : -1)).filter((i) => i >= 0);
    expect(cracked.length).toBe(2);
    for (const i of cracked) {
      const x = i % layout.width, y = Math.floor(i / layout.width);
      expect(x === parent.x || x === parent.x + parent.w - 1 || y === parent.y || y === parent.y + parent.h - 1).toBe(true);
    }
    expect(secret.doors.length).toBe(2);
    for (const room of layout.rooms) {
      const links = room.neighbors.length - (room.id === parent.id ? 1 : 0);
      expect(room.doors.length).toBe(links * 2);
    }
    expect(secret.interactables.map((i) => i.kind).sort()).toEqual(['lore', 'treasure']);
    expect(secret.interactables.find((i) => i.kind === 'lore')!.ref).toBe('lore.tithe_road.second_hand');
  });

  it('builds the boss arena as authored', () => {
    const layout = generateDungeon(defs, DUNGEON, 42);
    const boss = layout.rooms.find((r) => r.type === 'boss')!;
    expect([boss.w, boss.h]).toEqual([22, 16]);
    const rows = boss.markers.row!, plots = boss.markers.plot!;
    expect(rows.length).toBe(4);
    expect(plots.length).toBe(24);
    expect(boss.markers.bell!.length).toBe(1);
    // Grave-rows run west–east at interior y = 3, 6, 9, 12, six plots each, the row marker at the west end.
    expect(rows.map((r) => r.y - boss.y - 0.5)).toEqual([3, 6, 9, 12]);
    for (const row of rows) {
      const inRow = plots.filter((p) => p.y === row.y);
      expect(inRow.length).toBe(6);
      expect(Math.min(...inRow.map((p) => p.x))).toBeGreaterThan(row.x);
    }
    expect(boss.interactables.filter((i) => i.kind === 'headboard').length).toBe(4);
    expect(boss.interactables.filter((i) => i.kind === 'exit').length).toBe(1);
    expect(boss.spawns[0]!.enemy).toBe('boss.sexton');
    // One door, on the west wall, two tiles wide; the rest of the perimeter is solid.
    expect(boss.doors.length).toBe(2);
    for (const d of boss.doors) expect(d.x).toBe(boss.x);
    let perimeterFloor = 0;
    for (let y = boss.y; y < boss.y + boss.h; y++) for (let x = boss.x; x < boss.x + boss.w; x++) {
      const edge = x === boss.x || x === boss.x + boss.w - 1 || y === boss.y || y === boss.y + boss.h - 1;
      const t = layout.tiles[y * layout.width + x];
      if (edge && t === TILE_FLOOR) perimeterFloor++;
      if (edge && t !== TILE_FLOOR) expect(t).toBe(TILE_WALL);
    }
    expect(perimeterFloor).toBe(2);
  });

  it('starts the player on the entry room spawn tile', () => {
    const layout = generateDungeon(defs, DUNGEON, 3);
    const entry = layout.rooms[0]!;
    expect(entry.type).toBe('entry');
    expect(layout.playerSpawn).toEqual({ x: entry.x + 6.5, y: entry.y + 5.5 });
  });
});

describe('validateLayout', () => {
  it('reports broken layouts', () => {
    const layout = generateDungeon(defs, DUNGEON, 11);
    const walled = structuredClone(layout);
    for (const d of walled.rooms.find((r) => r.type === 'boss')!.doors) walled.tiles[d.y * walled.width + d.x] = TILE_WALL;
    expect(validateLayout(walled).length).toBeGreaterThan(0);

    const opened = structuredClone(layout);
    opened.tiles = opened.tiles.map((t) => (t === TILE_CRACKED ? TILE_FLOOR : t));
    expect(validateLayout(opened).some((e) => e.includes('secret'))).toBe(true);

    const misplaced = structuredClone(layout);
    misplaced.rooms[1]!.spawns.push({ enemy: 'enemy.prickling', x: 0.5, y: 0.5, elite: false });
    expect(validateLayout(misplaced).some((e) => e.includes('spawn'))).toBe(true);
  });
});
