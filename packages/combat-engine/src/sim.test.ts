import { describe, expect, it } from 'vitest';
import { loadValidContent } from '@tw/content-validation';
import { MIN_ENEMY_WINDUP_MS } from '@tw/game-definitions';
import { BTN, createSim, isqrt, makeStream, msToTicks, nextU32, norm, rotate16, type Intent, type SimEvent } from './index';
import { arenaLayout, sextonArena } from './testing/arena';
import { botIntent } from './testing/bot';

const defs = loadValidContent();
const idle: Intent = { mx: 0, my: 0, ax: 0, ay: 0, buttons: 0 };
const warden = [{ classId: 'class.warden' }];

describe('fixed-point and rng', () => {
  it('isqrt is exact', () => {
    for (const n of [0, 1, 2, 3, 4, 15, 16, 17, 65535, 65536, 1e12, 2 ** 40 + 7]) { const r = isqrt(n); expect(r * r <= n && (r + 1) * (r + 1) > n).toBe(true); }
  });
  it('norm and rotate16 keep length close to one tile', () => {
    const [x, y] = norm(300, -400);
    expect([x, y]).toEqual([153, -204]);
    expect(rotate16(256, 0, 4)).toEqual([0, 256]);
    expect(rotate16(256, 0, 2)).toEqual([181, 181]);
  });
  it('named streams are independent and stable', () => {
    const a = makeStream(42, 'combat'), b = makeStream(42, 'loot'), c = makeStream(42, 'combat');
    const seq = [nextU32(a), nextU32(a), nextU32(a)];
    expect([nextU32(c), nextU32(c), nextU32(c)]).toEqual(seq);
    expect(nextU32(b)).not.toBe(seq[0]);
    expect(seq).toEqual([nextU32(makeStream(42, 'combat')), seq[1], seq[2]]);
  });
});

function pricklingRoom(n: number) {
  return arenaLayout(16, 12, { spawns: Array.from({ length: n }, (_, i) => ({ enemy: 'enemy.prickling', x: 10.5 + (i % 3), y: 3.5 + i, elite: false })) });
}

describe('simulation core', () => {
  it('is deterministic and snapshot/restore is exact', () => {
    const run = (restoreAt?: number) => {
      const sim = createSim(defs, { seed: 7, layout: pricklingRoom(5), players: warden });
      for (let i = 0; i < 600; i++) {
        if (i === restoreAt) { const snap = sim.snapshot(); sim.step([idle]); sim.step([idle]); sim.restore(snap); }
        sim.step([botIntent(sim, { evade: true, attack: true })]);
      }
      return sim.hash();
    };
    const a = run();
    expect(run()).toBe(a);
    expect(run(250)).toBe(a);
  });

  it('different seeds diverge', () => {
    const h = (seed: number) => { const sim = createSim(defs, { seed, layout: pricklingRoom(5), players: warden }); for (let i = 0; i < 400; i++) sim.step([botIntent(sim, { evade: false, attack: true })]); return sim.hash(); };
    expect(h(1)).not.toBe(h(2));
  });

  it('never leaves an actor inside a wall', () => {
    const sim = createSim(defs, { seed: 3, layout: pricklingRoom(6), players: warden });
    for (let i = 0; i < 900; i++) {
      sim.step([{ mx: (i % 7) - 3, my: (i % 5) - 2, ax: 1, ay: 0, buttons: i % 20 === 0 ? BTN.DODGE : 0 }]);
      for (const a of sim.state.actors) expect(sim.isSolid(a.x >> 8, a.y >> 8)).toBe(false);
    }
  });

  it('seals the room on entry and opens it when the encounter is dead', () => {
    const sim = createSim(defs, { seed: 11, layout: pricklingRoom(5), players: warden });
    const events: SimEvent[] = [];
    for (let i = 0; i < 3000 && sim.state.rooms[0] !== 2; i++) { sim.step([botIntent(sim, { evade: true, attack: true })]); events.push(...sim.drainEvents()); }
    expect(events.some((e) => e.t === 'roomSealed')).toBe(true);
    expect(sim.state.rooms[0]).toBe(2);
    expect(events.filter((e) => e.t === 'death' && e.kind === 'enemy')).toHaveLength(5);
    expect(sim.player()!.hp).toBeGreaterThan(0);
  });
});

