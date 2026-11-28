import { z } from 'zod';
import {
  AbilitySchema, ClassSchema, DungeonSchema, EncounterTableSchema, EnemySchema, RoomSchema, StatusSchema, StringsSchema, ZoneSchema,
  type AbilityDef, type ClassDef, type DungeonDef, type EncounterTableDef, type EnemyDef, type RoomDef, type RoomType, type StatusDef, type ZoneDef,
} from './schemas';

export * from './schemas';

/** Raw content as parsed JSON, grouped by content directory. */
export interface RawContent {
  abilities: unknown[]; statuses: unknown[]; zones: unknown[]; enemies: unknown[]; classes: unknown[];
  rooms: unknown[]; encounters: unknown[]; dungeons: unknown[]; strings: unknown[];
}

export interface Definitions {
  abilities: Record<string, AbilityDef>; statuses: Record<string, StatusDef>; zones: Record<string, ZoneDef>;
  enemies: Record<string, EnemyDef>; classes: Record<string, ClassDef>; rooms: Record<string, RoomDef>;
  encounters: Record<string, EncounterTableDef>; dungeons: Record<string, DungeonDef>;
  strings: Record<string, string>;
}

export interface ContentIssue { where: string; message: string }

function table<T extends { id: string }>(kind: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>, raw: unknown[], issues: ContentIssue[]): Record<string, T> {
  const out: Record<string, T> = {};
  raw.forEach((r, i) => {
    const res = schema.safeParse(r);
    const label = `${kind}[${(r as { id?: string })?.id ?? i}]`;
    if (!res.success) { for (const e of res.error.issues) issues.push({ where: label, message: `${e.path.join('.')}: ${e.message}` }); return; }
    if (out[res.data.id]) issues.push({ where: label, message: 'duplicate id' });
    out[res.data.id] = res.data;
  });
  return out;
}

/** Parse and cross-check content. Returns definitions plus every issue found (empty = valid). */
export function parseContent(raw: RawContent): { defs: Definitions; issues: ContentIssue[] } {
  const issues: ContentIssue[] = [];
  const defs: Definitions = {
    abilities: table('ability', AbilitySchema, raw.abilities, issues),
    statuses: table('status', StatusSchema, raw.statuses, issues),
    zones: table('zone', ZoneSchema, raw.zones, issues),
    enemies: table('enemy', EnemySchema, raw.enemies, issues),
    classes: table('class', ClassSchema, raw.classes, issues),
    rooms: table('room', RoomSchema, raw.rooms, issues),
    encounters: table('encounter', EncounterTableSchema, raw.encounters, issues),
    dungeons: table('dungeon', DungeonSchema, raw.dungeons, issues),
    strings: {},
  };
  for (const s of raw.strings) {
    const res = StringsSchema.safeParse(s);
    if (!res.success) { issues.push({ where: 'strings', message: res.error.message }); continue; }
    for (const [k, v] of Object.entries(res.data)) {
      if (k in defs.strings) issues.push({ where: `strings[${k}]`, message: 'duplicate string id' });
      defs.strings[k] = v;
    }
  }
  crossCheck(defs, issues);
  return { defs, issues };
}

/** Minimum windup for any enemy attack that deals damage (BOSS_BIBLE telegraph rule T2 floor). */
export const MIN_ENEMY_WINDUP_MS = 400;

