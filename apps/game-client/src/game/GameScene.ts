import Phaser from 'phaser';
import { FP, TICK_HZ, dist, type Actor, type Intent, type Pending, type SimEvent } from '@tw/combat-engine';
import { dungeonBotIntent, parityRun } from '@tw/combat-engine/testing';
import { TILE_CRACKED, TILE_FLOOR, TILE_WALL, type DungeonLayout } from '@tw/game-definitions';
import { defs, PROTOTYPE, t } from '../content';
import { cine, hud, signals } from '../store';
import { Sfx } from './audio';
import { InputCollector, loadBindings, toIntent, type Bindings } from './input';
import { depthOf, worldToScreen } from './iso';
import { LocalSimHost } from './LocalSimHost';
import { ANIMS, SKIN_BY_KEY, anchorOf, dirIndex, frameIndex, type Anim } from './rig';
import { buildTextures } from './textures';

export interface SceneInit { layout: DungeonLayout; seed: number; classId: string }

interface ActorView { sprite: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image; bar: Phaser.GameObjects.Graphics; flashUntil: number; def: string; lastX: number }
/** One beat of a cutscene: optional setup, optional per-frame animation over `ms`. */
interface Beat { ms: number; start?: () => void; frame?: (k: number) => void }
interface Fx { until: number; from: number; draw: (g: Phaser.GameObjects.Graphics, k: number) => void }

const ZONE_STYLE: Record<string, { fill: number; alpha: number; line: number }> = {
  'zone.open_grave': { fill: 0x120c0a, alpha: 0.9, line: 0x6b4a2b }, 'zone.soft_earth': { fill: 0x3a2a1c, alpha: 0.6, line: 0x6b4a2b },
  'zone.briar_patch': { fill: 0x5b1f24, alpha: 0.45, line: 0x4c7a35 }, 'zone.oaken_ward': { fill: 0xd9b24a, alpha: 0.16, line: 0xf0d070 },
  'zone.third_clause': { fill: 0x7f8fb5, alpha: 0.16, line: 0xb9c6e6 },
};

/** The active scene's input collector, so on-screen touch controls can feed it. */
export let activeInput: InputCollector | null = null;

export class GameScene extends Phaser.Scene {
  host!: LocalSimHost;
  private layout!: DungeonLayout;
  private collector!: InputCollector;
  private bindings: Bindings = loadBindings();
  private readonly sfx = new Sfx();
  private readonly views = new Map<number, ActorView>();
  private readonly walls = new Map<number, Phaser.GameObjects.Image>();
  private readonly doors: { tx: number; ty: number; sprite: Phaser.GameObjects.Image }[] = [];
  private ground!: Phaser.GameObjects.Graphics;
  private overlay!: Phaser.GameObjects.Graphics;
  private fx: Fx[] = [];
  private faded: Phaser.GameObjects.Image[] = [];
  private subtitleUntil = 0;
  private toastUntil = 0;
  private hudAt = 0;
  private camX = 0; private camY = 0;
  private autopilot = false;
  private noCine = false;
  private scene_: { beats: Beat[]; i: number; t: number; end: () => void } | null = null;
  private focus: { x: number; y: number } | null = null;
  private zoomMul = 1; private zoomCur = 1; private baseZoom = 1;
  private mapBox = { x: 0, y: 0, w: 1, h: 1 };

  constructor() { super('game'); }

  init(data: SceneInit): void {
    this.layout = data.layout;
    this.host = new LocalSimHost(defs, data.layout, data.seed, data.classId);
  }