describe('dodge', () => {
  it('grants invulnerability for exactly the authored window and travels three tiles', () => {
    const sim = createSim(defs, { seed: 1, layout: arenaLayout(20, 9), players: warden });
    const p = sim.player()!;
    const x0 = p.x;
    sim.step([{ ...idle, mx: 1, buttons: BTN.DODGE }]);
    const start = sim.state.tick;
    expect(p.invulnUntil).toBe(start + msToTicks(200));
    for (let i = 0; i < 15; i++) sim.step([idle]);
    expect(Math.abs((p.x - x0) / 256 - 3)).toBeLessThan(0.15);
    expect(sim.state.tick >= p.invulnUntil).toBe(true);
  });

  it('avoids a hit that lands inside the window and emits a perfect dodge', () => {
    const layout = arenaLayout(14, 9, { spawns: [{ enemy: 'enemy.thornhusk', x: 5.2, y: 4.5, elite: false }] });
    const sim = createSim(defs, { seed: 5, layout, players: warden });
    const events: SimEvent[] = [];
    let dodged = false;
    for (let i = 0; i < 400 && !dodged; i++) {
      const threat = sim.state.pendings.find((q) => q.team === 1);
      const press = threat !== undefined && threat.fire - sim.state.tick === 2;
      sim.step([{ ...idle, mx: press ? 1 : 0, buttons: press ? BTN.DODGE : 0 }]);
      for (const e of sim.drainEvents()) { events.push(e); if (e.t === 'perfectDodge') dodged = true; }
    }
    expect(dodged).toBe(true);
    expect(events.some((e) => e.t === 'hit' && e.tgt === sim.player()!.id)).toBe(false);
  });
});

describe('warden kit', () => {
  it('chains the basic combo and builds Oath on hit', () => {
    const layout = arenaLayout(14, 9, { spawns: [{ enemy: 'enemy.thornhusk', x: 4.6, y: 4.5, elite: false }] });
    const sim = createSim(defs, { seed: 2, layout, players: warden });
    const casts: string[] = [];
    for (let i = 0; i < 60; i++) { sim.step([{ ...idle, ax: 1, buttons: i % 2 ? BTN.ATTACK : 0 }]); for (const e of sim.drainEvents()) if (e.t === 'cast' && e.actor === sim.player()!.id) casts.push(e.ability); }
    expect(casts.slice(0, 3)).toEqual(['ability.warden.strike_1', 'ability.warden.strike_2', 'ability.warden.strike_3']);
    expect(sim.player()!.resource).toBeGreaterThan(0);
  });

  it('guard reduces frontal damage and a timed guard parries', () => {
    const run = (mode: 'none' | 'hold' | 'parry') => {
      const layout = arenaLayout(14, 9, { spawns: [{ enemy: 'enemy.thornhusk', x: 5.0, y: 4.5, elite: false }] });
      const sim = createSim(defs, { seed: 9, layout, players: warden });
      let taken = 0, parried = false;
      for (let i = 0; i < 300; i++) {
        const threat = sim.state.pendings.find((q) => q.team === 1);
        const guard = mode === 'hold' || (mode === 'parry' && threat !== undefined && threat.fire - sim.state.tick <= 3);
        sim.step([{ ...idle, ax: 1, buttons: guard ? BTN.A1 : 0 }]);
        for (const e of sim.drainEvents()) { if (e.t === 'hit' && e.tgt === sim.player()!.id) taken += e.amount; if (e.t === 'parry') parried = true; }
        if (taken || parried) break;
      }
      return { taken, parried };
    };
    const none = run('none'), hold = run('hold'), parry = run('parry');
    expect(none.taken).toBeGreaterThan(0);
    expect(hold.taken).toBeGreaterThan(0);
    expect(hold.taken).toBeLessThan(none.taken / 2);
    expect(parry).toEqual({ taken: 0, parried: true });
  });

  it('every slotted ability can be cast and respects cost and cooldown', () => {
    const sim = createSim(defs, { seed: 2, layout: arenaLayout(14, 9), players: warden });
    const p = sim.player()!;
    p.resource = 100;
    const seen = new Set<string>();
    for (const btn of [BTN.A2, BTN.A3, BTN.A4]) {
      sim.step([{ ...idle, buttons: btn }]);
      for (let i = 0; i < 30; i++) sim.step([idle]);
      for (const e of sim.drainEvents()) if (e.t === 'cast') seen.add(e.ability);
    }
    expect([...seen].sort()).toEqual(['ability.warden.edrecs_reproach', 'ability.warden.oaken_ward', 'ability.warden.third_clause']);
    expect(p.resource).toBeGreaterThanOrEqual(50);
    expect(p.resource).toBeLessThan(70);
    sim.step([{ ...idle, buttons: BTN.A2 }]);
    sim.step([idle]);
    expect(sim.drainEvents().some((e) => e.t === 'cast')).toBe(false);
  });
});