function crossCheck(d: Definitions, issues: ContentIssue[]): void {
  const need = (where: string, kind: keyof Definitions, ref: string | undefined) => {
    if (ref !== undefined && !(ref in d[kind])) issues.push({ where, message: `unknown ${kind} reference "${ref}"` });
  };
  const str = (where: string, ref: string | undefined) => {
    if (ref !== undefined && !(ref in d.strings)) issues.push({ where, message: `missing string "${ref}"` });
  };
  for (const a of Object.values(d.abilities)) {
    const w = `ability[${a.id}]`;
    need(w, 'abilities', a.combo?.next); need(w, 'abilities', a.followUp?.ability); need(w, 'statuses', a.hold?.status);
    const total = a.cast.windupMs + a.cast.activeMs + a.cast.recoveryMs;
    for (const e of a.effects) {
      if (e.atMs > total) issues.push({ where: w, message: `effect at ${e.atMs}ms is after the cast ends (${total}ms)` });
      if (e.type === 'hitbox' || e.type === 'projectile') for (const s of e.apply) need(w, 'statuses', s.status);
      if (e.type === 'hitbox') need(w, 'zones', e.zoneAtEnd?.zone);
      if (e.type === 'applyStatus') need(w, 'statuses', e.status);
      if (e.type === 'spawnZone') need(w, 'zones', e.zone);
      if (e.type === 'summon') need(w, 'enemies', e.enemy);
    }
  }
  for (const z of Object.values(d.zones)) {
    const w = `zone[${z.id}]`;
    for (const s of [...z.onEnter, ...z.whileInside]) need(w, 'statuses', s.status);
    need(w, 'enemies', z.onExpire?.summon);
  }
  for (const e of Object.values(d.enemies)) {
    const w = `enemy[${e.id}]`;
    need(w, 'zones', e.onDeathZone); str(w, e.name);
    if (e.archetype === 'boss' && !e.boss) issues.push({ where: w, message: 'boss archetype requires a boss block' });
    for (const u of e.abilities) {
      need(w, 'abilities', u.ability);
      const a = d.abilities[u.ability];
      if (!a) continue;
      const damaging = a.effects.some((f) => (f.type === 'hitbox' || f.type === 'projectile') && f.damage > 0);
      if (damaging && !a.telegraph && !a.effects.some((f) => f.type === 'projectile')) issues.push({ where: w, message: `enemy attack "${a.id}" deals damage but is not telegraphed` });
      const minScale = Math.min(10000, ...(e.boss?.phases.map((p) => p.windupBp) ?? []));
      for (const f of a.effects) {
        if (f.type !== 'hitbox' || f.damage <= 0) continue;
        const visible = (f.atMs - (f.showFromMs ?? 0)) * minScale / 10000;
        if (visible < MIN_ENEMY_WINDUP_MS) issues.push({ where: w, message: `"${a.id}" telegraph is visible for ${visible}ms (< ${MIN_ENEMY_WINDUP_MS}ms)` });
      }
    }
    if (e.boss) {
      str(w, e.boss.introDialogue); str(w, e.boss.retryDialogue); str(w, e.boss.deathDialogue);
      for (const b of e.boss.barks) str(w, b);
      e.boss.phases.forEach((p, i) => {
        str(w, p.dialogue);
        const last = i === e.boss!.phases.length - 1;
        if (last !== (p.untilHpPct === 0)) issues.push({ where: w, message: 'only the last phase may (and must) end at 0%' });
        if (i > 0 && p.untilHpPct >= e.boss!.phases[i - 1]!.untilHpPct) issues.push({ where: w, message: 'phase gates must descend' });
      });
    }
  }
  for (const c of Object.values(d.classes)) {
    const w = `class[${c.id}]`;
    need(w, 'abilities', c.basic); need(w, 'abilities', c.dodge); str(w, c.name); str(w, c.characterName); str(w, c.resource.name);
    for (const s of c.slots) { need(w, 'abilities', s); str(w, d.abilities[s]?.name); }
  }
  for (const r of Object.values(d.rooms)) {
    const w = `room[${r.id}]`;
    const width = r.grid[0]!.length;
    if (r.grid.some((row) => row.length !== width)) issues.push({ where: w, message: 'grid rows differ in length' });
    str(w, r.lore);
  }
  for (const t of Object.values(d.encounters)) for (const e of [...t.enemies.map((x) => x.enemy), ...t.elites]) need(`encounter[${t.id}]`, 'enemies', e);
  for (const g of Object.values(d.dungeons)) {
    const w = `dungeon[${g.id}]`;
    for (const r of [...g.rooms, g.entryRoom, g.bossRoom]) need(w, 'rooms', r);
    need(w, 'enemies', g.boss); need(w, 'encounters', g.encounterTable); need(w, 'statuses', g.eliteAffixStatus); str(w, g.name);
    if (g.mainPath.min > g.mainPath.max) issues.push({ where: w, message: 'mainPath.min > max' });
    if (d.rooms[g.entryRoom] && d.rooms[g.entryRoom]!.type !== 'entry') issues.push({ where: w, message: 'entryRoom is not of type entry' });
    if (d.rooms[g.bossRoom] && d.rooms[g.bossRoom]!.type !== 'boss') issues.push({ where: w, message: 'bossRoom is not of type boss' });
  }
}

// ---------- Dungeon layout: the contract between dungeon-gen and combat-engine ----------

export const TILE_VOID = 0, TILE_FLOOR = 1, TILE_WALL = 2, TILE_CRACKED = 3;

export type InteractableKind = 'lore' | 'treasure' | 'waystone' | 'headboard' | 'exit';

export interface LayoutRoom {
  id: number; defId: string; type: RoomType;
  /** Tile bounds (walls included). */
  x: number; y: number; w: number; h: number;
  /** Door tiles that seal while the room's encounter is live. */
  doors: { x: number; y: number }[];
  /** Tile-centre coordinates in world tiles. */
  spawns: { enemy: string; x: number; y: number; elite: boolean }[];
  zones: { zone: string; x: number; y: number }[];
  interactables: { id: string; kind: InteractableKind; x: number; y: number; ref?: string }[];
  markers: Record<string, { x: number; y: number }[]>;
  neighbors: number[]; onMainPath: boolean; depth: number;
}

export interface DungeonLayout {
  dungeonId: string; seed: number; width: number; height: number;
  /** Row-major tile codes (TILE_*). */
  tiles: number[];
  rooms: LayoutRoom[];
  playerSpawn: { x: number; y: number };
}
