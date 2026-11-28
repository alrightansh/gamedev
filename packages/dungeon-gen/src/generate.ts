import {
  TILE_CRACKED, TILE_FLOOR, TILE_VOID, TILE_WALL,
  type Definitions, type DungeonDef, type DungeonLayout, type EncounterTableDef, type InteractableKind, type LayoutRoom, type RoomDef, type RoomType,
} from '@tw/game-definitions';
import { makeRng, type Rng } from './rng';

// Local copies: these are read in the hot tile loops.
const CRACKED = TILE_CRACKED, FLOOR = TILE_FLOOR, VOID = TILE_VOID, WALL = TILE_WALL;

/** Edge length, in tiles, of one coarse layout cell. Every room is centred in its own cell. */
export const CELL = 28;
/** Largest room (walls included) that fits a cell while leaving a 3-tile margin for corridors. */
export const MAX_ROOM = CELL - 6;
/** Corridors and door openings are this many tiles wide. */
export const DOOR_WIDTH = 2;
/** The planned cell grid never exceeds this bounding box, which bounds the map at 140 × 112 tiles. */
const MAX_CELLS_X = 5, MAX_CELLS_Y = 4;
const MAX_PLAN_ATTEMPTS = 500;

type Side = 'N' | 'E' | 'S' | 'W';
const DIRS: readonly { side: Side; opp: Side; dx: number; dy: number }[] = [
  { side: 'N', opp: 'S', dx: 0, dy: -1 },
  { side: 'E', opp: 'W', dx: 1, dy: 0 },
  { side: 'S', opp: 'N', dx: 0, dy: 1 },
  { side: 'W', opp: 'E', dx: -1, dy: 0 },
];

interface Link { side: Side; to: number; secret: boolean }
interface PlanNode { type: RoomType; cx: number; cy: number; links: Link[]; onMainPath: boolean; depth: number }

const SYMBOL_INTERACTABLE: Record<string, InteractableKind> = { t: 'treasure', l: 'lore', w: 'waystone', x: 'exit', h: 'headboard' };
const SYMBOL_ZONE: Record<string, string> = { g: 'zone.open_grave', b: 'zone.briar_patch' };
const SYMBOL_MARKER: Record<string, string> = { o: 'plot', r: 'row', k: 'bell' };

/** Deterministically generate a dungeon layout: plan a room graph on a cell grid, then stamp rooms and corridors. */
export function generateDungeon(defs: Definitions, dungeonId: string, seed: number): DungeonLayout {
  const dungeon = defs.dungeons[dungeonId];
  if (!dungeon) throw new Error(`unknown dungeon "${dungeonId}"`);
  const table = defs.encounters[dungeon.encounterTable];
  if (!table) throw new Error(`unknown encounter table "${dungeon.encounterTable}"`);
  if (dungeon.mainPath.min < 3) throw new Error('mainPath.min must be at least 3 (entry, rest, boss)');
  const rng = makeRng(seed);

  let plan: PlanNode[] | null = null;
  for (let attempt = 0; attempt < MAX_PLAN_ATTEMPTS && !plan; attempt++) plan = tryPlan(dungeon, rng);
  if (!plan) throw new Error(`could not plan dungeon "${dungeonId}" for seed ${seed}`);

  const roomDefs = chooseRoomDefs(defs, dungeon, plan, rng);
  return stamp(dungeon, table, plan, roomDefs, seed, rng);
}

// ---------- 1. Graph on a cell grid ----------

