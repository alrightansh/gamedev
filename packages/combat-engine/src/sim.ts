import { TILE_CRACKED, TILE_FLOOR, type AbilityDef, type Definitions, type DungeonLayout, type Effect, type EnemyDef, type LayoutRoom } from '@tw/game-definitions';
import { FP, dist, msToTicks, mulBp, norm, perTick, rotate16, toFp } from './fixed';
import { chanceBp, makeStream, randInt } from './rng';
import { BTN, NO_INTENT, type Actor, type Cast, type Intent, type Pending, type SimEvent, type SimInit, type SimState, type StatusInst } from './types';

interface CEffect { def: Effect; at: number; show: number; lock: number }
interface CAbility { def: AbilityDef; windup: number; active: number; recovery: number; cooldown: number; effects: CEffect[] }

const BUFFER_TICKS = 6;
const RESPAWN_TICKS = 60;
const BOSS_DEATH_TICKS = 90;
const INTERACT_RANGE = toFp(1.6);
const MAX_WALL_RADIUS = toFp(0.45);
const MELEE_TOKENS = 3;
const SLOT_BUTTONS = [BTN.A1, BTN.A2, BTN.A3, BTN.A4];

/** Cosine × 1024 of half the cone angle, computed once at load (not per tick). */
const coneCos = (angleDeg: number): number => Math.round(Math.cos((angleDeg * Math.PI) / 360) * 1024);

export class Sim {
  readonly defs: Definitions;
  readonly layout: DungeonLayout;
  state: SimState;
  private events: SimEvent[] = [];
  private tiles: Uint8Array;
  private readonly abil: Record<string, CAbility> = {};
  private readonly doorRooms = new Map<number, number[]>();
  private flow: Int32Array;

  constructor(defs: Definitions, init: SimInit) {
    this.defs = defs;
    this.layout = init.layout;
    this.tiles = Uint8Array.from(init.layout.tiles);
    this.flow = new Int32Array(init.layout.width * init.layout.height);
    for (const a of Object.values(defs.abilities)) this.abil[a.id] = compileAbility(a);
    for (const room of init.layout.rooms) for (const d of room.doors) {
      const i = d.y * init.layout.width + d.x;
      const list = this.doorRooms.get(i) ?? [];
      list.push(room.id);
      this.doorRooms.set(i, list);
    }
    this.state = {
      tick: 0, nextId: 1,
      rng: { combat: makeStream(init.seed, 'combat'), ai: makeStream(init.seed, 'ai'), spawn: makeStream(init.seed, 'spawn'), loot: makeStream(init.seed, 'loot') },
      actors: [], pendings: [], zones: [], projectiles: [],
      rooms: init.layout.rooms.map(() => 0), visited: [], broken: [], used: [], bossDead: false, bossAttempts: 0,
    };
    init.players.forEach((p, slot) => this.spawnPlayer(p.classId, slot));
    for (const room of init.layout.rooms) for (const z of room.zones) { this.spawnZone(z.zone, toFp(z.x), toFp(z.y), 0, 1, room.id, true); this.state.zones[this.state.zones.length - 1]!.until = 0; }
  }

  // ------------------------------------------------------------------ public API

  step(inputs: readonly (Intent | undefined)[]): void {
    const s = this.state;
    s.tick++;
    for (const a of s.actors) { a.mvx = 0; a.mvy = 0; }
    for (const a of s.actors) if (a.kind === 'player') this.playerInput(a, inputs[a.slot] ?? NO_INTENT);
    this.computeFlow();
    for (const a of s.actors) if (a.kind === 'enemy' && !a.dead) this.enemyThink(a);
    for (const a of s.actors) if (a.cast && !a.dead) this.advanceCast(a);
    this.movement();
    this.updatePendings();
    this.updateProjectiles();
    this.updateZones();
    this.updateStatuses();
    this.deathsAndPhases();
    this.updateRooms();
    s.actors = s.actors.filter((a) => !(a.dead && a.kind === 'enemy'));
  }

  drainEvents(): SimEvent[] { const e = this.events; this.events = []; return e; }
  snapshot(): SimState { return JSON.parse(JSON.stringify(this.state)) as SimState; }
  restore(snap: SimState): void {
    this.state = JSON.parse(JSON.stringify(snap)) as SimState;
    this.tiles = Uint8Array.from(this.layout.tiles);
    for (const i of this.state.broken) this.tiles[i] = TILE_FLOOR;
  }
  hash(): number {
    const text = JSON.stringify(this.state);
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h;
  }

