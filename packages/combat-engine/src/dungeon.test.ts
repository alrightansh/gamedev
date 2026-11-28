import { describe, expect, it } from 'vitest';
import { loadValidContent } from '@tw/content-validation';
import { generateDungeon } from '@tw/dungeon-gen';
import { createSim, type SimEvent } from './index';
import { dungeonBotIntent } from './testing/bot';

const defs = loadValidContent();

describe('generated dungeon + simulation', () => {
  // The bot is given a deep health pool: this test is about the dungeon being completable end to end
  // (rooms seal and open, paths connect, the boss dies, the grave can be read), not about bot skill.
  for (const seed of [11, 202, 3003]) {
    it(`a bot clears the Tithe Road Catacombs from spawn to headboard (seed ${seed})`, () => {
      const layout = generateDungeon(defs, 'dungeon.tithe_road_catacombs', seed);
      const sim = createSim(defs, { seed, layout, players: [{ classId: 'class.warden' }] });
      const p = sim.player()!;
      p.hp = p.maxHp = 100000;
      const events: SimEvent[] = [];
      let read = false;
      for (let i = 0; i < 30 * 60 * 25 && !read; i++) {
        sim.step([dungeonBotIntent(sim)]);
        for (const e of sim.drainEvents()) { events.push(e); if (e.t === 'interact' && e.kind === 'headboard') read = true; }
        if (i % 30 === 0) for (const a of sim.state.actors) expect(sim.isSolid(a.x >> 8, a.y >> 8), `actor ${a.def} in wall at tick ${sim.state.tick}`).toBe(false);
      }
      expect(sim.state.bossDead).toBe(true);
      expect(read).toBe(true);
      for (const room of layout.rooms) if (room.onMainPath && room.spawns.length) expect(sim.state.rooms[room.id], `room ${room.id} (${room.type})`).toBe(2);
      const killed = new Set(events.filter((e) => e.t === 'death' && e.kind === 'enemy').map((e) => (e as { def: string }).def));
      expect(killed.has('boss.sexton')).toBe(true);
      expect(killed.size).toBeGreaterThanOrEqual(3);
      expect(events.some((e) => e.t === 'dialogue' && e.text === 'boss.sexton.death')).toBe(true);
    }, 120_000);
  }
});