function tryPlan(dungeon: DungeonDef, rng: Rng): PlanNode[] | null {
  const mainCount = dungeon.mainPath.min + rng.int(dungeon.mainPath.max - dungeon.mainPath.min + 1);
  const middle = mainCount - 3;
  const types: RoomType[] = ['entry'];
  let eliteOnPath = false;
  for (let i = 0; i < middle; i++) {
    if (i === 0) { types.push('combat'); continue; }
    const options: { type: RoomType; weight: number }[] = [{ type: 'combat', weight: 5 }, { type: 'hazard', weight: 3 }];
    if (!eliteOnPath && i >= 2) options.push({ type: 'elite', weight: 2 });
    const choice = rng.pick(options, (o) => o.weight).type;
    if (choice === 'elite') eliteOnPath = true;
    types.push(choice);
  }
  if (middle >= 2 && !types.includes('hazard')) {
    const slots: number[] = [];
    for (let i = 2; i <= middle; i++) if (types[i] === 'combat') slots.push(i);
    if (slots.length) types[slots[rng.int(slots.length)]!] = 'hazard';
  }
  types.push('rest', 'boss');

  const nodes: PlanNode[] = [];
  const taken = new Set<string>();
  const key = (x: number, y: number): string => `${x},${y}`;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  const fits = (x: number, y: number): boolean =>
    Math.max(maxX, x) - Math.min(minX, x) < MAX_CELLS_X && Math.max(maxY, y) - Math.min(minY, y) < MAX_CELLS_Y;
  const free = (x: number, y: number): boolean => !taken.has(key(x, y)) && fits(x, y);
  const place = (type: RoomType, x: number, y: number, onMainPath: boolean, depth: number): number => {
    nodes.push({ type, cx: x, cy: y, links: [], onMainPath, depth });
    taken.add(key(x, y));
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    return nodes.length - 1;
  };
  const connect = (a: number, b: number, dir: (typeof DIRS)[number], secret: boolean): void => {
    nodes[a]!.links.push({ side: dir.side, to: b, secret });
    nodes[b]!.links.push({ side: dir.opp, to: a, secret });
  };

  // Main path: a self-avoiding walk. The boss arena has a single west door, so the last step is always east.
  place('entry', 0, 0, true, 0);
  const restIndex = types.length - 2;
  for (let i = 1; i <= restIndex; i++) {
    const prev = nodes[i - 1]!;
    let options = DIRS.filter((d) => free(prev.cx + d.dx, prev.cy + d.dy));
    if (i === restIndex) options = options.filter((d) => free(prev.cx + d.dx + 1, prev.cy + d.dy));
    if (!options.length) return null;
    const dir = options[rng.int(options.length)]!;
    place(types[i]!, prev.cx + dir.dx, prev.cy + dir.dy, true, i);
    connect(i - 1, i, dir, false);
  }
  const rest = nodes[restIndex]!;
  if (!free(rest.cx + 1, rest.cy)) return null;
  place('boss', rest.cx + 1, rest.cy, true, restIndex + 1);
  connect(restIndex, restIndex + 1, DIRS[1]!, false);

  // Branches hang off any main-path room except the boss arena.
  const branches: RoomType[] = [];
  const b = dungeon.branches;
  for (let i = 0; i < b.treasure; i++) branches.push('treasure');
  for (let i = 0; i < b.secret; i++) branches.push('secret');
  for (let i = 0; i < b.lore; i++) branches.push('lore');
  for (let i = 0; i < b.elite; i++) branches.push('elite');
  rng.shuffle(branches);
  for (const type of branches) {
    const options: { parent: number; dir: (typeof DIRS)[number] }[] = [];
    for (let parent = 0; parent <= restIndex; parent++) {
      if (type === 'elite' && parent === 0) continue; // no elite next to the first room
      const p = nodes[parent]!;
      for (const dir of DIRS) if (free(p.cx + dir.dx, p.cy + dir.dy)) options.push({ parent, dir });
    }
    if (!options.length) return null;
    const pick = options[rng.int(options.length)]!;
    const p = nodes[pick.parent]!;
    const index = place(type, p.cx + pick.dir.dx, p.cy + pick.dir.dy, false, p.depth + 1);
    connect(pick.parent, index, pick.dir, type === 'secret');
  }

  for (const n of nodes) { n.cx -= minX; n.cy -= minY; }
  return nodes;
}

// ---------- 2. Room definitions ----------

function chooseRoomDefs(defs: Definitions, dungeon: DungeonDef, plan: PlanNode[], rng: Rng): RoomDef[] {
  const used = new Set<string>();
  return plan.map((node) => {
    const ids = node.type === 'entry' ? [dungeon.entryRoom] : node.type === 'boss' ? [dungeon.bossRoom] : dungeon.rooms;
    const fitting: RoomDef[] = [];
    for (const id of ids) {
      const def = defs.rooms[id];
      if (!def) throw new Error(`unknown room "${id}"`);
      if (def.type !== node.type) continue;
      if (def.grid[0]!.length > MAX_ROOM || def.grid.length > MAX_ROOM) throw new Error(`room "${id}" exceeds ${MAX_ROOM}×${MAX_ROOM}`);
      if (node.links.every((l) => def.doors[l.side] !== undefined)) fitting.push(def);
    }
    if (!fitting.length) throw new Error(`no ${node.type} room has doors on sides ${node.links.map((l) => l.side).join('')}`);
    const fresh = fitting.filter((d) => !used.has(d.id));
    const def = rng.pick(fresh.length ? fresh : fitting, (d) => d.weight);
    used.add(def.id);
    return def;
  });
}

