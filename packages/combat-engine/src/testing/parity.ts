import type { Definitions } from '@tw/game-definitions';
import { createSim } from '../sim';
import { sextonArena } from './arena';
import { dungeonBotIntent } from './bot';

/** A fixed scripted boss fight. Its final state hash must be identical on every JavaScript engine. */
export function parityRun(defs: Definitions, seed: number, ticks: number): number {
  const sim = createSim(defs, { seed, layout: sextonArena(), players: [{ classId: Object.keys(defs.classes)[0]! }] });
  const p = sim.player()!;
  p.hp = p.maxHp = 100000;
  for (let i = 0; i < ticks; i++) { sim.step([dungeonBotIntent(sim)]); sim.drainEvents(); }
  return sim.hash();
}