  create(): void {
    buildTextures(this);
    this.collector = new InputCollector(this.game.canvas);
    activeInput = this.collector;
    this.buildMap();
    this.ground = this.add.graphics().setDepth(-5);
    this.overlay = this.add.graphics().setDepth(1e6);
    const p = this.host.sim.player()!;
    const s = worldToScreen(p.x / FP, p.y / FP);
    this.camX = s.x; this.camY = s.y;
    this.scale.on('resize', () => this.applyZoom());
    this.applyZoom();
    const query = new URLSearchParams(location.search);
    this.noCine = query.has('skip') || query.has('autopilot');
    this.events.once('shutdown', () => { this.collector.destroy(); activeInput = null; });
    const x0 = Math.min(...this.layout.rooms.map((r) => r.x)), y0 = Math.min(...this.layout.rooms.map((r) => r.y));
    this.mapBox = { x: x0, y: y0, w: Math.max(...this.layout.rooms.map((r) => r.x + r.w)) - x0, h: Math.max(...this.layout.rooms.map((r) => r.y + r.h)) - y0 };
    if (import.meta.env.DEV) {
      // Development hooks for automated tests: inspect the sim, fast-forward, or let the scripted bot play.
      const q = new URLSearchParams(location.search);
      (window as unknown as { __tw?: unknown }).__tw = { host: this.host, scene: this, parity: (seed: number, ticks: number) => parityRun(defs, seed, ticks) };
      this.host.speed = Math.max(1, Math.min(16, Number(q.get('speed')) || 1));
      this.autopilot = q.has('autopilot');
      if (this.autopilot) { p.hp = p.maxHp = 100000; }
    }
    hud.reset();
    cine.reset();
    hud.set({ location: t(defs.dungeons[this.layout.dungeonId]!.name) });
    if (!this.noCine) this.playOpening();
  }

  private applyZoom(): void {
    this.baseZoom = Phaser.Math.Clamp(Math.floor(Math.min(this.scale.width / 640, this.scale.height / 360)), 1, 6);
    this.cameras.main.setZoom(this.baseZoom * this.zoomCur).setRoundPixels(true);
  }

  // ---------------------------------------------------------------- static map