  /** True if the tile blocks movement right now (walls, void, sealed doors). */
  isSolid(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.layout.width || ty >= this.layout.height) return true;
    const i = ty * this.layout.width + tx;
    if (this.tiles[i] !== TILE_FLOOR) return true;
    const rooms = this.doorRooms.get(i);
    return rooms !== undefined && rooms.some((r) => this.state.rooms[r] === 1);
  }
  tileAt(tx: number, ty: number): number { return this.tiles[ty * this.layout.width + tx] ?? 0; }
  isDoor(tx: number, ty: number): boolean { return this.doorRooms.has(ty * this.layout.width + tx); }
  player(slot = 0): Actor | undefined { return this.state.actors.find((a) => a.kind === 'player' && a.slot === slot); }
  actor(id: number): Actor | undefined { return this.state.actors.find((a) => a.id === id); }
  abilityTicks(id: string): { windup: number; active: number; recovery: number; cooldown: number } { return this.abil[id]!; }
  roomOf(x: number, y: number, shrink = 0): LayoutRoom | undefined {
    const tx = x >> 8, ty = y >> 8;
    return this.layout.rooms.find((r) => tx >= r.x + shrink && tx < r.x + r.w - shrink && ty >= r.y + shrink && ty < r.y + r.h - shrink);
  }
  /** Interactable within reach of the actor, if any and currently usable. */
  interactableNear(a: Actor): { id: string; kind: string; ref: string; x: number; y: number } | undefined {
    let best: { id: string; kind: string; ref: string; x: number; y: number } | undefined, bestD = INTERACT_RANGE + 1;
    for (const room of this.layout.rooms) for (const it of room.interactables) {
      if ((it.kind === 'headboard' || it.kind === 'exit') && !this.state.bossDead) continue;
      if (it.kind === 'treasure' && this.state.used.includes(it.id)) continue;
      const d = dist(toFp(it.x) - a.x, toFp(it.y) - a.y);
      if (d < bestD) { bestD = d; best = { id: it.id, kind: it.kind, ref: it.ref ?? '', x: toFp(it.x), y: toFp(it.y) }; }
    }
    return best;
  }

  // ------------------------------------------------------------------ spawning

  private blankActor(kind: 'player' | 'enemy', def: string, x: number, y: number): Actor {
    return {
      id: this.state.nextId++, kind, def, team: kind === 'player' ? 0 : 1, x, y, fx: 0, fy: FP, r: 0,
      hp: 1, maxHp: 1, armour: 0, speed: 0, dmgBp: 10000, invulnUntil: 0, untargetableUntil: 0, spawnUntil: 0,
      kbx: 0, kby: 0, kbTicks: 0, dash: null, mvx: 0, mvy: 0, cast: null, cd: {}, statuses: [], resource: 0,
      slot: -1, buffer: null, prevButtons: 0, combo: null, guardSince: -1, respawnAt: 0, cx: x, cy: y,
      room: -1, elite: false, target: 0, aiWait: 0, lastAttacks: [], boss: null, dead: false,
    };
  }

  private spawnPlayer(classId: string, slot: number): void {
    const c = this.defs.classes[classId];
    if (!c) throw new Error(`unknown class ${classId}`);
    const a = this.blankActor('player', classId, toFp(this.layout.playerSpawn.x) + slot * 96, toFp(this.layout.playerSpawn.y));
    a.slot = slot; a.r = toFp(c.radius); a.hp = a.maxHp = c.hp; a.armour = c.armour; a.speed = perTick(c.speed); a.resource = c.resource.start;
    this.state.actors.push(a);
  }

  private spawnEnemy(defId: string, x: number, y: number, room: number, elite: boolean): Actor {
    const d = this.defs.enemies[defId];
    if (!d) throw new Error(`unknown enemy ${defId}`);
    const a = this.blankActor('enemy', defId, x, y);
    a.r = toFp(d.radius); a.hp = a.maxHp = d.hp; a.armour = d.armour; a.speed = perTick(d.speed); a.room = room; a.elite = elite;
    a.spawnUntil = this.state.tick + msToTicks(d.spawnMs);
    if (elite) {
      a.hp = a.maxHp = mulBp(d.hp, 25000); a.dmgBp = 13000;
      const affix = this.defs.dungeons[this.layout.dungeonId]?.eliteAffixStatus;
      if (affix) a.statuses.push({ id: affix, until: 0, stacks: 1, nextTick: 0, dot: 0, src: a.id });
    }
    if (d.boss) {
      const t = this.state.tick;
      a.boss = { phase: 0, poise: 0, lastHit: 0, staggerUntil: 0, transitionUntil: 0, approachSince: t, fightStart: a.spawnUntil, nextBark: a.spawnUntil + msToTicks(d.boss.barkEveryMs), rowToggle: 0, dyingUntil: 0 };
      const line = this.state.bossAttempts > 0 ? d.boss.retryDialogue ?? d.boss.introDialogue : d.boss.introDialogue;
      if (line) this.events.push({ t: 'dialogue', speaker: d.name, text: line });
      this.state.bossAttempts++;
    }
    this.state.actors.push(a);
    this.events.push({ t: 'spawn', actor: a.id, def: defId });
    return a;
  }

  private spawnZone(defId: string, x: number, y: number, owner: number, team: 0 | 1, room: number, silent = false): void {
    const d = this.defs.zones[defId];
    if (!d) throw new Error(`unknown zone ${defId}`);
    const s = this.state;
    if (d.maxPerOwner !== undefined) {
      const mine = s.zones.filter((z) => z.def === defId && z.owner === owner);
      if (mine.length >= d.maxPerOwner) s.zones = s.zones.filter((z) => z.id !== mine[0]!.id);
    }
    s.zones.push({ id: s.nextId++, def: defId, owner, team, x, y, until: d.durationMs ? s.tick + msToTicks(d.durationMs) : 0, nextTick: d.tick ? s.tick + msToTicks(d.tick.everyMs) : 0, entered: [], room });
    if (!silent) this.events.push({ t: 'zone', zone: defId, x, y });
  }

  // ------------------------------------------------------------------ statuses

  private mods(a: Actor): { speedBp: number; takenBp: number; rooted: boolean; stunned: boolean; frontalBp: number } {
    const m = { speedBp: 10000, takenBp: 10000, rooted: false, stunned: false, frontalBp: -1 };
    for (const st of a.statuses) {
      const d = this.defs.statuses[st.id]!;
      m.speedBp = mulBp(m.speedBp, d.speedBp); m.takenBp = mulBp(m.takenBp, d.damageTakenBp);
      m.rooted ||= d.rooted; m.stunned ||= d.stunned;
      if (d.frontalBlockBp !== undefined) m.frontalBp = d.frontalBlockBp;
    }
    return m;
  }

  hasStatus(a: Actor, id: string): boolean { return a.statuses.some((s) => s.id === id); }

  private applyStatus(tgt: Actor, id: string, ticks: number, src: Actor | null): void {
    const d = this.defs.statuses[id]!;
    if (tgt.dead || tgt.hp <= 0) return;
    if (tgt.boss && (d.stunned || d.rooted)) { tgt.boss.poise += 20; return; }
    const t = this.state.tick;
    const dot = d.dotDamage ? Math.max(1, mulBp(d.dotDamage, src?.dmgBp ?? 10000)) : 0;
    const existing = tgt.statuses.find((s) => s.id === id);
    if (existing) {
      if (existing.until !== 0) existing.until = Math.max(existing.until, t + ticks);
      if (d.stacking === 'stack') existing.stacks = Math.min(d.maxStacks, existing.stacks + 1);
      existing.dot = dot;
    } else {
      const inst: StatusInst = { id, until: t + ticks, stacks: 1, nextTick: d.tickEveryMs ? t + msToTicks(d.tickEveryMs) : 0, dot, src: src?.id ?? 0 };
      tgt.statuses.push(inst);
      this.events.push({ t: 'status', actor: tgt.id, status: id });
    }
    if (d.stunned && tgt.cast && this.castPhase(tgt) === 0) this.cancelCast(tgt);
  }

  private updateStatuses(): void {
    const t = this.state.tick;
    for (const a of this.state.actors) {
      if (a.dead) continue;
      for (const st of a.statuses) {
        const d = this.defs.statuses[st.id]!;
        if (st.nextTick && t >= st.nextTick) {
          st.nextTick = t + msToTicks(d.tickEveryMs!);
          if (st.dot) this.rawDamage(null, a, st.dot * st.stacks);
          if (d.resourcePerSecond && a.kind === 'player') this.addResource(a, Math.max(1, Math.trunc((d.resourcePerSecond * d.tickEveryMs!) / 1000)));
        }
      }
      a.statuses = a.statuses.filter((st) => st.until === 0 || st.until > t);
    }
  }

  private addResource(a: Actor, n: number): void {
    if (a.kind !== 'player') return;
    a.resource = Math.max(0, Math.min(this.defs.classes[a.def]!.resource.max, a.resource + n));
  }

  // ------------------------------------------------------------------ casting

  private castPhase(a: Actor): 0 | 1 | 2 {
    const c = a.cast!, ca = this.abil[c.ability]!;
    const w = scaled(ca.windup, c.windupBp), e = this.state.tick - c.start;
    return e < w ? 0 : e < w + ca.active ? 1 : 2;
  }

  private cancelCast(a: Actor): void {
    if (!a.cast) return;
    const id = a.cast.castId;
    this.state.pendings = this.state.pendings.filter((p) => p.castId !== id);
    a.cast = null;
  }

  private cooldownFor(a: Actor, ca: CAbility): number {
    if (a.boss) {
      const over = this.defs.enemies[a.def]!.boss!.phases[a.boss.phase]!.cooldownMs[ca.def.id];
      if (over !== undefined) return msToTicks(over);
    }
    return ca.cooldown;
  }

  private startCast(a: Actor, id: string, dx: number, dy: number, tx: number, ty: number, target: number, windupBp = 10000, free = false): boolean {
    const ca = this.abil[id]!;
    const t = this.state.tick;
    if (!free) {
      if ((a.cd[id] ?? 0) > t) return false;
      if (a.resource < ca.def.cost) { this.events.push({ t: 'noResource', actor: a.id }); return false; }
      a.resource -= ca.def.cost;
      a.cd[id] = t + this.cooldownFor(a, ca);
    }
    if (dx === 0 && dy === 0) { dx = a.fx; dy = a.fy; }
    a.fx = dx; a.fy = dy;
    const cast: Cast = { ability: id, castId: this.state.nextId++, start: t, dx, dy, tx, ty, target, fired: 0, windupBp, followed: false };
    a.cast = cast; a.combo = null;
    this.events.push({ t: 'cast', actor: a.id, ability: id });
    if (ca.def.telegraph) ca.effects.forEach((e, i) => { if (e.def.type === 'hitbox') this.state.pendings.push(this.makePending(a, cast, ca, e, i)); });
    this.advanceCast(a, true);
    return true;
  }

  private makePending(a: Actor, c: Cast, ca: CAbility, e: CEffect, index: number): Pending {
    const d = e.def as Extract<Effect, { type: 'hitbox' }>;
    const sh = d.shape;
    const origin = d.origin;
    return {
      id: this.state.nextId++, owner: a.id, castId: c.castId, team: a.team,
      kind: sh.kind, a: sh.kind === 'circle' ? toFp(sh.radius) : sh.kind === 'cone' ? toFp(sh.range) : toFp(sh.length),
      b: sh.kind === 'cone' ? coneCos(sh.angleDeg) : sh.kind === 'rect' ? toFp(sh.width) : 0,
      x: origin === 'self' ? a.x : c.tx, y: origin === 'self' ? a.y : c.ty, dx: c.dx, dy: c.dy,
      show: c.start + effTick(ca, c, e.show), lock: c.start + effTick(ca, c, e.lock), fire: c.start + effTick(ca, c, e.at),
      track: origin === 'tracked' ? c.target : 0, origin, ability: ca.def.id, effect: index, damage: 0, teleport: false,
    };
  }

  private advanceCast(a: Actor, firstTick = false): void {
    const c = a.cast!;
    const ca = this.abil[c.ability]!;
    const t = this.state.tick;
    const elapsed = t - c.start;
    const w = scaled(ca.windup, c.windupBp);
    if (ca.def.untargetable) {
      const from = effTick(ca, c, msToTicks(ca.def.untargetable.fromMs)), to = effTick(ca, c, msToTicks(ca.def.untargetable.toMs));
      if (elapsed === from) a.untargetableUntil = c.start + to;
    }
    while (c.fired < ca.effects.length && effTick(ca, c, ca.effects[c.fired]!.at) <= elapsed) {
      const e = ca.effects[c.fired]!;
      const index = c.fired++;
      this.fireEffect(a, c, ca, e, index);
      if (a.cast !== c) return;
    }
    if (firstTick) return;
    if (elapsed >= w + ca.active && !c.followed && ca.def.followUp) {
      c.followed = true;
      const f = ca.def.followUp;
      if ((a.boss?.phase ?? 0) >= f.minPhase && chanceBp(this.state.rng.ai, f.chanceBp)) {
        const sign = randInt(this.state.rng.ai, 2) === 0 ? 1 : -1;
        const [dx, dy] = rotate16(c.dx, c.dy, f.rotate16 * sign);
        this.startCast(a, f.ability, dx, dy, c.tx, c.ty, c.target, c.windupBp, true);
        return;
      }
    }
    if (elapsed >= w + ca.active + ca.recovery) {
      a.cast = null;
      if (ca.def.combo) a.combo = { ability: ca.def.combo.next, until: t + msToTicks(ca.def.combo.windowMs) };
      if (a.kind === 'enemy') a.aiWait = t + 6;
    }
  }

  private fireEffect(a: Actor, c: Cast, ca: CAbility, e: CEffect, index: number): void {
    const d = e.def;
    const s = this.state;
    switch (d.type) {
      case 'hitbox':
        if (!ca.def.telegraph) this.resolveHit(this.makePending(a, c, ca, e, index));
        break;
      case 'projectile': {
        const sp = perTick(d.speed);
        s.projectiles.push({ id: s.nextId++, owner: a.id, team: a.team, x: a.x, y: a.y, vx: Math.trunc((c.dx * sp) / FP), vy: Math.trunc((c.dy * sp) / FP), until: s.tick + msToTicks(d.lifetimeMs), r: toFp(d.radius), ability: ca.def.id, effect: index });
        break;
      }
      case 'dash': {
        const ticks = Math.max(1, msToTicks(d.durationMs));
        const step = Math.trunc(toFp(d.distance) / ticks);
        a.dash = { dx: Math.trunc((c.dx * step) / FP), dy: Math.trunc((c.dy * step) / FP), ticks };
        if (d.iframesMs) a.invulnUntil = Math.max(a.invulnUntil, s.tick + msToTicks(d.iframesMs));
        this.events.push({ t: 'dodge', actor: a.id });
        break;
      }
      case 'applyStatus': this.applyStatus(a, d.status, msToTicks(d.durationMs), a); break;
      case 'spawnZone': this.spawnZone(d.zone, d.origin === 'self' ? a.x : c.tx, d.origin === 'self' ? a.y : c.ty, a.id, a.team, a.room); break;
      case 'summon': {
        const room = this.layout.rooms[a.room];
        const points = room?.markers[d.marker] ?? [];
        const players = s.actors.filter((p) => p.kind === 'player').length;
        let alive = s.actors.filter((x) => x.def === d.enemy && !x.dead).length;
        for (let i = 0; i < d.count + d.perExtraPlayer * (players - 1) && alive < d.cap && points.length; i++, alive++) {
          const p = points[randInt(s.rng.spawn, points.length)]!;
          this.spawnEnemy(d.enemy, toFp(p.x), toFp(p.y), a.room, false);
        }
        break;
      }
      case 'teleport': a.x = c.tx; a.y = c.ty; break;
      case 'modifyResource': this.addResource(a, d.amount); break;
      case 'script': this.runScript(a, c, ca, d.script, d.params); break;
    }
  }

  /** Registered engine routines. Content can call these by id but cannot define new ones. */
  private runScript(a: Actor, c: Cast, ca: CAbility, script: string, params: Record<string, number>): void {
    if (script === 'grave_rows' && a.boss) {
      const rows = this.layout.rooms[a.room]?.markers['row'] ?? [];
      const pick = a.boss.rowToggle; a.boss.rowToggle ^= 1;
      const s = this.state;
      rows.forEach((row, i) => {
        if (i % 2 !== pick) return;
        s.pendings.push({
          id: s.nextId++, owner: a.id, castId: c.castId, team: a.team, kind: 'rect', a: toFp(params['length'] ?? 20), b: toFp(params['width'] ?? 1),
          x: toFp(row.x) - FP / 2, y: toFp(row.y), dx: FP, dy: 0, show: s.tick, lock: 0, fire: c.start + scaled(ca.windup, c.windupBp),
          track: 0, origin: 'target', ability: '', effect: 0, damage: params['damage'] ?? 0, teleport: false,
        });
      });
    }
  }

  // ------------------------------------------------------------------ hits and damage

  private updatePendings(): void {
    const s = this.state;
    const t = s.tick;
    for (const p of s.pendings) {
      const owner = this.actor(p.owner);
      if (p.origin === 'self' && owner) { p.x = owner.x; p.y = owner.y; }
      if (p.track && t < p.lock) {
        const tg = this.actor(p.track);
        if (tg && !tg.dead) { p.x = tg.x; p.y = tg.y; if (owner?.cast?.castId === p.castId) { owner.cast.tx = p.x; owner.cast.ty = p.y; } }
      }
    }
    const due = s.pendings.filter((p) => t >= p.fire);
    s.pendings = s.pendings.filter((p) => t < p.fire);
    for (const p of due) this.resolveHit(p);
  }

  inShape(p: Pending, tx: number, ty: number, tr: number): boolean {
    const rx = tx - p.x, ry = ty - p.y;
    if (p.kind === 'circle') return dist(rx, ry) <= p.a + tr;
    const along = Math.trunc((rx * p.dx + ry * p.dy) / FP);
    if (p.kind === 'rect') {
      const perp = Math.abs(Math.trunc((rx * p.dy - ry * p.dx) / FP));
      return along >= -tr && along <= p.a + tr && perp <= (p.b >> 1) + tr;
    }
    const d = dist(rx, ry);
    if (d <= tr) return true;
    if (d > p.a + tr) return false;
    return (along + tr) * 1024 >= p.b * d;
  }

  private resolveHit(p: Pending): void {
    const owner = this.actor(p.owner);
    const eff = p.ability ? (this.abil[p.ability]!.effects[p.effect]!.def as Extract<Effect, { type: 'hitbox' }>) : undefined;
    for (const tgt of this.state.actors) {
      if (tgt.team === p.team || tgt.dead || tgt.hp <= 0) continue;
      if (!this.inShape(p, tgt.x, tgt.y, tgt.r)) continue;
      const [nx, ny] = p.kind === 'circle' ? norm(tgt.x - p.x, tgt.y - p.y) : [p.dx, p.dy];
      const hitX = owner && p.origin === 'self' ? owner.x : p.x, hitY = owner && p.origin === 'self' ? owner.y : p.y;
      if (eff) this.hit(owner ?? null, tgt, eff, nx, ny, hitX, hitY);
      else this.hit(owner ?? null, tgt, { damage: p.damage, poise: 0, knockback: 0, apply: [], resourceOnHit: 0 }, nx, ny, hitX, hitY);
    }
    if (owner?.kind === 'player') this.breakWalls(p);
    if (eff?.zoneAtEnd && owner) {
      // Pull the zone back toward the caster until it sits on open floor (never inside a wall).
      let d = toFp(eff.zoneAtEnd.distance);
      const at = (): [number, number] => [p.x + Math.trunc((p.dx * d) / FP), p.y + Math.trunc((p.dy * d) / FP)];
      while (d > 0 && this.blocked(at()[0], at()[1], 100)) d -= 64;
      if (d > 0) this.spawnZone(eff.zoneAtEnd.zone, at()[0], at()[1], owner.id, owner.team, owner.room);
    }
  }

  private breakWalls(p: Pending): void {
    const reach = (p.a >> 8) + 2;
    const cx = p.x >> 8, cy = p.y >> 8;
    for (let ty = cy - reach; ty <= cy + reach; ty++) for (let tx = cx - reach; tx <= cx + reach; tx++) {
      if (tx < 0 || ty < 0 || tx >= this.layout.width || ty >= this.layout.height) continue;
      const i = ty * this.layout.width + tx;
      if (this.tiles[i] !== TILE_CRACKED || !this.inShape(p, tx * FP + 128, ty * FP + 128, 150)) continue;
      this.tiles[i] = TILE_FLOOR; this.state.broken.push(i);
      this.events.push({ t: 'wallBroken', tile: i });
    }
  }

  private hit(src: Actor | null, tgt: Actor, e: { damage: number; poise: number; knockback: number; apply: { status: string; durationMs: number }[]; resourceOnHit: number }, nx: number, ny: number, sx: number, sy: number): void {
    const t = this.state.tick;
    if (t < tgt.untargetableUntil || t < tgt.spawnUntil && tgt.boss) return;
    if (t < tgt.invulnUntil) { if (tgt.dash) this.events.push({ t: 'perfectDodge', by: tgt.id }); return; }
    let amount = mulBp(e.damage, src?.dmgBp ?? 10000);
    let blocked = false;
    const m = this.mods(tgt);
    if (m.frontalBp >= 0 && (sx - tgt.x) * tgt.fx + (sy - tgt.y) * tgt.fy > 0) {
      const cls = this.defs.classes[tgt.def];
      const holdSlot = cls?.slots.map((s) => this.defs.abilities[s]!).find((a) => a.hold);
      if (holdSlot && tgt.guardSince >= 0 && t - tgt.guardSince <= msToTicks(holdSlot.hold!.parryMs)) {
        this.events.push({ t: 'parry', by: tgt.id, src: src?.id ?? 0 });
        this.addResource(tgt, cls!.resource.onParry);
        if (src?.boss) src.boss.poise += 40; else if (src) this.applyStatus(src, 'status.stagger', msToTicks(1500), tgt);
        return;
      }
      amount = mulBp(amount, m.frontalBp); blocked = true;
      if (cls) this.addResource(tgt, cls.resource.onBlock);
    }
    let crit = false;
    if (src?.kind === 'player' && amount > 0) {
      const cls = this.defs.classes[src.def]!;
      if (chanceBp(this.state.rng.combat, cls.critChanceBp)) { crit = true; amount = mulBp(amount, cls.critMultBp); }
    }
    amount = Math.trunc((amount * 100) / (100 + tgt.armour));
    amount = mulBp(amount, m.takenBp);
    if (tgt.boss && t < tgt.boss.staggerUntil) amount = mulBp(amount, this.defs.enemies[tgt.def]!.boss!.staggerDamageTakenBp);
    if (e.damage > 0) amount = Math.max(1, amount);
    const dealt = this.rawDamage(src, tgt, amount, crit, blocked);
    if (tgt.boss) { tgt.boss.poise += e.poise; tgt.boss.lastHit = t; }
    else if (e.knockback > 0 && !blocked) { const k = Math.trunc(toFp(e.knockback) / 4); tgt.kbx = Math.trunc((nx * k) / FP); tgt.kby = Math.trunc((ny * k) / FP); tgt.kbTicks = 4; }
    if (!blocked) for (const s of e.apply) this.applyStatus(tgt, s.status, msToTicks(s.durationMs), src);
    if (src && dealt > 0) {
      this.addResource(src, e.resourceOnHit + (this.defs.classes[src.def]?.resource.onHit ?? 0));
    }
  }

  /** Subtract health after all mitigation. Boss health never crosses a phase gate in a single hit. */
  private rawDamage(src: Actor | null, tgt: Actor, amount: number, crit = false, blocked = false): number {
    if (tgt.dead || tgt.hp <= 0 || amount <= 0) return 0;
    if (tgt.boss && this.state.tick < tgt.boss.transitionUntil) return 0;
    let floor = 0;
    if (tgt.boss) {
      const ph = this.defs.enemies[tgt.def]!.boss!.phases[tgt.boss.phase]!;
      floor = Math.trunc((tgt.maxHp * ph.untilHpPct) / 100);
    }
    const dealt = Math.min(amount, tgt.hp - floor);
    tgt.hp -= dealt;
    this.events.push({ t: 'hit', src: src?.id ?? 0, tgt: tgt.id, amount: dealt, crit, x: tgt.x, y: tgt.y, blocked, killed: tgt.hp <= 0 });
    return dealt;
  }

  private updateProjectiles(): void {
    const s = this.state;
    const keep = [];
    for (const p of s.projectiles) {
      p.x += p.vx; p.y += p.vy;
      if (s.tick >= p.until || this.isSolid(p.x >> 8, p.y >> 8)) continue;
      const tgt = s.actors.find((a) => a.team !== p.team && !a.dead && a.hp > 0 && s.tick >= a.untargetableUntil && dist(a.x - p.x, a.y - p.y) <= a.r + p.r);
      if (!tgt) { keep.push(p); continue; }
      const eff = this.abil[p.ability]!.effects[p.effect]!.def as Extract<Effect, { type: 'projectile' }>;
      const [nx, ny] = norm(p.vx, p.vy);
      this.hit(this.actor(p.owner) ?? null, tgt, eff, nx, ny, p.x - p.vx, p.y - p.vy);
    }
    s.projectiles = keep;
  }

  private updateZones(): void {
    const s = this.state;
    const t = s.tick;
    const keep = [];
    for (const z of s.zones) {
      const d = this.defs.zones[z.def]!;
      const owner = this.actor(z.owner);
      if (z.until && t >= z.until) {
        const ex = d.onExpire;
        if (ex && owner?.boss && !owner.dead && owner.boss.dyingUntil === 0 && owner.boss.phase >= ex.requiresOwnerPhase && s.actors.filter((a) => a.def === ex.summon && !a.dead).length < ex.cap) this.spawnEnemy(ex.summon, z.x, z.y, z.room, false);
        continue;
      }
      keep.push(z);
      const tickNow = z.nextTick !== 0 && t >= z.nextTick;
      if (tickNow) z.nextTick = t + msToTicks(d.tick!.everyMs);
      const radius = toFp(d.radius);
      for (const a of s.actors) {
        if (a.dead || a.hp <= 0 || t < a.untargetableUntil) continue;
        const affected = d.affects === 'all' || (d.affects === 'players' && a.kind === 'player') || (d.affects === 'enemies' && a.kind === 'enemy') || (d.affects === 'allies' && a.team === z.team);
        if (!affected || a.dash || dist(a.x - z.x, a.y - z.y) > radius) continue;
        if (!z.entered.includes(a.id)) { z.entered.push(a.id); for (const st of d.onEnter) this.applyStatus(a, st.status, msToTicks(st.durationMs), owner ?? null); }
        for (const st of d.whileInside) this.applyStatus(a, st.status, msToTicks(st.durationMs), owner ?? null);
        if (tickNow && d.tick!.damage > 0 && t >= a.invulnUntil) this.rawDamage(owner ?? null, a, d.tick!.damage);
      }
    }
    s.zones = keep;
  }

  // ------------------------------------------------------------------ player input

  private playerInput(a: Actor, input: Intent): void {
    const s = this.state;
    const t = s.tick;
    const cls = this.defs.classes[a.def]!;
    const pressed = input.buttons & ~a.prevButtons;
    a.prevButtons = input.buttons;
    if (a.respawnAt) { if (t >= a.respawnAt) this.respawn(a); return; }
    const m = this.mods(a);
    if (m.stunned) { a.guardSince = -1; return; }

    let holding = false;
    cls.slots.forEach((id, i) => {
      const def = this.defs.abilities[id]!;
      const btn = SLOT_BUTTONS[i]!;
      if (def.hold) {
        if (input.buttons & btn && !a.cast && !a.dash) {
          holding = true;
          if (a.guardSince < 0) { a.guardSince = t; this.events.push({ t: 'cast', actor: a.id, ability: id }); }
          const st = a.statuses.find((x) => x.id === def.hold!.status);
          if (st) st.until = t + 2; else a.statuses.push({ id: def.hold.status, until: t + 2, stacks: 1, nextTick: 0, dot: 0, src: a.id });
        }
      } else if (pressed & btn) a.buffer = { btn, until: t + BUFFER_TICKS };
    });
    if (!holding) a.guardSince = -1;
    if (pressed & BTN.ATTACK) a.buffer = { btn: BTN.ATTACK, until: t + BUFFER_TICKS };
    if (pressed & BTN.DODGE) a.buffer = { btn: BTN.DODGE, until: t + BUFFER_TICKS };
    if (pressed & BTN.INTERACT) this.interact(a);

    const [mx, my] = norm(input.mx, input.my);
    if (!a.cast && !a.dash && (input.ax !== 0 || input.ay !== 0)) { const [fx, fy] = norm(input.ax, input.ay); if (fx || fy) { a.fx = fx; a.fy = fy; } }

    if (a.buffer && t > a.buffer.until) a.buffer = null;
    if (a.buffer && !a.dash) {
      const btn = a.buffer.btn;
      if (btn === BTN.DODGE) {
        if (!a.cast || this.castPhase(a) === 2) {
          const prev = a.cast; a.cast = null;
          const ok = !m.rooted && this.startCast(a, cls.dodge, mx || my ? mx : a.fx, mx || my ? my : a.fy, a.x, a.y, 0);
          if (ok) a.buffer = null; else a.cast = prev;
        }
      } else if (!a.cast) {
        const slot = SLOT_BUTTONS.indexOf(btn as 4);
        const id = btn === BTN.ATTACK ? (a.combo && t <= a.combo.until ? a.combo.ability : cls.basic) : cls.slots[slot]!;
        if (this.startCast(a, id, a.fx, a.fy, a.x + a.fx * 2, a.y + a.fy * 2, 0)) a.buffer = null;
      }
    }

    let moveBp = m.rooted ? 0 : m.speedBp;
    if (a.cast) moveBp = mulBp(moveBp, this.abil[a.cast.ability]!.def.cast.moveBp);
    const sp = mulBp(a.speed, moveBp);
    a.mvx = Math.trunc((mx * sp) / FP); a.mvy = Math.trunc((my * sp) / FP);
  }

  private interact(a: Actor): void {
    const it = this.interactableNear(a);
    if (!it) return;
    if (!this.state.used.includes(it.id)) this.state.used.push(it.id);
    if (it.kind === 'waystone') { a.cx = a.x; a.cy = a.y; a.hp = a.maxHp; }
    if (it.kind === 'treasure') a.hp = Math.min(a.maxHp, a.hp + Math.trunc(a.maxHp / 2));
    this.events.push({ t: 'interact', id: it.id, kind: it.kind, ref: it.ref });
  }

  private respawn(a: Actor): void {
    const s = this.state;
    a.respawnAt = 0; a.hp = a.maxHp; a.x = a.cx; a.y = a.cy; a.statuses = []; a.cast = null; a.dash = null; a.kbTicks = 0; a.buffer = null;
    a.resource = this.defs.classes[a.def]!.resource.start; a.invulnUntil = s.tick + 30;
    s.rooms.forEach((st, i) => {
      if (st !== 1) return;
      s.rooms[i] = 0;
      for (const e of s.actors) if (e.kind === 'enemy' && e.room === i) e.dead = true;
      s.zones = s.zones.filter((z) => z.room !== i || z.until === 0 && z.owner === 0);
    });
    s.pendings = []; s.projectiles = [];
    this.events.push({ t: 'respawn', actor: a.id });
  }

  // ------------------------------------------------------------------ AI

  private computeFlow(): void {
    const s = this.state;
    if (!s.actors.some((a) => a.kind === 'enemy' && !a.boss)) return;
    const W = this.layout.width, H = this.layout.height;
    const flow = this.flow;
    flow.fill(-1);
    const queue: number[] = [];
    for (const p of s.actors) if (p.kind === 'player' && !p.respawnAt) { const i = (p.y >> 8) * W + (p.x >> 8); flow[i] = 0; queue.push(i); }
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head]!;
      const d = flow[i]!;
      if (d >= 40) continue;
      const x = i % W, y = (i - x) / W;
      if (x > 0 && flow[i - 1] === -1 && !this.isSolid(x - 1, y)) { flow[i - 1] = d + 1; queue.push(i - 1); }
      if (x < W - 1 && flow[i + 1] === -1 && !this.isSolid(x + 1, y)) { flow[i + 1] = d + 1; queue.push(i + 1); }
      if (y > 0 && flow[i - W] === -1 && !this.isSolid(x, y - 1)) { flow[i - W] = d + 1; queue.push(i - W); }
      if (y < H - 1 && flow[i + W] === -1 && !this.isSolid(x, y + 1)) { flow[i + W] = d + 1; queue.push(i + W); }
    }
  }

  /** Direction toward the nearest player along the flow field, or straight at the target when close. */
  private pathDir(a: Actor, tgt: Actor): [number, number] {
    const direct = norm(tgt.x - a.x, tgt.y - a.y);
    if (dist(tgt.x - a.x, tgt.y - a.y) < toFp(1.5)) return direct;
    const W = this.layout.width;
    const x = a.x >> 8, y = a.y >> 8;
    const here = this.flow[y * W + x] ?? -1;
    if (here <= 0) return direct;
    let best = here, bx = 0, by = 0;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      if (!ox && !oy) continue;
      const v = this.flow[(y + oy) * W + (x + ox)] ?? -1;
      if (v < 0 || v >= best) continue;
      if (ox && oy && (this.isSolid(x + ox, y) || this.isSolid(x, y + oy))) continue;
      best = v; bx = ox; by = oy;
    }
    if (!bx && !by) return direct;
    return norm((x + bx) * FP + 128 - a.x, (y + by) * FP + 128 - a.y);
  }

  private nearestPlayer(a: Actor): Actor | undefined {
    let best: Actor | undefined, bd = Infinity;
    for (const p of this.state.actors) {
      if (p.kind !== 'player' || p.respawnAt || p.hp <= 0) continue;
      const d = dist(p.x - a.x, p.y - a.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  private enemyThink(a: Actor): void {
    const s = this.state;
    const t = s.tick;
    const def = this.defs.enemies[a.def]!;
    if (t < a.spawnUntil || a.hp <= 0) return;
    if (a.boss) { this.bossThink(a, def); return; }
    const m = this.mods(a);
    if (m.stunned || a.cast || a.dash || a.kbTicks > 0) return;
    const tgt = this.nearestPlayer(a);
    if (!tgt) return;
    const d = dist(tgt.x - a.x, tgt.y - a.y) - tgt.r;
    const [dx, dy] = norm(tgt.x - a.x, tgt.y - a.y);
    if (t >= a.aiWait) {
      const ready = def.abilities.filter((u) => (a.cd[u.ability] ?? 0) <= t && d >= toFp(u.minRange) && d <= toFp(u.maxRange));
      const attackers = s.actors.filter((x) => x.kind === 'enemy' && !x.boss && x.cast && x.cast.target === tgt.id && this.defs.enemies[x.def]!.archetype !== 'caster').length;
      if (ready.length && (def.archetype === 'caster' || attackers < MELEE_TOKENS)) {
        const u = weighted(ready, s.rng.ai);
        if (this.startCast(a, u.ability, dx, dy, tgt.x, tgt.y, tgt.id)) return;
      }
    }
    if (m.rooted) return;
    const sp = mulBp(a.speed, m.speedBp);
    let [px, py] = this.pathDir(a, tgt);
    const pref = toFp(def.preferredRange);
    if (def.archetype === 'caster') {
      if (d < pref - FP) { px = -dx; py = -dy; } else if (d <= pref + FP) return;
    } else if (def.archetype === 'flanker' && d > toFp(1.5) && d < toFp(5)) {
      const side = a.id % 2 ? 1 : -1;
      [px, py] = norm(px + -py * side, py + px * side);
    } else if (d <= pref) return;
    a.fx = dx; a.fy = dy;
    a.mvx = Math.trunc((px * sp) / FP); a.mvy = Math.trunc((py * sp) / FP);
  }

  private bossThink(a: Actor, def: EnemyDef): void {
    const s = this.state;
    const t = s.tick;
    const b = a.boss!;
    const bd = def.boss!;
    if (b.dyingUntil || t < b.transitionUntil) return;
    if (b.poise > 0 && t - b.lastHit > msToTicks(bd.poiseDecayDelayMs) && t % 3 === 0) b.poise = Math.max(0, b.poise - Math.ceil(bd.poiseDecayPerSecond / 10));
    if (t < b.staggerUntil) return;
    const phase = bd.phases[b.phase]!;
    // Phase gate: checked at a safe point, never during the active frames of an attack.
    if (b.phase < bd.phases.length - 1 && a.hp <= Math.trunc((a.maxHp * phase.untilHpPct) / 100) && (!a.cast || this.castPhase(a) !== 1) && t >= a.untargetableUntil) {
      this.cancelCast(a);
      b.phase++; b.poise = 0;
      b.transitionUntil = t + msToTicks(bd.transitionMs);
      s.projectiles = s.projectiles.filter((p) => p.owner !== a.id);
      const next = bd.phases[b.phase]!;
      if (next.speed) a.speed = perTick(next.speed);
      this.events.push({ t: 'bossPhase', actor: a.id, phase: b.phase });
      if (next.dialogue) this.events.push({ t: 'dialogue', speaker: def.name, text: next.dialogue });
      for (const flag of next.flags) this.phaseFlag(a, flag);
      return;
    }
    if (b.poise >= bd.poiseMax && t >= a.untargetableUntil) {
      b.poise = 0; b.staggerUntil = t + msToTicks(bd.staggerMs);
      if (a.cast && this.castPhase(a) === 0) this.cancelCast(a);
      this.events.push({ t: 'bossStagger', actor: a.id });
      return;
    }
    if (a.cast) return;
    const tgt = this.nearestPlayer(a);
    if (!tgt) { b.approachSince = t; return; }
    if (t >= b.nextBark && bd.barks.length) {
      b.nextBark = t + msToTicks(bd.barkEveryMs);
      this.events.push({ t: 'dialogue', speaker: def.name, text: bd.barks[randInt(s.rng.ai, bd.barks.length)]! });
    }
    const d = dist(tgt.x - a.x, tgt.y - a.y) - tgt.r;
    const [dx, dy] = norm(tgt.x - a.x, tgt.y - a.y);
    if (t >= a.aiWait) {
      const usable = def.abilities.filter((u) => (!u.phases || u.phases.includes(b.phase)) && (a.cd[u.ability] ?? 0) <= t && t - b.fightStart >= msToTicks(u.firstUseMs)
        && !(a.lastAttacks.length >= 2 && a.lastAttacks.every((x) => x === u.ability)));
      const inRange = usable.filter((u) => d >= toFp(u.minRange) && d <= toFp(u.maxRange));
      let pick = inRange.find((u) => u.priority) ?? (inRange.length ? weighted(inRange, s.rng.ai) : undefined);
      if (!pick && t - b.approachSince > msToTicks(bd.reselectMs) && usable.length) pick = usable.reduce((m, u) => (u.maxRange > m.maxRange ? u : m));
      if (pick && this.startCast(a, pick.ability, dx, dy, tgt.x, tgt.y, tgt.id, phase.windupBp)) {
        a.lastAttacks = [...a.lastAttacks.slice(-1), pick.ability];
        b.approachSince = t + 1;
        return;
      }
    }
    a.fx = dx; a.fy = dy;
    if (d > toFp(1.2)) { a.mvx = Math.trunc((dx * a.speed) / FP); a.mvy = Math.trunc((dy * a.speed) / FP); }
  }

  private phaseFlag(a: Actor, flag: string): void {
    // "zone:<zoneId>:<interactableKind>" — place a zone on every interactable of that kind in the boss room.
    const [kind, zone, at] = flag.split(':');
    if (kind !== 'zone' || !zone || !at) return;
    for (const it of this.layout.rooms[a.room]?.interactables ?? []) if (it.kind === at) this.spawnZone(zone, toFp(it.x), toFp(it.y), a.id, a.team, a.room);
  }

  // ------------------------------------------------------------------ movement

  private blocked(x: number, y: number, r: number): boolean {
    const x0 = (x - r) >> 8, x1 = (x + r) >> 8, y0 = (y - r) >> 8, y1 = (y + r) >> 8;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.isSolid(tx, ty)) return true;
    return false;
  }

  private moveBy(a: Actor, dx: number, dy: number): boolean {
    const r = Math.min(a.r, MAX_WALL_RADIUS);
    let hit = false;
    if (dx) { if (this.blocked(a.x + dx, a.y, r)) hit = true; else a.x += dx; }
    if (dy) { if (this.blocked(a.x, a.y + dy, r)) hit = true; else a.y += dy; }
    return hit;
  }

  private movement(): void {
    const s = this.state;
    for (const a of s.actors) {
      if (a.dead || a.respawnAt) continue;
      if (a.dash) {
        const hit = this.moveBy(a, a.dash.dx, a.dash.dy);
        if (--a.dash.ticks <= 0 || hit) a.dash = null;
      } else if (a.kbTicks > 0) { this.moveBy(a, a.kbx, a.kby); a.kbTicks--; }
      else if (a.mvx || a.mvy) this.moveBy(a, a.mvx, a.mvy);
    }
    // Soft separation so actors do not stack. Dashing and untargetable actors pass through.
    const t = s.tick;
    for (let i = 0; i < s.actors.length; i++) for (let j = i + 1; j < s.actors.length; j++) {
      const a = s.actors[i]!, b = s.actors[j]!;
      if (a.dead || b.dead || a.dash || b.dash || a.respawnAt || b.respawnAt || t < a.untargetableUntil || t < b.untargetableUntil) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = dist(dx, dy), min = a.r + b.r;
      if (d >= min) continue;
      const [nx, ny] = d === 0 ? [FP, 0] : norm(dx, dy);
      const push = Math.min(24, (min - d) >> 1);
      const px = Math.trunc((nx * push) / FP), py = Math.trunc((ny * push) / FP);
      if (!a.boss) this.moveBy(a, -px, -py);
      if (!b.boss) this.moveBy(b, px, py);
    }
  }

  // ------------------------------------------------------------------ deaths, phases, rooms

  private deathsAndPhases(): void {
    const s = this.state;
    const t = s.tick;
    for (const a of s.actors) {
      if (a.dead) continue;
      if (a.boss?.dyingUntil) {
        if (t >= a.boss.dyingUntil) { a.dead = true; s.bossDead = true; this.events.push({ t: 'bossDefeated', actor: a.id, def: a.def }); }
        continue;
      }
      if (a.hp > 0) continue;
      if (a.kind === 'player') {
        if (!a.respawnAt) { a.respawnAt = t + RESPAWN_TICKS; a.cast = null; a.dash = null; a.statuses = []; this.events.push({ t: 'death', actor: a.id, def: a.def, x: a.x, y: a.y, kind: 'player' }); }
        continue;
      }
      const def = this.defs.enemies[a.def]!;
      if (a.boss) {
        a.boss.dyingUntil = t + BOSS_DEATH_TICKS;
        this.cancelCast(a);
        s.pendings = s.pendings.filter((p) => p.owner !== a.id);
        s.projectiles = s.projectiles.filter((p) => p.owner !== a.id);
        s.zones = s.zones.filter((z) => z.owner !== a.id);
        for (const add of s.actors) if (add.kind === 'enemy' && add.room === a.room && add.id !== a.id) { add.dead = true; this.events.push({ t: 'death', actor: add.id, def: add.def, x: add.x, y: add.y, kind: 'enemy' }); }
        if (def.boss!.deathDialogue) this.events.push({ t: 'dialogue', speaker: def.name, text: def.boss!.deathDialogue });
        this.events.push({ t: 'death', actor: a.id, def: a.def, x: a.x, y: a.y, kind: 'enemy' });
        continue;
      }
      a.dead = true;
      s.pendings = s.pendings.filter((p) => p.owner !== a.id);
      if (def.onDeathZone) this.spawnZone(def.onDeathZone, a.x, a.y, 0, 1, a.room);
      this.events.push({ t: 'death', actor: a.id, def: a.def, x: a.x, y: a.y, kind: 'enemy' });
    }
  }

  private updateRooms(): void {
    const s = this.state;
    for (const p of s.actors) {
      if (p.kind !== 'player' || p.respawnAt) continue;
      const seen = this.roomOf(p.x, p.y);
      if (seen && !s.visited.includes(seen.id)) { s.visited.push(seen.id); this.events.push({ t: 'roomEnter', room: seen.id }); }
      const room = this.roomOf(p.x, p.y, 2);
      if (!room || s.rooms[room.id] !== 0) continue;
      const bossRoom = room.type === 'boss';
      if (!room.spawns.length || (bossRoom && s.bossDead)) { s.rooms[room.id] = 2; continue; }
      s.rooms[room.id] = 1;
      for (const sp of room.spawns) this.spawnEnemy(sp.enemy, toFp(sp.x), toFp(sp.y), room.id, sp.elite);
      this.events.push({ t: 'roomSealed', room: room.id });
    }
    s.rooms.forEach((st, i) => {
      if (st !== 1) return;
      if (s.actors.some((a) => a.kind === 'enemy' && a.room === i && !a.dead)) return;
      s.rooms[i] = 2;
      this.events.push({ t: 'roomCleared', room: i });
    });
  }
}

function scaled(ticks: number, bp: number): number { return bp === 10000 ? ticks : Math.max(1, Math.ceil((ticks * bp) / 10000)); }

/** Effect time within a cast whose windup may be scaled: times inside the windup scale, later times shift. */
function effTick(ca: CAbility, c: Cast, at: number): number {
  if (c.windupBp === 10000) return at;
  return at <= ca.windup ? Math.ceil((at * c.windupBp) / 10000) : at + scaled(ca.windup, c.windupBp) - ca.windup;
}

function weighted<T extends { weight: number }>(items: T[], rng: [number, number, number, number]): T {
  let total = 0;
  for (const i of items) total += i.weight;
  let roll = randInt(rng, total);
  for (const i of items) { if (roll < i.weight) return i; roll -= i.weight; }
  return items[items.length - 1]!;
}

function compileAbility(def: AbilityDef): CAbility {
  const effects = [...def.effects].sort((a, b) => a.atMs - b.atMs).map((e) => ({
    def: e, at: msToTicks(e.atMs),
    show: e.type === 'hitbox' ? msToTicks(e.showFromMs ?? 0) : 0,
    lock: e.type === 'hitbox' ? msToTicks(e.lockMs ?? e.atMs) : 0,
  }));
  return { def, windup: msToTicks(def.cast.windupMs), active: msToTicks(def.cast.activeMs), recovery: msToTicks(def.cast.recoveryMs), cooldown: msToTicks(def.cooldownMs), effects };
}

export function createSim(defs: Definitions, init: SimInit): Sim { return new Sim(defs, init); }