// ---------- 3. Tiles, corridors, contents ----------

interface Placed { node: PlanNode; def: RoomDef; ox: number; oy: number; w: number; h: number }

function doorTiles(p: Placed, side: Side): { x: number; y: number }[] {
  const o = p.def.doors[side]!;
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < DOOR_WIDTH; i++) {
    if (side === 'N') out.push({ x: p.ox + o + i, y: p.oy });
    else if (side === 'S') out.push({ x: p.ox + o + i, y: p.oy + p.h - 1 });
    else if (side === 'W') out.push({ x: p.ox, y: p.oy + o + i });
    else out.push({ x: p.ox + p.w - 1, y: p.oy + o + i });
  }
  return out;
}

function stamp(dungeon: DungeonDef, table: EncounterTableDef, plan: PlanNode[], roomDefs: RoomDef[], seed: number, rng: Rng): DungeonLayout {
  let cellsX = 0, cellsY = 0;
  for (const n of plan) { cellsX = Math.max(cellsX, n.cx + 1); cellsY = Math.max(cellsY, n.cy + 1); }
  const width = cellsX * CELL, height = cellsY * CELL;
  const tiles = new Uint8Array(width * height); // VOID
  const at = (x: number, y: number): number => y * width + x;

  const placed: Placed[] = plan.map((node, i) => {
    const def = roomDefs[i]!;
    const w = def.grid[0]!.length, h = def.grid.length;
    return { node, def, w, h, ox: node.cx * CELL + Math.floor((CELL - w) / 2), oy: node.cy * CELL + Math.floor((CELL - h) / 2) };
  });

  const rooms: LayoutRoom[] = [];
  let playerSpawn: { x: number; y: number } | null = null;
  const enemySlots: { x: number; y: number }[][] = [];
  const eliteSlots: { x: number; y: number }[][] = [];
  const bossSlots: ({ x: number; y: number } | null)[] = [];

  placed.forEach((p, id) => {
    const room: LayoutRoom = {
      id, defId: p.def.id, type: p.node.type, x: p.ox, y: p.oy, w: p.w, h: p.h,
      doors: [], spawns: [], zones: [], interactables: [], markers: {},
      neighbors: p.node.links.map((l) => l.to).sort((a, b) => a - b), onMainPath: p.node.onMainPath, depth: p.node.depth,
    };
    const eSlots: { x: number; y: number }[] = [], bigSlots: { x: number; y: number }[] = [];
    let boss: { x: number; y: number } | null = null;
    const counts: Record<string, number> = {};
    for (let ry = 0; ry < p.h; ry++) {
      const row = p.def.grid[ry]!;
      for (let rx = 0; rx < p.w; rx++) {
        const ch = row[rx]!;
        if (ch === ' ') continue;
        const tx = p.ox + rx, ty = p.oy + ry;
        if (ch === '#') { tiles[at(tx, ty)] = WALL; continue; }
        tiles[at(tx, ty)] = FLOOR;
        const pos = { x: tx + 0.5, y: ty + 0.5 };
        if (ch === 'p') { if (p.node.type === 'entry' && !playerSpawn) playerSpawn = pos; }
        else if (ch === 'e') eSlots.push(pos);
        else if (ch === 'E') bigSlots.push(pos);
        else if (ch === 'B') boss = pos;
        else if (SYMBOL_INTERACTABLE[ch]) {
          const kind = SYMBOL_INTERACTABLE[ch]!;
          const n = counts[kind] ?? 0; counts[kind] = n + 1;
          const item: LayoutRoom['interactables'][number] = { id: `r${id}.${kind}.${n}`, kind, x: pos.x, y: pos.y };
          if (kind === 'lore' && p.def.lore) item.ref = p.def.lore;
          room.interactables.push(item);
        } else if (SYMBOL_ZONE[ch]) room.zones.push({ zone: SYMBOL_ZONE[ch]!, x: pos.x, y: pos.y });
        else if (SYMBOL_MARKER[ch]) (room.markers[SYMBOL_MARKER[ch]!] ??= []).push(pos);
        else if (ch !== '.') throw new Error(`room "${p.def.id}": unknown symbol "${ch}"`);
      }
    }
    rooms.push(room); enemySlots.push(eSlots); eliteSlots.push(bigSlots); bossSlots.push(boss);
  });

  // Corridors. Each connection is carved once, from its lower-numbered room.
  const carve = (x0: number, y0: number, x1: number, y1: number): void => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++)
        if (tiles[at(x, y)] === VOID) tiles[at(x, y)] = FLOOR;
  };
  placed.forEach((a, ai) => {
    for (const link of a.node.links) {
      if (link.to < ai) continue;
      const b = placed[link.to]!;
      const opp = DIRS.find((d) => d.side === link.side)!.opp;
      const da = doorTiles(a, link.side), db = doorTiles(b, opp);
      // A secret connection shows cracked wall on the side of the non-secret room.
      const aCracked = link.secret && a.node.type !== 'secret';
      const bCracked = link.secret && b.node.type !== 'secret';
      for (const t of da) tiles[at(t.x, t.y)] = aCracked ? CRACKED : FLOOR;
      for (const t of db) tiles[at(t.x, t.y)] = bCracked ? CRACKED : FLOOR;
      if (!aCracked) rooms[ai]!.doors.push(...da);
      if (!bCracked) rooms[link.to]!.doors.push(...db);

      const last = DOOR_WIDTH - 1;
      if (link.side === 'E' || link.side === 'W') {
        const [west, wd, east, ed] = link.side === 'E' ? [a, da, b, db] : [b, db, a, da];
        const bend = east.node.cx * CELL; // corridor jogs along the cell boundary columns bend-1 and bend
        const yw = wd[0]!.y, ye = ed[0]!.y;
        carve(west.ox + west.w, yw, bend, yw + last);
        carve(bend - 1, Math.min(yw, ye), bend, Math.max(yw, ye) + last);
        carve(bend - 1, ye, east.ox - 1, ye + last);
      } else {
        const [north, nd, south, sd] = link.side === 'S' ? [a, da, b, db] : [b, db, a, da];
        const bend = south.node.cy * CELL;
        const xn = nd[0]!.x, xs = sd[0]!.x;
        carve(xn, north.oy + north.h, xn + last, bend);
        carve(Math.min(xn, xs), bend - 1, Math.max(xn, xs) + last, bend);
        carve(xs, bend - 1, xs + last, south.oy - 1);
      }
    }
  });

  // Wall in everything walkable.
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (tiles[at(x, y)] !== VOID) continue;
    let touches = false;
    for (let dy = -1; dy <= 1 && !touches; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const t = tiles[at(nx, ny)];
      if (t === FLOOR || t === CRACKED) { touches = true; break; }
    }
    if (touches) tiles[at(x, y)] = WALL;
  }

  // Encounters.
  rooms.forEach((room, id) => {
    if (room.type === 'boss') {
      const pos = bossSlots[id] ?? { x: room.x + room.w / 2, y: room.y + room.h / 2 };
      room.spawns.push({ enemy: dungeon.boss, x: pos.x, y: pos.y, elite: false });
      return;
    }
    const budgetDef = table.budgets[room.type];
    if (!budgetDef || (room.type !== 'combat' && room.type !== 'hazard' && room.type !== 'elite')) return;
    const slots = rng.shuffle(enemySlots[id]!.slice());
    if (room.type === 'elite' && table.elites.length) {
      const big = rng.shuffle(eliteSlots[id]!.slice());
      const pos = big.pop() ?? slots.pop();
      if (pos) room.spawns.push({ enemy: table.elites[rng.int(table.elites.length)]!, x: pos.x, y: pos.y, elite: true });
    }
    let budget = budgetDef.base + budgetDef.perDepth * room.depth;
    while (slots.length) {
      const options = table.enemies.filter((e) => e.cost <= budget && e.minDepth <= room.depth);
      if (!options.length) break;
      const choice = rng.pick(options, (e) => e.weight);
      const pos = slots.pop()!;
      room.spawns.push({ enemy: choice.enemy, x: pos.x, y: pos.y, elite: false });
      budget -= choice.cost;
    }
  });

  const entry = rooms[0]!;
  return {
    dungeonId: dungeon.id, seed, width, height, tiles: Array.from(tiles), rooms,
    playerSpawn: playerSpawn ?? { x: entry.x + Math.floor(entry.w / 2) + 0.5, y: entry.y + Math.floor(entry.h / 2) + 0.5 },
  };
}