  private buildMap(): void {
    const L = this.layout;
    const floors = [0, 1, 2, 3].map((v) => this.add.blitter(0, 0, `floor${v}`).setDepth(-10));
    const doorFloor = this.add.blitter(0, 0, 'floor_door').setDepth(-10);
    const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= L.width || y >= L.height ? 0 : L.tiles[y * L.width + x]!);
    for (let y = 0; y < L.height; y++) for (let x = 0; x < L.width; x++) {
      const tile = at(x, y);
      const c = worldToScreen(x + 0.5, y + 0.5);
      if (tile === TILE_FLOOR) {
        if (this.host.sim.isDoor(x, y)) {
          doorFloor.create(c.x - 32, c.y - 16);
          this.doors.push({ tx: x, ty: y, sprite: this.add.image(c.x, c.y, 'door_briar').setOrigin(0.5, 0.8).setDepth(depthOf(x + 0.5, y + 0.5) + 0.2).setVisible(false) });
        } else floors[(x * 7 + y * 13 + ((x * y) % 3)) % 4]!.create(c.x - 32, c.y - 16);
      } else if (tile === TILE_WALL || tile === TILE_CRACKED) {
        let near = false;
        for (let oy = -1; oy <= 1 && !near; oy++) for (let ox = -1; ox <= 1; ox++) if (at(x + ox, y + oy) === TILE_FLOOR) { near = true; break; }
        if (!near && tile === TILE_WALL) continue;
        // A wall with floor to its south or east stands behind that floor and may be tall; others would hide the room.
        const behind = at(x + 1, y) === TILE_FLOOR || at(x, y + 1) === TILE_FLOOR || at(x + 1, y + 1) === TILE_FLOOR;
        const key = tile === TILE_CRACKED ? 'wall_cracked' : behind ? 'wall' : 'wall_low';
        floors[0]!.create(c.x - 32, c.y - 16);
        this.walls.set(y * L.width + x, this.add.image(c.x, c.y, key).setOrigin(0.5, 0.8).setDepth(depthOf(x + 0.5, y + 0.5) + 0.1));
      }
    }
    for (const room of L.rooms) for (const it of room.interactables) {
      const c = worldToScreen(it.x, it.y);
      this.add.image(c.x, c.y + 4, `it_${it.kind}`).setOrigin(0.5, 1).setDepth(depthOf(it.x, it.y));
    }
  }

  // ---------------------------------------------------------------- frame

  override update(time: number, delta: number): void {
    const sim = this.host.sim;
    this.runCutscene(delta);
    const events = this.host.update(delta, () => { const i = this.sampleIntent(); this.collector.endTick(); return i; });
    if (this.host.paused) this.collector.endTick();
    for (const e of events) this.onEvent(e, time);
    const alpha = this.host.alpha;

    const seen = new Set<number>();
    for (const a of sim.state.actors) { seen.add(a.id); this.syncActor(a, alpha, time); }
    for (const [id, v] of this.views) if (!seen.has(id)) { v.sprite.destroy(); v.shadow.destroy(); v.bar.destroy(); this.views.delete(id); }
    for (const d of this.doors) d.sprite.setVisible(sim.isSolid(d.tx, d.ty));

    this.drawGround(alpha);
    this.drawOverlay(time);
    this.fadeOccluders();

    const me = sim.player();
    if (me) {
      const pos = this.focus ?? this.lerp(me, alpha);
      const s = worldToScreen(pos.x, pos.y);
      const k = 1 - Math.exp(-delta / (this.focus ? 260 : 90));
      this.camX += (s.x - this.camX) * k; this.camY += (s.y - 14 - this.camY) * k;
      this.zoomCur += (this.zoomMul - this.zoomCur) * (1 - Math.exp(-delta / 320));
      this.cameras.main.setZoom(this.baseZoom * (Math.abs(this.zoomCur - 1) < 0.004 ? 1 : this.zoomCur));
      this.cameras.main.centerOn(Math.round(this.camX), Math.round(this.camY));
    }
    if (time >= this.hudAt) { this.hudAt = time + 80; this.pushHud(time); }
  }

  /** Walls standing directly in front of the player turn translucent so the fight is never hidden. */
  private fadeOccluders(): void {
    for (const w of this.faded) w.setAlpha(1);
    this.faded = [];
    const me = this.host.sim.player();
    if (!me) return;
    const px = me.x >> 8, py = me.y >> 8;
    for (let oy = 0; oy <= 3; oy++) for (let ox = 0; ox <= 3; ox++) {
      if ((!ox && !oy) || Math.abs(ox - oy) > 1) continue;
      const w = this.walls.get((py + oy) * this.layout.width + px + ox);
      if (w && w.texture.key !== 'wall_low') { w.setAlpha(0.35); this.faded.push(w); }
    }
  }

  // ---------------------------------------------------------------- cutscenes

  /** Play a sequence of beats under letterbox. `end` always runs, whether the scene finishes or is skipped. */
  private playCutscene(beats: Beat[], opts: { pause: boolean; end?: () => void }): void {
    if (this.noCine) { opts.end?.(); return; }
    this.scene_?.end();
    this.host.paused = opts.pause;
    cine.set({ bars: true, skippable: true });
    this.scene_ = { beats, i: -1, t: 0, end: () => {
      this.scene_ = null; this.focus = null; this.zoomMul = 1; this.host.paused = false; this.host.speed = Math.max(1, this.host.speed);
      cine.set({ bars: false, fade: 0, card: null, narration: null, skippable: false });
      opts.end?.();
    } };
  }

  private runCutscene(delta: number): void {
    const sc = this.scene_;
    if (!sc) return;
    if (['Escape', 'Enter'].some((k) => this.collector.tapped.has(k))) { sc.end(); return; }
    sc.t += delta;
    while (sc.i < 0 || sc.t >= sc.beats[sc.i]!.ms) {
      if (sc.i >= 0) { sc.beats[sc.i]!.frame?.(1); sc.t -= sc.beats[sc.i]!.ms; }
      if (++sc.i >= sc.beats.length) { sc.end(); return; }
      sc.beats[sc.i]!.start?.();
    }
    const b = sc.beats[sc.i]!;
    b.frame?.(Math.min(1, sc.t / b.ms));
  }

  private playOpening(): void {
    this.zoomCur = this.zoomMul = 1.7;
    cine.set({ fade: 1 });
    const beats: Beat[] = [{ ms: 600 }];
    for (const line of PROTOTYPE.intro) beats.push({ ms: 3600 + t(line).length * 28, start: () => cine.set({ narration: t(line) }) });
    beats.push({ ms: 700, start: () => cine.set({ narration: null }) });
    beats.push({ ms: 3800, start: () => { cine.set({ card: { kicker: t(PROTOTYPE.chapter.kicker), title: t(PROTOTYPE.chapter.title), sub: t(PROTOTYPE.chapter.sub) } }); this.zoomMul = 1; }, frame: (k) => cine.set({ fade: 1 - Math.min(1, k * 1.4) }) });
    beats.push({ ms: 500, start: () => cine.set({ card: null }) });
    this.playCutscene(beats, { pause: true });
  }

  private playBossIntro(boss: Actor): void {
    const def = defs.enemies[boss.def]!;
    this.playCutscene([
      { ms: 1300, start: () => { this.focus = { x: boss.x / FP, y: boss.y / FP }; this.zoomMul = 1.35; } },
      { ms: 3400, start: () => cine.set({ card: { kicker: t(PROTOTYPE.bossTitles[boss.def] ?? ''), title: t(def.name), sub: '', upper: true } }) },
      { ms: 900, start: () => { cine.set({ card: null }); this.focus = null; this.zoomMul = 1; } },
    ], { pause: true });
  }

  private playBossDeath(boss: Actor): void {
    this.host.speed = 0.3;
    this.playCutscene([
      { ms: 2600, start: () => { this.focus = { x: boss.x / FP, y: boss.y / FP }; this.zoomMul = 1.4; } },
      { ms: 3000, start: () => { this.host.speed = 1; cine.set({ card: { kicker: t(defs.enemies[boss.def]!.name), title: t('ui.boss.fallen'), sub: '', upper: true } }); }, frame: (k) => cine.set({ fade: Math.sin(Math.min(1, k * 1.5) * Math.PI) * 0.35 }) },
      { ms: 2200, start: () => {
        cine.set({ card: null, fade: 0 }); this.zoomMul = 1.15;
        const board = this.layout.rooms[boss.room]?.interactables.find((it) => it.kind === 'headboard');
        if (board) this.focus = { x: board.x, y: board.y };
      } },
    ], { pause: false, end: () => { this.host.speed = Math.max(1, this.host.speed); } });
  }

  private lerp(a: Actor, alpha: number): { x: number; y: number } {
    const p = this.host.prev.get(a.id);
    if (!p || Math.abs(a.x - p.x) > FP * 2 || Math.abs(a.y - p.y) > FP * 2) return { x: a.x / FP, y: a.y / FP };
    return { x: (p.x + (a.x - p.x) * alpha) / FP, y: (p.y + (a.y - p.y) * alpha) / FP };
  }

  private sampleIntent(): Intent {
    if (this.autopilot) return dungeonBotIntent(this.host.sim);
    const me = this.host.sim.player();
    let aim: { x: number; y: number } | null = null;
    if (me) {
      const s = worldToScreen(me.x / FP, me.y / FP);
      if (this.collector.usingTouch) {
        // Touch has no pointer to aim with: face the nearest enemy within reach, otherwise the move direction.
        let best: Actor | undefined;
        for (const a of this.host.sim.state.actors) if (a.kind === 'enemy' && !a.dead && dist(a.x - me.x, a.y - me.y) < FP * 5 && (!best || dist(a.x - me.x, a.y - me.y) < dist(best.x - me.x, best.y - me.y))) best = a;
        if (best) { const b = worldToScreen(best.x / FP, best.y / FP); aim = { x: b.x - s.x, y: b.y - s.y }; }
      } else {
        const ptr = this.input.activePointer;
        const w = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
        aim = { x: w.x - s.x, y: w.y - (s.y - 10) };
      }
    }
    return toIntent({ held: this.collector.held, tapped: this.collector.tapped, aim, stick: this.collector.stick }, this.bindings);
  }

  // ---------------------------------------------------------------- actors

  private syncActor(a: Actor, alpha: number, time: number): void {
    const sim = this.host.sim;
    const spriteKey = a.kind === 'player' ? defs.classes[a.def]!.sprite : defs.enemies[a.def]!.sprite;
    let v = this.views.get(a.id);
    if (!v) {
      v = { shadow: this.add.image(0, 0, 'shadow'), sprite: this.add.image(0, 0, spriteKey, '0_0').setOrigin(anchorOf(SKIN_BY_KEY[spriteKey]!).x, anchorOf(SKIN_BY_KEY[spriteKey]!).y), bar: this.add.graphics(), flashUntil: 0, def: a.def, lastX: 0 };
      if (a.boss) v.shadow.setScale(2.2);
      else v.shadow.setScale(Math.max(0.6, (a.r / FP) * 2.4));
      if (a.elite) v.sprite.setScale(1.2);
      this.views.set(a.id, v);
    }
    const tick = sim.state.tick;
    const pos = this.lerp(a, alpha);
    const s = worldToScreen(pos.x, pos.y);
    const hidden = tick < a.untargetableUntil || (a.kind === 'player' && a.respawnAt > 0);
    const depth = depthOf(pos.x, pos.y);
    v.shadow.setPosition(s.x, s.y).setDepth(depth - 0.3).setVisible(!hidden);
    const prev = this.host.prev.get(a.id);
    const moving = prev !== undefined && (prev.x !== a.x || prev.y !== a.y) && a.kbTicks === 0;
    v.lastX = s.x;
    // Choose the animation from simulation state; the rig sheet supplies eight facings of each.
    let anim: Anim = 'idle', frame = Math.floor(time / 220);
    let lift = 0;
    if (a.cast && !a.dash && this.host.sim.abilityTicks(a.cast.ability).windup + this.host.sim.abilityTicks(a.cast.ability).active > 0 && !defs.abilities[a.cast.ability]!.tags.includes('dodge')) {
      const ca = sim.abilityTicks(a.cast.ability);
      const e = tick - a.cast.start + alpha;
      anim = 'attack';
      frame = e < ca.windup ? Math.min(1, Math.floor((e / Math.max(1, ca.windup)) * 2)) : e < ca.windup + ca.active + 2 ? 2 + Math.min(1, Math.floor(((e - ca.windup) / (ca.active + 2)) * 2)) : 4 + Math.min(1, Math.floor(((e - ca.windup - ca.active - 2) / Math.max(1, ca.recovery - 2)) * 2));
    } else if (a.dash || moving) { anim = 'run'; frame = Math.floor(time / (a.dash ? 45 : 85) + a.id); }
    else if (sim.hasStatus(a, 'status.guarding') || (a.kind === 'enemy' && a.target !== 0) || a.boss) { anim = 'battle'; frame = Math.floor(time / 200); }
    if (a.dash) lift += 3;
    v.sprite.setFrame(`${dirIndex(a.fx, a.fy)}_${frameIndex(anim, ((frame % ANIMS[anim]) + ANIMS[anim]) % ANIMS[anim])}`);
    const scale = a.elite ? 1.2 : 1;
    const spawning = tick < a.spawnUntil;
    const rise = spawning ? Math.max(0, a.spawnUntil - tick) / 30 : 0;
    const dying = a.boss?.dyingUntil ? Math.max(0, (a.boss.dyingUntil - tick) / 90) : 1;
    v.sprite.setPosition(s.x, s.y - lift + rise * 16).setDepth(depth).setVisible(!hidden).setScale(scale, scale * (0.25 + 0.75 * dying))
      .setAlpha((a.dash ? 0.55 : 1) * (spawning ? 0.6 : 1) * (0.3 + 0.7 * dying));
    if (time < v.flashUntil) v.sprite.setTintFill(0xffffff);
    else if (a.boss && tick < a.boss.staggerUntil) v.sprite.setTint(0x9db8ff);
    else if (a.boss && tick < a.boss.transitionUntil) v.sprite.setTint(0xffd27a);
    else if (sim.hasStatus(a, 'status.stagger') || sim.hasStatus(a, 'status.knockup')) v.sprite.setTint(0x9db8ff);
    else if (sim.hasStatus(a, 'status.rooted')) v.sprite.setTint(0xb08a5a);
    else if (a.elite) v.sprite.setTint(0xffe2a0);
    else v.sprite.clearTint();

    v.bar.clear();
    if (a.kind === 'enemy' && !a.boss && a.hp < a.maxHp && !hidden) {
      const w = 22, top = s.y - v.sprite.height + 4;
      v.bar.setDepth(depth + 0.5).fillStyle(0x000000, 0.7).fillRect(s.x - w / 2 - 1, top - 1, w + 2, 4).fillStyle(a.elite ? 0xe0b84a : 0xa3282d, 1).fillRect(s.x - w / 2, top, Math.max(0, (w * a.hp) / a.maxHp), 2);
    }
  }

  // ---------------------------------------------------------------- ground-plane drawing

  private poly(g: Phaser.GameObjects.Graphics, pts: { x: number; y: number }[], fill: number, fa: number, line: number, la: number): void {
    const s = pts.map((p) => worldToScreen(p.x, p.y));
    g.fillStyle(fill, fa).beginPath().moveTo(s[0]!.x, s[0]!.y);
    for (let i = 1; i < s.length; i++) g.lineTo(s[i]!.x, s[i]!.y);
    g.closePath().fillPath();
    if (la > 0) g.lineStyle(1, line, la).strokePath();
  }

  private shapePoints(p: Pick<Pending, 'kind' | 'a' | 'b' | 'x' | 'y' | 'dx' | 'dy'>, scale: number): { x: number; y: number }[] {
    const ox = p.x / FP, oy = p.y / FP, dx = p.dx / FP, dy = p.dy / FP;
    if (p.kind === 'circle') { const r = (p.a / FP) * scale; return Array.from({ length: 20 }, (_, i) => ({ x: ox + Math.cos((i / 20) * 6.2832) * r, y: oy + Math.sin((i / 20) * 6.2832) * r })); }
    if (p.kind === 'rect') {
      const len = (p.a / FP) * scale, hw = p.b / FP / 2;
      return [{ x: ox - dy * hw, y: oy + dx * hw }, { x: ox + dx * len - dy * hw, y: oy + dy * len + dx * hw }, { x: ox + dx * len + dy * hw, y: oy + dy * len - dx * hw }, { x: ox + dy * hw, y: oy - dx * hw }];
    }
    const range = (p.a / FP) * scale, half = Math.acos(Math.min(1, p.b / 1024)), base = Math.atan2(dy, dx);
    const pts = [{ x: ox, y: oy }];
    for (let i = 0; i <= 10; i++) { const ang = base - half + (i / 10) * half * 2; pts.push({ x: ox + Math.cos(ang) * range, y: oy + Math.sin(ang) * range }); }
    return pts;
  }

  private drawGround(alpha: number): void {
    const g = this.ground.clear();
    const sim = this.host.sim;
    const now = sim.state.tick + alpha;
    for (const z of sim.state.zones) {
      const st = ZONE_STYLE[z.def] ?? { fill: 0xffffff, alpha: 0.2, line: 0xffffff };
      const r = defs.zones[z.def]!.radius * FP;
      const fade = z.until ? Math.min(1, (z.until - now) / 20) : 1;
      this.poly(g, this.shapePoints({ kind: 'circle', a: r, b: 0, x: z.x, y: z.y, dx: FP, dy: 0 }, 1), st.fill, st.alpha * fade, st.line, 0.8 * fade);
    }
    for (const p of sim.state.pendings) {
      if (now < p.show) continue;
      const k = Phaser.Math.Clamp((now - p.show) / Math.max(1, p.fire - p.show), 0, 1);
      const hostile = p.team === 1;
      const col = hostile ? 0xd0202c : 0xd9b24a;
      const tracking = p.track !== 0 && now < p.lock;
      this.poly(g, this.shapePoints(p, 1), col, 0.14, tracking ? 0xffb347 : col, tracking ? 0.5 + 0.4 * Math.sin(now) : 0.9);
      this.poly(g, this.shapePoints(p, Math.max(0.05, k)), col, 0.3 + 0.25 * k, col, 0);
    }
    const me = sim.player();
    if (me && !me.respawnAt) {
      const guard = sim.hasStatus(me, 'status.guarding');
      this.poly(g, this.shapePoints({ kind: 'cone', a: FP * (guard ? 0.9 : 0.7), b: guard ? 512 : 940, x: me.x, y: me.y, dx: me.fx, dy: me.fy }, 1), guard ? 0x9db8ff : 0xffffff, guard ? 0.45 : 0.18, 0xffffff, guard ? 0.9 : 0);
    }
  }

  private drawOverlay(time: number): void {
    const g = this.overlay.clear();
    for (const pr of this.host.sim.state.projectiles) {
      const s = worldToScreen(pr.x / FP, pr.y / FP);
      g.fillStyle(0xf2e6c8, 1).fillRect(Math.round(s.x) - 2, Math.round(s.y) - 14, 4, 5).fillStyle(0xa3282d, 1).fillRect(Math.round(s.x) - 1, Math.round(s.y) - 13, 2, 2);
    }
    this.fx = this.fx.filter((f) => time < f.until);
    for (const f of this.fx) f.draw(g, (time - f.from) / (f.until - f.from));
  }

  // ---------------------------------------------------------------- events → feedback

  private floatText(x: number, y: number, text: string, colour: string, size = 10): void {
    const s = worldToScreen(x / FP, y / FP);
    const label = this.add.text(s.x + Phaser.Math.Between(-6, 6), s.y - 30, text, { fontFamily: 'monospace', fontSize: `${size}px`, color: colour, stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(1e6 + 1);
    this.tweens.add({ targets: label, y: label.y - 18, alpha: 0, duration: 650, ease: 'Cubic.easeOut', onComplete: () => label.destroy() });
  }

  private burst(x: number, y: number, colour: number, n: number): void {
    const s = worldToScreen(x / FP, y / FP);
    for (let i = 0; i < n; i++) {
      const bit = this.add.image(s.x, s.y - 10, 'pixel').setTint(colour).setDepth(1e6);
      this.tweens.add({ targets: bit, x: s.x + Phaser.Math.Between(-22, 22), y: s.y - Phaser.Math.Between(0, 26), alpha: 0, duration: Phaser.Math.Between(250, 520), onComplete: () => bit.destroy() });
    }
  }

  private say(speaker: string, text: string, time: number): void {
    hud.set({ subtitle: { speaker, text } });
    this.subtitleUntil = time + Math.max(3200, text.length * 60);
  }
  private toast(text: string, time: number): void { hud.set({ toast: text }); this.toastUntil = time + 2200; }

  private onEvent(e: SimEvent, time: number): void {
    const sim = this.host.sim;
    const me = sim.player();
    switch (e.t) {
      case 'hit': {
        const v = this.views.get(e.tgt);
        if (v) v.flashUntil = time + 70;
        const mine = e.tgt === me?.id;
        if (e.amount > 0) this.floatText(e.x, e.y, String(e.amount), mine ? '#ff6b6b' : e.crit ? '#ffd76a' : '#f2ede2', e.crit ? 13 : 10);
        if (mine) { this.cameras.main.shake(90, 0.004); this.sfx.play(e.blocked ? 'parry' : 'hurt'); }
        else if (e.src === me?.id) { this.sfx.play(e.crit ? 'crit' : 'hit'); this.burst(e.x, e.y, 0xa3282d, e.crit ? 6 : 3); if (e.crit || e.killed) this.host.hitStop(e.killed ? 45 : 60); }
        break;
      }
      case 'parry': if (me) { this.floatText(me.x, me.y, 'PARRY', '#9db8ff', 12); this.sfx.play('parry'); this.host.hitStop(90); } break;
      case 'perfectDodge': if (me && e.by === me.id) this.floatText(me.x, me.y, 'DODGE', '#c8f7c5', 11); break;
      case 'dodge': if (e.actor === me?.id) this.sfx.play('dodge'); break;
      case 'cast': {
        const a = sim.actor(e.actor);
        if (!a) break;
        if (e.ability.endsWith('.toll')) this.sfx.play('bell');
        if (a.kind !== 'player') break;
        this.sfx.play('cast');
        const hit = defs.abilities[e.ability]!.effects.find((f) => f.type === 'hitbox');
        if (hit && hit.type === 'hitbox' && hit.shape.kind === 'cone') {
          const shape = { kind: 'cone' as const, a: hit.shape.range * FP, b: Math.round(Math.cos((hit.shape.angleDeg * Math.PI) / 360) * 1024), x: a.x, y: a.y, dx: a.fx, dy: a.fy };
          const delay = hit.atMs;
          this.fx.push({ from: time + delay, until: time + delay + 130, draw: (g, k) => { if (k >= 0) this.poly(g, this.shapePoints(shape, 0.6 + 0.4 * Math.min(1, k * 2)), 0xffffff, 0.35 * (1 - k), 0xffffff, 0.6 * (1 - k)); } });
        }
        break;
      }
      case 'death':
        this.burst(e.x, e.y, e.kind === 'player' ? 0xd8cfc0 : 0x6b4a2b, 14);
        this.sfx.play('death');
        if (e.kind === 'player') hud.set({ dead: true });
        else { const b = sim.actor(e.actor); if (b?.boss) this.playBossDeath(b); }
        break;
      case 'respawn': hud.set({ dead: false }); break;
      case 'roomSealed': this.toast(t('ui.room.sealed'), time); this.sfx.play('seal'); break;
      case 'roomCleared': this.toast(t('ui.room.cleared'), time); this.sfx.play('open'); break;
      case 'wallBroken': {
        const w = this.walls.get(e.tile);
        if (w) { this.burst((e.tile % this.layout.width) * FP + 128, Math.floor(e.tile / this.layout.width) * FP + 128, 0x5a5360, 16); w.destroy(); this.walls.delete(e.tile); }
        this.toast(t('ui.secret'), time);
        break;
      }
      case 'bossPhase': this.cameras.main.flash(350, 217, 178, 74); this.cameras.main.shake(400, 0.006); break;
      case 'bossStagger': { const b = sim.actor(e.actor); if (b) this.floatText(b.x, b.y, 'STAGGERED', '#9db8ff', 12); this.sfx.play('parry'); break; }
      case 'bossDefeated': this.sfx.play('bossDown'); break;
      case 'spawn': { const a = sim.actor(e.actor); if (a?.boss) this.playBossIntro(a); break; }
      case 'dialogue': this.say(t(e.speaker), t(e.text), time); break;
      case 'interact':
        this.sfx.play('read');
        if (e.kind === 'lore') this.say('', t(e.ref), time);
        else if (e.kind === 'treasure') this.toast(t('ui.treasure'), time);
        else if (e.kind === 'waystone') this.toast(t('ui.waystone'), time);
        else if (e.kind === 'headboard') signals.emit({ type: 'headboard' });
        else if (e.kind === 'exit') signals.emit({ type: 'exit' });
        break;
      default: break;
    }
  }

  // ---------------------------------------------------------------- HUD bridge

  private pushHud(time: number): void {
    const sim = this.host.sim;
    const me = sim.player();
    if (!me) return;
    const cls = defs.classes[me.def]!;
    const tick = sim.state.tick;
    const frac = (id: string): number => { const left = (me.cd[id] ?? 0) - tick; const total = sim.abilityTicks(id).cooldown; return total > 0 && left > 0 ? left / total : 0; };
    const bossActor = sim.state.actors.find((a) => a.boss && !a.dead);
    const near = sim.interactableNear(me);
    const L = this.layout;
    hud.set({
      hp: me.hp, maxHp: me.maxHp, resource: me.resource, resourceMax: cls.resource.max,
      cooldowns: [...cls.slots.map(frac), frac(cls.dodge)],
      cooldownSecs: [...cls.slots, cls.dodge].map((id) => Math.max(0, ((me.cd[id] ?? 0) - tick) / TICK_HZ)),
      objective: t(sim.state.bossDead ? PROTOTYPE.objective.read : bossActor ? PROTOTYPE.objective.boss : PROTOTYPE.objective.descend),
      affordable: cls.slots.map((s) => me.resource >= defs.abilities[s]!.cost),
      statuses: me.statuses.map((s) => t(defs.statuses[s.id]!.name)),
      boss: bossActor ? { name: t(defs.enemies[bossActor.def]!.name), hp: bossActor.hp, maxHp: bossActor.maxHp, phase: bossActor.boss!.phase, poise: bossActor.boss!.poise / defs.enemies[bossActor.def]!.boss!.poiseMax, staggered: tick < bossActor.boss!.staggerUntil } : null,
      prompt: near ? t('ui.interact', t(`ui.interact.${near.kind}`)) : null,
      minimap: { rooms: L.rooms.filter((r) => sim.state.visited.includes(r.id)).map((r) => ({ x: r.x - this.mapBox.x, y: r.y - this.mapBox.y, w: r.w, h: r.h, type: r.type, state: sim.state.rooms[r.id]! })), px: me.x / FP - this.mapBox.x, py: me.y / FP - this.mapBox.y, w: this.mapBox.w, h: this.mapBox.h },
      fps: Math.round(this.game.loop.actualFps),
      ...(hud.get().subtitle && time > this.subtitleUntil ? { subtitle: null } : {}),
      ...(hud.get().toast && time > this.toastUntil ? { toast: null } : {}),
    });
  }
}

export const SIM_HZ = TICK_HZ;
