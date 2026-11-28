import { createSim, type Intent, type Sim, type SimEvent } from '@tw/combat-engine';
import type { Definitions, DungeonLayout } from '@tw/game-definitions';

export const TICK_MS = 1000 / 30;

/**
 * Runs the authoritative simulation locally at a fixed 30 Hz for the single-player prototype.
 * In Phase 3 a network host with the same surface replaces it; the scene does not change.
 */
export class LocalSimHost {
  readonly sim: Sim;
  private acc = 0;
  private freeze = 0;
  /** Development-only time scale (automated tests fast-forward the simulation). */
  speed = 1;
  /** Cinematics hold the simulation still. */
  paused = false;
  /** Positions at the previous tick, for render interpolation. */
  readonly prev = new Map<number, { x: number; y: number }>();

  constructor(defs: Definitions, layout: DungeonLayout, seed: number, classId: string) {
    this.sim = createSim(defs, { seed, layout, players: [{ classId }] });
  }

  /** Brief render-side pause for impact; the simulation simply does not advance. */
  hitStop(ms: number): void { this.freeze = Math.max(this.freeze, ms); }

  /** Advance by real time. `sample` is called once per tick so taps between ticks are not lost. Returns events. */
  update(dtMs: number, sample: () => Intent): SimEvent[] {
    const events: SimEvent[] = [];
    if (this.paused) return events;
    if (this.freeze > 0) { this.freeze -= dtMs; return events; }
    this.acc = Math.min(this.acc + dtMs * this.speed, TICK_MS * 5 * Math.max(1, this.speed));
    while (this.acc >= TICK_MS) {
      this.acc -= TICK_MS;
      this.prev.clear();
      for (const a of this.sim.state.actors) this.prev.set(a.id, { x: a.x, y: a.y });
      this.sim.step([sample()]);
      events.push(...this.sim.drainEvents());
    }
    return events;
  }

  get alpha(): number { return this.freeze > 0 || this.paused ? 1 : Math.min(1, this.acc / TICK_MS); }
}