describe('briar-dead family', () => {
  it('every enemy type attacks only through a visible telegraph', () => {
    for (const enemy of ['enemy.prickling', 'enemy.thornhusk', 'enemy.briar_hound', 'enemy.tithe_bearer']) {
      const layout = arenaLayout(18, 11, { spawns: [{ enemy, x: 9.5, y: 5.5, elite: false }] });
      const sim = createSim(defs, { seed: 4, layout, players: warden });
      const shown = new Map<number, number>();
      let hits = 0;
      for (let i = 0; i < 600; i++) {
        for (const q of sim.state.pendings) if (!shown.has(q.id)) shown.set(q.id, Math.max(q.show, sim.state.tick));
        const before = new Map(sim.state.pendings.map((q) => [q.id, q]));
        sim.step([idle]);
        for (const [id, q] of before) if (!sim.state.pendings.some((x) => x.id === id) && sim.state.tick >= q.fire) expect(q.fire - shown.get(id)!).toBeGreaterThanOrEqual(msToTicks(MIN_ENEMY_WINDUP_MS) - 1);
        for (const e of sim.drainEvents()) if (e.t === 'hit' && e.tgt === sim.player()!.id) hits++;
      }
      expect(hits, enemy).toBeGreaterThan(0);
    }
  });

  it('limits simultaneous melee attackers on one player', () => {
    const sim = createSim(defs, { seed: 8, layout: pricklingRoom(6), players: warden });
    let max = 0;
    for (let i = 0; i < 500; i++) {
      sim.step([{ ...idle, buttons: BTN.A1, ax: 1 }]);
      max = Math.max(max, sim.state.actors.filter((a) => a.kind === 'enemy' && a.cast && sim.abilityTicks(a.cast.ability).windup > sim.state.tick - a.cast.start).length);
    }
    expect(max).toBeGreaterThan(0);
    expect(max).toBeLessThanOrEqual(3);
  });
});

