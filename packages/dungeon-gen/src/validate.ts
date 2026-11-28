import { TILE_CRACKED, TILE_FLOOR, type DungeonLayout } from '@tw/game-definitions';

const CRACKED = TILE_CRACKED, FLOOR = TILE_FLOOR;

function flood(layout: DungeonLayout, throughCracked: boolean): Uint8Array {
  const { width, height, tiles } = layout;
  const seen = new Uint8Array(width * height);
  const open = (i: number): boolean => tiles[i] === FLOOR || (throughCracked && tiles[i] === CRACKED);
  const sx = Math.floor(layout.playerSpawn.x), sy = Math.floor(layout.playerSpawn.y);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height || !open(sy * width + sx)) return seen;
  const stack = [sy * width + sx];
  seen[stack[0]!] = 1;
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width, y = (i - x) / width;
    const visit = (nx: number, ny: number): void => {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) return;
      const n = ny * width + nx;
      if (!seen[n] && open(n)) { seen[n] = 1; stack.push(n); }
    };
    visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1);
  }
  return seen;
}

/** Structural checks on a generated layout. Returns human-readable problems; empty means valid. */
export function validateLayout(layout: DungeonLayout): string[] {
  const errors: string[] = [];
  const { width, height, tiles, rooms } = layout;
  if (tiles.length !== width * height) return [`tiles length ${tiles.length} != ${width}×${height}`];
  const walkable = (i: number): boolean => tiles[i] === FLOOR || tiles[i] === CRACKED;

  for (let x = 0; x < width; x++) if (walkable(x) || walkable((height - 1) * width + x)) { errors.push('walkable tile on the top or bottom map border'); break; }
  for (let y = 0; y < height; y++) if (walkable(y * width) || walkable(y * width + width - 1)) { errors.push('walkable tile on the left or right map border'); break; }

  const reach = flood(layout, true);
  if (!reach[Math.floor(layout.playerSpawn.y) * width + Math.floor(layout.playerSpawn.x)]) errors.push('player spawn is not on a floor tile');
  for (let i = 0; i < tiles.length; i++) if (walkable(i) && !reach[i]) { errors.push(`unreachable walkable tile at ${i % width},${Math.floor(i / width)}`); break; }
  const strict = flood(layout, false);

  const onFloor = (what: string, x: number, y: number): void => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= width || ty >= height) { errors.push(`${what} is outside the map`); return; }
    const i = ty * width + tx;
    if (tiles[i] !== FLOOR) errors.push(`${what} is not on a floor tile`);
    else if (!reach[i]) errors.push(`${what} is unreachable`);
  };

  const ids = new Set<string>();
  rooms.forEach((r, index) => {
    const tag = `room ${r.id} (${r.defId})`;
    if (r.id !== index) errors.push(`${tag}: id does not match its index`);
    if (r.x < 0 || r.y < 0 || r.x + r.w > width || r.y + r.h > height) errors.push(`${tag}: outside the map`);
    for (const o of rooms) if (o.id > r.id && r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h) errors.push(`${tag}: overlaps room ${o.id}`);

    let reached = false, sealedReach = false;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = y * width + x;
      if (tiles[i] === FLOOR && reach[i]) reached = true;
      if (tiles[i] === FLOOR && strict[i]) sealedReach = true;
    }
    if (!reached) errors.push(`${tag}: not reachable from the player spawn`);
    if (r.type === 'secret' && sealedReach) errors.push(`${tag}: secret room is reachable without breaking a cracked wall`);
    if (r.type !== 'secret' && !sealedReach) errors.push(`${tag}: only reachable through a cracked wall`);

    if (r.type !== 'secret' && r.doors.length === 0) errors.push(`${tag}: has no doors`);
    for (const d of r.doors) {
      if (tiles[d.y * width + d.x] !== FLOOR) errors.push(`${tag}: door ${d.x},${d.y} is not a floor tile`);
      const onEdge = d.x === r.x || d.x === r.x + r.w - 1 || d.y === r.y || d.y === r.y + r.h - 1;
      if (!onEdge) errors.push(`${tag}: door ${d.x},${d.y} is not in the room's wall line`);
    }
    for (const s of r.spawns) onFloor(`${tag}: spawn ${s.enemy}`, s.x, s.y);
    for (const z of r.zones) onFloor(`${tag}: zone ${z.zone}`, z.x, z.y);
    for (const it of r.interactables) {
      onFloor(`${tag}: interactable ${it.id}`, it.x, it.y);
      if (ids.has(it.id)) errors.push(`${tag}: duplicate interactable id ${it.id}`);
      ids.add(it.id);
    }
    for (const [name, points] of Object.entries(r.markers)) for (const p of points) onFloor(`${tag}: marker ${name}`, p.x, p.y);
    for (const n of r.neighbors) {
      const other = rooms[n];
      if (!other) errors.push(`${tag}: unknown neighbour ${n}`);
      else if (!other.neighbors.includes(r.id)) errors.push(`${tag}: neighbour ${n} does not link back`);
    }
    const noSpawnTypes = ['entry', 'rest', 'treasure', 'lore', 'secret'];
    if (noSpawnTypes.includes(r.type) && r.spawns.length) errors.push(`${tag}: ${r.type} rooms must not have spawns`);
  });

  const bosses = rooms.filter((r) => r.type === 'boss');
  if (bosses.length !== 1) errors.push(`expected exactly one boss room, found ${bosses.length}`);
  const boss = bosses[0];
  if (boss) {
    if (!boss.onMainPath) errors.push('boss room is not on the main path');
    if (boss.spawns.length !== 1) errors.push(`boss room must have exactly one spawn, found ${boss.spawns.length}`);
    for (const r of rooms) if (r.onMainPath && r.id !== boss.id && r.depth >= boss.depth) errors.push(`main-path room ${r.id} is as deep as the boss room`);
  }
  const entries = rooms.filter((r) => r.type === 'entry');
  if (entries.length !== 1 || entries[0]!.depth !== 0) errors.push('expected exactly one entry room at depth 0');
  return errors;
}