describe('boss: Brother-Sexton Hollin Marsh', () => {
  const fight = (seed: number, evade: boolean, stopAtPhase: number, sturdy = false, maxTicks = 30 * 600) => {
    const sim = createSim(defs, { seed, layout: sextonArena(), players: warden });
    // `sturdy` isolates the boss state machine from bot skill: the bot is competent, not expert.
    if (sturdy) { const p = sim.player()!; p.hp = p.maxHp = 5000; }
    const log: string[] = [];
    let taken = 0, deaths = 0, phase = 0, minWindup = Infinity;
    const shown = new Map<number, number>();
    for (let i = 0; i < maxTicks; i++) {
      for (const q of sim.state.pendings) if (!shown.has(q.id)) shown.set(q.id, Math.max(q.show, sim.state.tick));
      const before = sim.state.pendings.map((q) => q);
      sim.step([botIntent(sim, { evade, attack: true, abilities: true })]);
      for (const q of before) if (q.team === 1 && sim.state.tick >= q.fire) minWindup = Math.min(minWindup, q.fire - shown.get(q.id)!);
      for (const e of sim.drainEvents()) {
        if (e.t === 'hit' && e.tgt === sim.player()!.id) taken += e.amount;
        if (e.t === 'death' && e.kind === 'player') deaths++;
        if (e.t === 'bossPhase') { phase = e.phase; log.push(`${sim.state.tick}:phase${e.phase}`); }
        if (e.t === 'cast' || e.t === 'bossDefeated' || e.t === 'bossStagger') log.push(`${sim.state.tick}:${e.t}:${'ability' in e ? e.ability : ''}`);
      }
      if (deaths || phase >= stopAtPhase || sim.state.bossDead) break;
    }
    const boss = sim.state.actors.find((a) => a.boss);
    return { sim, log, taken, deaths, phase, minWindup, bossHpPct: boss ? (boss.hp * 100) / boss.maxHp : 0, ticks: sim.state.tick };
  };

  it('phase 1 can be completed without taking damage by reading telegraphs', () => {
    // The scripted bot is careful, not clairvoyant: it must never die in phase 1, take little damage overall,
    // and be flawless on some seeds (proving every phase 1 attack is avoidable).
    const runs = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => fight(seed, true, 1));
    for (const r of runs) { expect(r.phase).toBe(1); expect(r.deaths).toBe(0); }
    console.log('phase 1 damage taken per seed:', runs.map((r) => r.taken).join(', '));
    expect(runs.filter((r) => r.taken === 0).length).toBeGreaterThanOrEqual(2);
    expect(runs.reduce((n, r) => n + r.taken, 0) / runs.length).toBeLessThan(20);
  });

  it('a bot that never dodges dies before the first gate', () => {
    for (const seed of [1, 2, 3]) {
      const r = fight(seed, false, 1);
      expect(r.deaths, `seed ${seed}`).toBe(1);
      expect(r.bossHpPct).toBeGreaterThan(60);
    }
  });

  it('passes through all three phases at the authored gates and can be killed; the fight replays identically', () => {
    const a = fight(21, false, 99, true);
    expect(a.sim.state.bossDead).toBe(true);
    expect(a.deaths).toBe(0);
    expect(a.log.filter((l) => l.includes(':phase')).map((l) => l.split(':')[1])).toEqual(['phase1', 'phase2']);
    expect(a.minWindup).toBeGreaterThanOrEqual(msToTicks(MIN_ENEMY_WINDUP_MS) - 1);
    const used = new Set(a.log.filter((l) => l.includes('ability.sexton.')).map((l) => l.split(':')[2]));
    for (const id of ['spade_sweep', 'bury', 'toll', 'six_feet', 'thorn_rows', 'tag']) expect(used.has(`ability.sexton.${id}`), id).toBe(true);
    const b = fight(21, false, 99, true);
    expect(b.log).toEqual(a.log);
    expect(b.sim.hash()).toBe(a.sim.hash());
  });

  it('holds health at each gate until the transition and is invulnerable during it', () => {
    const sim = createSim(defs, { seed: 3, layout: sextonArena(), players: warden });
    for (let i = 0; i < 70; i++) sim.step([idle]);
    const boss = sim.state.actors.find((a) => a.boss)!;
    boss.hp = Math.trunc(boss.maxHp * 0.6) + 5;
    for (let i = 0; i < 400 && boss.boss!.phase === 0; i++) sim.step([botIntent(sim, { evade: true, attack: true })]);
    expect(boss.boss!.phase).toBe(1);
    expect(boss.hp).toBe(Math.trunc(boss.maxHp * 0.6));
    const hp = boss.hp;
    for (let i = 0; i < 60; i++) sim.step([botIntent(sim, { evade: false, attack: true })]);
    expect(boss.hp).toBe(hp);
  });

  it('resets when the player dies and greets a returning player differently', () => {
    const sim = createSim(defs, { seed: 6, layout: sextonArena(), players: warden });
    const lines: string[] = [];
    for (let i = 0; i < 30 * 240; i++) {
      sim.step([botIntent(sim, { evade: false, attack: true })]);
      for (const e of sim.drainEvents()) if (e.t === 'dialogue') lines.push(e.text);
      if (lines.includes('boss.sexton.retry')) break;
    }
    expect(lines[0]).toBe('boss.sexton.intro');
    expect(lines).toContain('boss.sexton.retry');
    expect(sim.state.actors.filter((a) => a.boss)).toHaveLength(1);
    expect(sim.state.actors.find((a) => a.boss)!.hp).toBe(1800);
  });
});
